import { ReplayMap } from './ReplayMap'
import { ReplayChunk } from './ReplayChunk'
import { ReplayState } from './ReplayState'
import * as FrameData from './FrameDataReader'
import { Reader, ReaderDataType } from '../Reader'
import { getInitialDeltaDecoders } from './readDelta'
import { HighlightAnalyzer } from './Highlights'
import { MatchEventExtractor } from './MatchEvents'
import { buildDemoMoments } from './Moments'

const checkType = (r: Reader) => {
  const magic = r.nstr(8)
  return magic === 'HLDEMO'
}

const readHeader = (r: Reader) => ({
  demoProtocol: r.ui(),
  netProtocol: r.ui(),
  mapName: r.nstr(260),
  modName: r.nstr(260),
  mapCrc: r.i(),
  dirOffset: r.ui()
})

const readDirectories = (r: Reader, offset: number) => {
  r.seek(offset)

  const count = r.ui()
  const directories = []
  for (let i = 0; i < count; ++i) {
    directories.push({
      id: r.ui(),
      name: r.nstr(64),
      flags: r.ui(),
      cdTrack: r.i(),
      time: r.f(),
      frames: r.ui(),
      offset: r.ui(),
      length: r.ui()
    })
  }

  return directories
}

const recoverUpdateUserInfo = (r: Reader, start: number, limit: number) => {
  const messages = []
  const bytes = new Uint8Array(r.data.buffer)

  for (let offset = start; offset + 22 < limit; ++offset) {
    if (bytes[offset] !== FrameData.SVC.UPDATEUSERINFO || bytes[offset + 1] > 31 || bytes[offset + 6] !== 92) {
      continue
    }

    let stringEnd = offset + 6
    const maximumStringEnd = Math.min(limit - 16, stringEnd + 1024)
    while (stringEnd < maximumStringEnd && bytes[stringEnd] !== 0) {
      const character = bytes[stringEnd]
      if (character < 32 || character > 126) break
      stringEnd++
    }
    if (stringEnd >= maximumStringEnd || bytes[stringEnd] !== 0) continue

    let clientUserInfo = ''
    for (let index = offset + 6; index < stringEnd; ++index) {
      clientUserInfo += String.fromCharCode(bytes[index])
    }
    if (!clientUserInfo.includes('\\name\\') || !clientUserInfo.includes('\\model\\')) continue

    messages.push({
      type: FrameData.SVC.UPDATEUSERINFO,
      data: {
        clientIndex: bytes[offset + 1],
        clientUserId: r.data.getUint32(offset + 2, true),
        clientUserInfo,
        clientCdKeyHash: bytes.slice(stringEnd + 1, stringEnd + 17)
      }
    })
    offset = stringEnd + 16
  }

  return messages
}

const readFrameData = (r: Reader, deltaDecoders: any, customMessages: any) => {
  const length = r.ui()
  const start = r.tell()
  const limit = start + length
  const data = []
  while (r.tell() < limit) {
    const type = r.ub()
    if (type === 1) {
      continue
    }

    if (type >= 64) {
      const definition = customMessages[type]
      const size = definition && definition.size > -1 ? definition.size : r.ub()
      data.push({
        type,
        data: {
          name: definition?.name ?? '',
          payload: r.arrx(size, ReaderDataType.UByte)
        }
      })
      continue
    }

    let message
    try {
      message = FrameData.readFrame(
        r,
        type,
        deltaDecoders,
        customMessages.isHltv === true,
        customMessages.maxPlayers ?? 32
      )
    } catch (error) {
      if (error instanceof Error && error.message === 'Bad spawnbaseline') {
        console.warn('Skipping unsupported spawn baseline packet')
        r.seek(limit)
        break
      }
      throw error
    }
    if (message) {
      if (type === 39) {
        customMessages[message.index] = message
      } else if (type === FrameData.SVC.SERVERINFO) {
        customMessages.maxPlayers = message.maxPlayers
      } else if (type === FrameData.SVC.HLTV) {
        customMessages.isHltv = true
      }
      data.push({
        type,
        data: message
      })
    } else {
      r.seek(limit)
    }
  }

  // just in case
  r.seek(limit)

  // Some GoldSrc demos put the initial user-info records directly after a
  // bit-packed spawn baseline. If an older/variant baseline layout prevents
  // the normal message loop from reaching them, retain those self-describing
  // records so player slots and subsequent name changes remain available.
  const existingUserInfo = new Set(
    data
      .filter((message) => message.type === FrameData.SVC.UPDATEUSERINFO)
      .map((message) => `${message.data.clientIndex}\u0000${message.data.clientUserId}\u0000${message.data.clientUserInfo}`)
  )
  for (const message of recoverUpdateUserInfo(r, start, limit)) {
    const key = `${message.data.clientIndex}\u0000${message.data.clientUserId}\u0000${message.data.clientUserInfo}`
    if (!existingUserInfo.has(key)) data.push(message)
  }

  return data
}

const readFrame = (r: Reader, deltaDecoders: any, customMessages: any) => {
  const frame: any = {
    type: r.ub(),
    time: r.f(),
    tick: r.ui()
  }

  switch (frame.type) {
    case 0:
    case 1: {
      r.skip(4)
      frame.camera = {
        position: [r.f(), r.f(), r.f()],
        orientation: [r.f(), r.f(), r.f()]
      }
      r.skip(436)
      frame.data = readFrameData(r, deltaDecoders, customMessages)
      break
    }
    case 2: {
      break
    }
    case 3: {
      frame.command = r.nstr(64)
      break
    }
    case 4: {
      frame.clientData = {
        position: [r.f(), r.f(), r.f()],
        rotation: [r.f(), r.f(), r.f()],
        weaponFlags: r.ui(),
        fov: r.f()
      }
      break
    }
    case 5: {
      break
    }
    case 6: {
      r.skip(84)
      break
    }
    case 7: {
      r.skip(8)
      break
    }
    case 8: {
      frame.sound = {
        channel: r.i(),
        sample: r.nstr(r.ui()),
        attenuation: r.f(),
        volume: r.f(),
        flags: r.ui(),
        pitch: r.i()
      }
      break
    }
    case 9: {
      r.skip(r.ui())
      break
    }
    default: {
      frame.error = true
      break
    }
  }

  return frame
}

export class Replay {
  header: any
  mapName: string
  directories: any

  constructor(header: any, directories: any) {
    this.header = header
    this.mapName = this.header.mapName
    this.directories = directories
  }

  static parseFromArrayBuffer(buffer: ArrayBuffer) {
    const r = new Reader(buffer)
    const magic = r.nstr(8)
    if (magic !== 'HLDEMO') {
      throw new Error('Invalid replay format')
    }

    const header: any = {}
    header.demoProtocol = r.ui()
    header.netProtocol = r.ui()
    header.mapName = r.nstr(260)
    header.modName = r.nstr(260)
    header.mapCrc = r.i()
    header.dirOffset = r.ui()

    r.seek(header.dirOffset)
    const directoryCount = r.ui()
    const directories: any[] = []
    for (let i = 0; i < directoryCount; ++i) {
      directories.push({
        id: r.ui(),
        name: r.nstr(64),
        flags: r.ui(),
        cdTrack: r.i(),
        time: r.f(),
        frames: r.ui(),
        offset: r.ui(),
        length: r.ui(),
        macros: []
      })
    }

    for (let i = 0; i < directories.length; ++i) {
      r.seek(directories[i].offset)

      let isFinalMacroReached = false
      while (!isFinalMacroReached) {
        const macro: any = {
          type: r.b(),
          time: r.f(),
          frame: r.ui()
        }

        switch (macro.type) {
          case 0:
          case 1: {
            r.skip(4)
            macro.camera = {
              position: [r.f(), r.f(), r.f()],
              orientation: [r.f(), r.f(), r.f()]
            }
            r.skip(436)
            r.skip(r.ui())
            break
          }

          case 2: {
            // empty macro
            // signals the beginning of directory entry
            break
          }

          case 3: {
            macro.command = r.nstr(64)
            break
          }

          case 4: {
            r.skip(32)
            break
          }

          case 5: {
            // empty macro that signals end of directory entry
            isFinalMacroReached = true
            break
          }

          case 6: {
            r.skip(84)
            break
          }

          case 7: {
            r.skip(8)
            break
          }

          case 8: {
            r.skip(4)
            r.skip(r.ui() + 16)
            break
          }

          case 9: {
            r.skip(r.ui())
            break
          }

          default: {
            const offset = Number(r.tell() - 9).toString(16)
            const msg = [`Unexpected macro (${macro.type})`, ` at offset = ${offset}.`].join('')
            throw new Error(msg)
          }
        }

        directories[i].macros.push(macro)
      }
    }

    return new Replay(header, directories)
  }

  static parseFullFromArrayBuffer(buffer: ArrayBuffer) {
    const r = new Reader(buffer)
    const magic = r.nstr(8)
    if (magic !== 'HLDEMO') {
      throw new Error('Invalid replay format')
    }

    const header: any = {}
    header.demoProtocol = r.ui()
    header.netProtocol = r.ui()
    header.mapName = r.nstr(260)
    header.modName = r.nstr(260)
    header.mapCrc = r.i()
    header.dirOffset = r.ui()

    r.seek(header.dirOffset)
    const directoryCount = r.ui()
    const directories: any[] = []
    for (let i = 0; i < directoryCount; ++i) {
      directories.push({
        id: r.ui(),
        name: r.nstr(64),
        flags: r.ui(),
        cdTrack: r.i(),
        time: r.f(),
        frames: r.ui(),
        offset: r.ui(),
        length: r.ui(),
        macros: []
      })
    }

    const deltaDecoders = getInitialDeltaDecoders()

    const customMessages: any = []

    for (let i = 0; i < directories.length; ++i) {
      r.seek(directories[i].offset)

      let isFinalMacroReached = false
      while (!isFinalMacroReached) {
        const macro: any = {
          type: r.b(),
          time: r.f(),
          frame: r.ui()
        }
        switch (macro.type) {
          case 0:
          case 1: {
            r.skip(4)
            macro.camera = {
              position: [r.f(), r.f(), r.f()],
              orientation: [r.f(), r.f(), r.f()],
              forward: [r.f(), r.f(), r.f()],
              right: [r.f(), r.f(), r.f()],
              up: [r.f(), r.f(), r.f()]
            }

            macro.RefParams = {
              frametime: r.f(),
              time: r.f(),
              intermission: r.i(),
              paused: r.i(),
              spectator: r.i(),
              onground: r.i(),
              waterlevel: r.i(),
              velocity: [r.f(), r.f(), r.f()],
              origin: [r.f(), r.f(), r.f()],
              viewHeight: [r.f(), r.f(), r.f()],
              idealPitch: r.f(),
              viewAngles: [r.f(), r.f(), r.f()],
              health: r.i(),
              crosshairAngle: [r.f(), r.f(), r.f()],
              viewSize: r.f(),
              punchAngle: [r.f(), r.f(), r.f()],
              maxClients: r.i(),
              viewEntity: r.i(),
              playerCount: r.i(),
              maxEntities: r.i(),
              demoPlayback: r.i(),
              hardware: r.i(),
              smoothing: r.i(),
              ptr_cmd: r.i(),
              ptr_movevars: r.i(),
              viewport: [r.i(), r.i(), r.i(), r.i()],
              nextView: r.i(),
              onlyClientDraw: r.i()
            }

            macro.UserCmd = {
              lerp_msec: r.s(),
              msec: r.ub(),
              UNUSED1: r.ub(),
              viewAngles: [r.f(), r.f(), r.f()],
              forwardMove: r.f(),
              sideMove: r.f(),
              upMove: r.f(),
              lightLevel: r.b(),
              UNUSED2: r.ub(),
              buttons: r.us(),
              impulse: r.b(),
              weaponSelect: r.b(),
              UNUSED: r.s(),
              impactIndex: r.i(),
              impactPosition: [r.f(), r.f(), r.f()]
            }

            macro.MoveVars = {
              gravity: r.f(),
              stopSpeed: r.f(),
              maxSpeed: r.f(),
              spectatorMaxSpeed: r.f(),
              acceleration: r.f(),
              airAcceleration: r.f(),
              waterAcceleration: r.f(),
              friction: r.f(),
              edgeFriction: r.f(),
              waterFriction: r.f(),
              entityGravity: r.f(),
              bounce: r.f(),
              stepSize: r.f(),
              maxVelocity: r.f(),
              zMax: r.f(),
              waveHeight: r.f(),
              footsteps: r.i(),
              skyName: r.nstr(32),
              rollAngle: r.f(),
              rollSpeed: r.f(),
              skyColor: [r.f(), r.f(), r.f()],
              skyVec: [r.f(), r.f(), r.f()]
            }

            macro.view = [r.f(), r.f(), r.f()]
            macro.viewModel = r.i()

            macro.incoming_sequence = r.i()
            macro.incoming_acknowledged = r.i()
            macro.incoming_reliable_acknowledged = r.i()
            macro.incoming_reliable_sequence = r.i()
            macro.outgoing_sequence = r.i()
            macro.reliable_sequence = r.i()
            macro.last_reliable_sequence = r.i()

            const frameDataLength = r.ui()
            const frameDataEnd = frameDataLength + r.tell()
            macro.frameData = []
            while (r.tell() < frameDataEnd) {
              const type = r.ub()
              if (type === 1) {
                continue // skip SVC_NOP
              }

              if (type >= 64) {
                // TODO: parse custom message
                if (customMessages[type] && customMessages[type].size > -1) {
                  r.skip(customMessages[type].size)
                } else {
                  r.skip(r.ub())
                }

                continue
              }

              const frameData = FrameData.readFrame(
                r,
                type,
                deltaDecoders,
                customMessages.isHltv === true,
                customMessages.maxPlayers ?? 32
              )
              if (frameData) {
                if (type === 39) {
                  customMessages[frameData.index] = frameData
                } else if (type === FrameData.SVC.SERVERINFO) {
                  customMessages.maxPlayers = frameData.maxPlayers
                } else if (type === FrameData.SVC.HLTV) {
                  customMessages.isHltv = true
                }
                macro.frameData.push({ type, frameData })
              } else {
                r.seek(frameDataEnd)
              }
            }

            // if r.tell() > frameDataEnd something wrong happened
            r.seek(frameDataEnd)
            break
          }

          case 2: {
            // empty macro
            // signals the beginning of directory entry
            break
          }

          case 3: {
            macro.command = r.nstr(64)
            break
          }

          case 4: {
            macro.clientData = {
              position: [r.f(), r.f(), r.f()],
              rotation: [r.f(), r.f(), r.f()],
              weaponFlags: r.ui(),
              fov: r.f()
            }
            break
          }

          case 5: {
            // empty macro that signals end of directory entry
            isFinalMacroReached = true
            break
          }

          case 6: {
            macro.event = {
              flags: r.ui(),
              index: r.ui(),
              delay: r.f(),
              args: {
                flags: r.ui(),
                entityIndex: r.ui(),
                position: [r.f(), r.f(), r.f()],
                rotation: [r.f(), r.f(), r.f()],
                velocity: [r.f(), r.f(), r.f()],
                ducking: r.ui(),
                fparam1: r.f(),
                fparam2: r.f(),
                iparam1: r.i(),
                iparam2: r.i(),
                bparam1: r.i(),
                bparam2: r.i()
              }
            }
            break
          }

          case 7: {
            macro.weaponAnimation = {
              animation: r.i(),
              body: r.i()
            }
            break
          }

          case 8: {
            macro.sound = {
              channel: r.i(),
              sample: r.nstr(r.ui()),
              attenuation: r.f(),
              volume: r.f(),
              flags: r.ui(),
              pitch: r.i()
            }
            break
          }

          case 9: {
            r.skip(r.ui())
            break
          }

          default: {
            const offset = Number(r.tell() - 9).toString(16)
            const msg = `Unexpected macro (${macro.type}) at offset = ${offset}`

            throw new Error(msg)
          }
        }

        directories[i].macros.push(macro)
      }
    }

    return new Replay(header, directories)
  }

  static parseIntoChunks(buffer: ArrayBuffer) {
    const r = new Reader(buffer)

    if (!checkType(r)) {
      throw new Error('Invalid replay file format')
    }

    const maps = []
    const deltaDecoders = getInitialDeltaDecoders()
    const customMessages: any = []
    const highlightAnalyzer = new HighlightAnalyzer()
    const eventExtractor = new MatchEventExtractor()

    const header = readHeader(r)
    const directories = readDirectories(r, header.dirOffset)

    let currentMap: ReplayMap | undefined
    let currentChunk: ReplayChunk
    let lastFrame: any
    let lastFrameOffset: number
    const state = new ReplayState()

    // read loading segment
    let directoryEndOffset = directories[0].offset + directories[0].length
    r.seek(directories[0].offset)
    while (r.tell() < directoryEndOffset) {
      const frame = readFrame(r, deltaDecoders, customMessages)
      state.feedFrame(
        frame,
        currentMap?.resources.models,
        currentMap?.resources.sounds,
        currentMap?.resources.events
      )

      if (frame.error) {
        throw new Error('Encountered error while reading replay')
      }

      if (frame.type < 2 /* 0 or 1 */) {
        const serverInfo = frame.data.find((msg: any) => msg.type === FrameData.SVC.SERVERINFO)
        if (serverInfo) {
          currentMap = new ReplayMap(serverInfo.data.mapFileName)
          maps.push(currentMap)
        }

        const resourceList = frame.data.find((msg: any) => msg.type === FrameData.SVC.RESOURCELIST)
        if (resourceList && currentMap) {
          currentMap.setResources(resourceList.data)
        }
      }
    }

    if (!(currentMap instanceof ReplayMap)) {
      throw new Error('Error while parsing replay.')
    }

    lastFrameOffset = r.tell()
    currentChunk = new ReplayChunk(state, 0)
    currentMap.addChunk(currentChunk)

    // read playback segment
    directoryEndOffset = directories[1].offset + directories[1].length
    r.seek(directories[1].offset)
    while (true) {
      const offset = r.tell()
      if (offset >= directoryEndOffset) {
        // set last and final chunks data
        const timeLength = lastFrame.time - currentChunk.startTime
        currentChunk.timeLength = timeLength
        const lastFrameLength = offset - lastFrameOffset
        r.seek(lastFrameOffset)
        currentChunk.setData(r.arrx(lastFrameLength, ReaderDataType.UByte))
        r.seek(offset)

        break
      }

      const frame = readFrame(r, deltaDecoders, customMessages)
      state.feedFrame(
        frame,
        currentMap.resources.models,
        currentMap.resources.sounds,
        currentMap.resources.events
      )
      highlightAnalyzer.observe(frame, state.players, Math.max(0, maps.indexOf(currentMap)))
      eventExtractor.observe(
        frame,
        state.players,
        Math.max(0, maps.indexOf(currentMap)),
        currentMap.name
      )
      lastFrame = frame

      if (frame.error) {
        throw new Error('Encountered error while reading replay')
      }

      if (frame.type < 2) {
        const serverInfo = frame.data.find((msg: any) => msg.type === FrameData.SVC.SERVERINFO)
        if (serverInfo) {
          // create new map
          currentMap = new ReplayMap(serverInfo.data.mapFileName)
          maps.push(currentMap)

          // set last chunks data
          const timeLength = lastFrame.time - currentChunk.startTime
          currentChunk.timeLength = timeLength
          const lastFrameLength = offset - lastFrameOffset
          const tempOffset = r.tell()
          r.seek(lastFrameOffset)
          currentChunk.setData(r.arrx(lastFrameLength, ReaderDataType.UByte))
          r.seek(tempOffset)

          // create new chunk
          lastFrameOffset = offset
          currentChunk = new ReplayChunk(state, frame.time)
          currentMap.addChunk(currentChunk)
        }

        const resourceList = frame.data.find((msg: any) => msg.type === FrameData.SVC.RESOURCELIST)
        if (resourceList) {
          currentMap.setResources(resourceList.data)
        }

        if (serverInfo) {
          continue
        }

        for (let i = 0; i < frame.data.length; ++i) {
          const message = frame.data[i]
          if (message.type === FrameData.SVC.SOUND || message.type === FrameData.SVC.SPAWNSTATICSOUND) {
            const sound = currentMap.resources.sounds.find((s: any) => s.index === message.data.soundIndex)
            if (sound) {
              sound.used = true
            }
          } else if (message.type === FrameData.SVC.STUFFTEXT) {
            const sounds = currentMap.resources.sounds
            const commands = message.data.commands

            for (let i = 0; i < commands.length; ++i) {
              const command = commands[i]

              const func = command.func
              if ((func === 'speak' || func === 'spk') && command.params.length === 1) {
                const soundName = `${command.params[0]}.wav`
                const sound = sounds.find((s: any) => s.name === soundName)
                if (sound) {
                  sound.used = true
                }
              }
            }
          }
        }
      } else if (frame.type === 8) {
        const sound = currentMap.resources.sounds.find((s: any) => s.name === frame.sound.sample)
        if (sound) {
          sound.used = true
        }
      }

      if (currentChunk.startTime + 10 < frame.time) {
        // set last chunks data
        currentChunk.timeLength = frame.time - currentChunk.startTime
        const lastFrameLength = offset - lastFrameOffset
        const tempOffset = r.tell()
        r.seek(lastFrameOffset)
        currentChunk.setData(r.arrx(lastFrameLength, ReaderDataType.UByte))
        r.seek(tempOffset)

        // create new chunk
        lastFrameOffset = offset
        currentChunk = new ReplayChunk(state, frame.time)
        currentMap.addChunk(currentChunk)
      }
    }

    const matchEvents = eventExtractor.finish()
    return {
      length: directories[1].time,
      gameDir: header.modName,
      maps,
      deltaDecoders,
      customMessages,
      highlights: highlightAnalyzer.finish(directories[1].time),
      matchEvents,
      weaponEvents: state.weaponEvents,
      moments: buildDemoMoments(matchEvents),
      header
    }
  }

  static readHeader(r: Reader) {
    return readHeader(r)
  }

  static readDirectories(r: Reader, offset: number) {
    return readDirectories(r, offset)
  }

  static readFrame(r: Reader, deltaDecoders: any, customMessages: any) {
    return readFrame(r, deltaDecoders, customMessages)
  }

  static readFrameData(r: Reader, deltaDecoders: any, customMessages: any) {
    return readFrame(r, deltaDecoders, customMessages)
  }
}

const HEADER_SIZE = 544

/**
 * The byte size of the frame at `offset`, or -1 while part of it has not
 * arrived yet. Throws on a frame type the format does not have.
 */
export const frameSizeAt = (view: DataView, offset: number, limit: number): number => {
  if (offset + 9 > limit) return -1
  const type = view.getUint8(offset)
  const body = offset + 9
  switch (type) {
    case 0:
    case 1: {
      if (body + 468 > limit) return -1
      const size = 9 + 468 + view.getUint32(body + 464, true)
      return offset + size <= limit ? size : -1
    }
    case 2:
    case 5:
      return 9
    case 3:
      return offset + 73 <= limit ? 73 : -1
    case 4:
      return offset + 41 <= limit ? 41 : -1
    case 6:
      return offset + 93 <= limit ? 93 : -1
    case 7:
      return offset + 17 <= limit ? 17 : -1
    case 8: {
      if (body + 8 > limit) return -1
      const size = 9 + 8 + view.getUint32(body + 4, true) + 16
      return offset + size <= limit ? size : -1
    }
    case 9: {
      if (body + 4 > limit) return -1
      const size = 9 + 4 + view.getUint32(body, true)
      return offset + size <= limit ? size : -1
    }
    default:
      throw new Error('Encountered error while reading replay')
  }
}

/**
 * Parses a demo that is still being recorded. Bytes are appended as they
 * arrive, in any split; the result holds everything up to the last finished
 * ten-second chunk and has the shape parseIntoChunks returns, so a session
 * built on it plays what has arrived and sees more after each append.
 *
 * A demo in progress has no directory yet (the recorder writes it on stop),
 * so the segments are found from the frames: the loading segment ends at its
 * first type 5 frame and the playback segment follows it directly.
 */
export class ReplayStream {
  /** What has been parsed so far; the same object for the stream's whole life. */
  readonly parsed: any
  /** True once the recording's closing frame has been read. */
  finished = false
  private bytes = new Uint8Array(1 << 20)
  private used = 0
  private reader = new Reader(this.bytes.buffer as ArrayBuffer)
  private offset = HEADER_SIZE
  private phase: 'header' | 'loading' | 'playback' = 'header'
  private readonly state = new ReplayState()
  private readonly events = new MatchEventExtractor()
  private currentMap: ReplayMap | undefined
  private currentChunk: ReplayChunk | undefined
  private chunkOffset = 0
  private lastTime = 0

  constructor() {
    this.parsed = {
      length: 0,
      gameDir: '',
      maps: [],
      deltaDecoders: getInitialDeltaDecoders(),
      customMessages: [],
      highlights: new HighlightAnalyzer().finish(0),
      matchEvents: this.events.finish(),
      weaponEvents: this.state.weaponEvents,
      moments: [],
      header: null
    }
    this.parsed.moments = buildDemoMoments(this.parsed.matchEvents)
  }

  /** How many bytes have been appended; the next range to ask for starts here. */
  get byteLength(): number {
    return this.used
  }

  /** Adds the next bytes of the file. Returns true when a new chunk became playable. */
  append(data: Uint8Array): boolean {
    if (this.finished || data.length === 0) return false
    if (this.used + data.length > this.bytes.length) {
      const grown = new Uint8Array(Math.max(this.bytes.length * 2, this.used + data.length))
      grown.set(this.bytes.subarray(0, this.used))
      this.bytes = grown
      this.reader = new Reader(grown.buffer as ArrayBuffer)
    }
    this.bytes.set(data, this.used)
    this.used += data.length

    if (this.phase === 'header') {
      if (this.used < HEADER_SIZE) return false
      this.reader.seek(0)
      if (!checkType(this.reader)) throw new Error('Invalid replay file format')
      this.parsed.header = readHeader(this.reader)
      this.parsed.gameDir = this.parsed.header.modName
      this.phase = 'loading'
    }

    const before = this.parsed.length
    const view = this.reader.data
    while (!this.finished) {
      const size = frameSizeAt(view, this.offset, this.used)
      if (size < 0) break
      const start = this.offset
      this.reader.seek(start)
      const frame = readFrame(this.reader, this.parsed.deltaDecoders, this.parsed.customMessages)
      this.offset = start + size
      if (this.phase === 'loading') this.loadingFrame(frame)
      else this.playbackFrame(frame, start)
    }
    if (this.parsed.length === before && !this.finished) return false
    this.parsed.matchEvents = this.events.finish()
    this.parsed.moments = buildDemoMoments(this.parsed.matchEvents)
    return true
  }

  private noteMap(frame: any): boolean {
    if (frame.type >= 2) return false
    const serverInfo = frame.data.find((message: any) => message.type === FrameData.SVC.SERVERINFO)
    if (serverInfo) {
      this.currentMap = new ReplayMap(serverInfo.data.mapFileName)
      this.parsed.maps.push(this.currentMap)
    }
    const resourceList = frame.data.find((message: any) => message.type === FrameData.SVC.RESOURCELIST)
    if (resourceList && this.currentMap) this.currentMap.setResources(resourceList.data)
    return Boolean(serverInfo)
  }

  private feed(frame: any): void {
    this.state.feedFrame(
      frame,
      this.currentMap?.resources.models,
      this.currentMap?.resources.sounds,
      this.currentMap?.resources.events
    )
  }

  private loadingFrame(frame: any): void {
    this.feed(frame)
    this.noteMap(frame)
    if (frame.type !== 5) return
    if (!this.currentMap) throw new Error('Error while parsing replay.')
    this.phase = 'playback'
    this.chunkOffset = this.offset
    this.currentChunk = new ReplayChunk(this.state, 0)
    this.currentMap.addChunk(this.currentChunk)
  }

  /** Gives the open chunk its frames, from its first up to `end`, and makes it playable. */
  private closeChunk(end: number, time: number): void {
    const chunk = this.currentChunk as ReplayChunk
    chunk.timeLength = time - chunk.startTime
    chunk.setData(this.bytes.subarray(this.chunkOffset, end))
    this.parsed.length = Math.max(this.parsed.length, time)
  }

  private openChunk(start: number, time: number): void {
    this.chunkOffset = start
    this.currentChunk = new ReplayChunk(this.state, time)
    ;(this.currentMap as ReplayMap).addChunk(this.currentChunk)
  }

  private playbackFrame(frame: any, start: number): void {
    const map = this.currentMap as ReplayMap
    if (frame.type === 5) {
      // The recorder's closing frame: the last chunk ends with it.
      this.closeChunk(this.offset, this.lastTime)
      this.finished = true
      return
    }
    this.feed(frame)
    const mapIndex = Math.max(0, this.parsed.maps.indexOf(map))
    this.events.observe(frame, this.state.players, mapIndex, map.name)
    this.lastTime = frame.time

    if (frame.type < 2) {
      if (this.noteMap(frame)) {
        // A new map starts a new chunk at this frame; the old map keeps the old one.
        const chunk = this.currentChunk as ReplayChunk
        chunk.timeLength = frame.time - chunk.startTime
        chunk.setData(this.bytes.subarray(this.chunkOffset, start))
        this.openChunk(start, frame.time)
        return
      }
      const sounds = (this.currentMap as ReplayMap).resources.sounds
      for (const message of frame.data) {
        if (message.type === FrameData.SVC.SOUND || message.type === FrameData.SVC.SPAWNSTATICSOUND) {
          const sound = sounds.find((candidate: any) => candidate.index === message.data.soundIndex)
          if (sound) sound.used = true
        } else if (message.type === FrameData.SVC.STUFFTEXT) {
          for (const command of message.data.commands) {
            if ((command.func === 'speak' || command.func === 'spk') && command.params.length === 1) {
              const sound = sounds.find((candidate: any) => candidate.name === `${command.params[0]}.wav`)
              if (sound) sound.used = true
            }
          }
        }
      }
    } else if (frame.type === 8) {
      const sound = map.resources.sounds.find((candidate: any) => candidate.name === frame.sound.sample)
      if (sound) sound.used = true
    }

    const chunk = this.currentChunk as ReplayChunk
    if (chunk.startTime + 10 < frame.time) {
      this.closeChunk(start, frame.time)
      this.openChunk(start, frame.time)
    }
  }
}
