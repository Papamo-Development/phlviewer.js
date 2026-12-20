import { readCoord } from './readCoord'
import { readDelta } from './readDelta'
import { BitStream } from '../BitReader'
import type { DeltaDecoderTable } from './DeltaDecoder'
import { type Reader, ReaderDataType } from '../Reader'
import { readTempEntity } from './TempEntityReader'
import { isPlayerEntityIndex } from './EntityStateUpdates'
export { SVC } from './ServiceMessages'

type FrameDataHandler = (
  r: Reader,
  deltaDecoder: DeltaDecoderTable,
  isHltv: boolean,
  maxPlayers: number
) => any

export const frameReaders = {
  bad() {
    throw new Error('Invalid message type')
  },
  nop(): null {
    return null
  },
  disconnect(r: Reader) {
    return {
      reason: r.str()
    }
  },
  event(r: Reader, deltaDecoders: DeltaDecoderTable) {
    const bs = new BitStream(r.data.buffer)
    bs.index = r.tell() * 8

    type Event = {
      index: number
      packetIndex?: number
      fireTime?: number
      delta?: { [name: string]: any }
    }

    const events: Event[] = []
    const eventCount = bs.readBits(5)
    for (let i = 0; i < eventCount; ++i) {
      const event: Event = {
        index: bs.readBits(10)
      }
      const packetIndexBit = bs.readBits(1)
      if (packetIndexBit) {
        event.packetIndex = bs.readBits(11)
        const deltaBit = bs.readBits(1)
        if (deltaBit) {
          event.delta = readDelta(bs, deltaDecoders.event_t)
        }
      }
      const fireTimeBit = bs.readBits(1)
      if (fireTimeBit) {
        event.fireTime = bs.readBits(16)
      }

      events.push(event)
    }

    if (bs.index % 8 > 0) {
      r.seek(Math.floor(bs.index / 8) + 1)
    } else {
      r.seek(bs.index / 8)
    }

    return { events }
  },
  version(r: Reader) {
    return {
      version: r.ui()
    }
  },
  setView(r: Reader) {
    return {
      entityIndex: r.s()
    }
  },
  sound(r: Reader) {
    const bs = new BitStream(r.data.buffer)
    bs.index = r.tell() * 8

    const flags = bs.readBits(9)

    let volume = 1
    if ((flags & 1) !== 0) {
      volume = bs.readBits(8) / 255
    }

    let attenuation = 1
    if ((flags & 2) !== 0) {
      attenuation = bs.readBits(8) / 64
    }

    const channel = bs.readBits(3)
    const entityIndex = bs.readBits(11)

    let soundIndex: number
    if ((flags & 4) !== 0) {
      soundIndex = bs.readBits(16)
    } else {
      soundIndex = bs.readBits(8)
    }

    const xFlag = bs.readBits(1)
    const yFlag = bs.readBits(1)
    const zFlag = bs.readBits(1)
    let xPosition = 0
    let yPosition = 0
    let zPosition = 0
    if (xFlag) {
      xPosition = readCoord(bs)
    }
    if (yFlag) {
      yPosition = readCoord(bs)
    }
    if (zFlag) {
      zPosition = readCoord(bs)
    }

    let pitch = 100
    if ((flags & 8) !== 0) {
      pitch = bs.readBits(8)
    }

    if (bs.index % 8 > 0) {
      r.seek(Math.floor(bs.index / 8) + 1)
    } else {
      r.seek(bs.index / 8)
    }

    return {
      flags,
      volume,
      attenuation,
      channel,
      entityIndex,
      soundIndex,
      xPosition,
      yPosition,
      zPosition,
      pitch
    }
  },
  time(r: Reader) {
    return {
      time: r.f()
    }
  },
  print(r: Reader) {
    return {
      message: r.str()
    }
  },
  stuffText(r: Reader) {
    const message = r.str()
    const commands = message.split(';').map((command) => {
      const args = command
        .split(/\s*("[^"]+"|[^\s"]+)/)
        .map((arg) => arg.replace(/^"(.*)"$/, '$1').trim())
        .filter((arg) => arg)

      const func = args[0]
      const params = args.slice(1)

      return { func, params }
    })

    return { commands }
  },
  setAngle(r: Reader) {
    return {
      pitch: r.s(),
      yaw: r.s(),
      roll: r.s()
    }
  },
  serverInfo(r: Reader) {
    const info = {
      protocol: r.i(),
      spawnCount: r.i(), // map change count
      mapCrc: r.i(),
      clientDllHash: r.arrx(16, ReaderDataType.UByte),
      maxPlayers: r.ub(),
      playerIndex: r.ub(),
      isDeathmatch: r.ub(),
      gameDir: r.str(),
      hostName: r.str(),
      mapFileName: r.str(), // path to map relative in mod directory
      mapCycle: r.str()
    }
    r.skip(1) // skip padding

    return info
  },
  lightStyle(r: Reader) {
    return {
      index: r.ub(),
      lightInfo: r.str()
    }
  },
  updateUserInfo(r: Reader) {
    return {
      clientIndex: r.ub(),
      clientUserId: r.ui(),
      clientUserInfo: r.str(),
      clientCdKeyHash: r.arrx(16, ReaderDataType.UByte)
    }
  },
  deltaDescription(r: Reader, deltaDecoders: DeltaDecoderTable) {
    const data: {
      name: string
      fields: { [name: string]: any }[]
    } = {
      name: r.str(),
      fields: []
    }

    const bs = new BitStream(r.data.buffer)
    const fieldCount = r.us()
    bs.index = r.tell() * 8
    for (let i = 0; i < fieldCount; ++i) {
      data.fields.push(readDelta(bs, deltaDecoders.delta_description_t))
    }
    deltaDecoders[data.name] = data.fields as any

    if (bs.index % 8 > 0) {
      r.seek(Math.floor(bs.index / 8) + 1)
    } else {
      r.seek(bs.index / 8)
    }

    return data
  },
  clientData(r: Reader, deltaDecoders: DeltaDecoderTable, isHltv: boolean) {
    // HLTV packets include the SVC_CLIENTDATA marker without a payload.
    if (isHltv) {
      return { clientData: {} }
    }

    const bs = new BitStream(r.data.buffer)
    bs.index = r.tell() * 8

    const deltaSequence = bs.readBits(1)
    if (deltaSequence) {
      // delta update mask
      bs.index += 8
    }

    const clientDataDecoder = deltaDecoders.clientdata_t
    const clientData = readDelta(bs, clientDataDecoder)

    // TODO: weapon data
    const weaponDataDecoder = deltaDecoders.weapon_data_t
    while (bs.readBits(1)) {
      bs.index += 6 // weapon index
      readDelta(bs, weaponDataDecoder) // weapon data
    }

    if (bs.index % 8 > 0) {
      r.seek(Math.floor(bs.index / 8) + 1)
    } else {
      r.seek(bs.index / 8)
    }

    return {
      clientData
    }
  },
  stopSound(r: Reader) {
    return {
      entityIndex: r.s()
    }
  },
  pings(r: Reader) {
    const bs = new BitStream(r.data.buffer)
    bs.index = r.tell() * 8

    const pings = []
    while (bs.readBits(1)) {
      pings.push({
        slot: bs.readBits(8),
        ping: bs.readBits(8),
        loss: bs.readBits(8)
      })
    }

    if (bs.index % 8 > 0) {
      r.seek(Math.floor(bs.index / 8) + 1)
    } else {
      r.seek(bs.index / 8)
    }

    return pings
  },
  particle(r: Reader) {
    return {
      position: [r.s() / 8, r.s() / 8, r.s() / 8],
      direction: [r.b(), r.b(), r.b()],
      count: r.ub(),
      color: r.ub()
    }
  },
  damage(): null {
    // unused
    return null
  },
  spawnStatic(r: Reader) {
    const data: any = {
      modelIndex: r.s(),
      sequence: r.b(),
      frame: r.b(),
      colorMap: r.s(),
      skin: r.b(),
      position: [],
      rotation: []
    }
    data.position[0] = r.s() / 8
    data.rotation[0] = r.b() * (360 / 256)
    data.position[1] = r.s() / 8
    data.rotation[1] = r.b() * (360 / 256)
    data.position[2] = r.s() / 8
    data.rotation[2] = r.b() * (360 / 256)
    data.renderMode = r.b()
    if (data.renderMode) {
      data.renderAmt = r.b()
      data.renderColor = [r.ub(), r.ub(), r.ub()]
      data.renderFx = r.b()
    }

    return data
  },
  eventReliable(r: Reader, deltaDecoders: DeltaDecoderTable) {
    const bs = new BitStream(r.data.buffer)
    bs.index = r.tell() * 8

    const eventIndex = bs.readBits(10)
    const eventData = readDelta(bs, deltaDecoders['event_t'])
    const delayBit = bs.readBits(1)
    let delay = 0
    if (delayBit) {
      delay = bs.readBits(16)
    }

    if (bs.index % 8 > 0) {
      r.seek(Math.floor(bs.index / 8) + 1)
    } else {
      r.seek(bs.index / 8)
    }

    return {
      eventIndex,
      eventData,
      delayBit,
      delay
    }
  },
  spawnBaseLine(r: Reader, deltaDecoders: DeltaDecoderTable, _isHltv = false, maxPlayers = 32) {
    const bs = new BitStream(r.data.buffer)
    bs.index = r.tell() * 8

    const entities = []
    while (true) {
      const entityIdx = bs.readBits(11)
      if (entityIdx === (1 << 11) - 1) {
        break
      }

      const entityType = bs.readBits(2)
      let entityTypeString: string
      if (entityType & 1) {
        if (isPlayerEntityIndex(entityIdx, maxPlayers)) {
          entityTypeString = 'entity_state_player_t'
        } else {
          entityTypeString = 'entity_state_t'
        }
      } else {
        entityTypeString = 'custom_entity_state_t'
      }

      entities[entityIdx] = readDelta(bs, deltaDecoders[entityTypeString])
    }

    const footer = bs.readBits(5)
    if (footer !== (1 << 5) - 1) {
      throw new Error('Bad spawnbaseline')
    }

    const nExtraData = bs.readBits(6)
    const extraData = []
    for (let i = 0; i < nExtraData; ++i) {
      extraData.push(readDelta(bs, deltaDecoders.entity_state_t))
    }

    if (bs.index % 8 > 0) {
      r.seek(Math.floor(bs.index / 8) + 1)
    } else {
      r.seek(bs.index / 8)
    }

    return {
      entities,
      extraData
    }
  },
  tempEntity(r: Reader) {
    return readTempEntity(r)
  },
  setPause(r: Reader) {
    return {
      isPaused: r.b()
    }
  },
  signOnNum(r: Reader) {
    return {
      sign: r.b()
    }
  },
  centerPrint(r: Reader) {
    return {
      message: r.str()
    }
  },
  killedMonster(): null {
    // unused
    return null
  },
  foundSecret(): null {
    // unused
    return null
  },
  spawnStaticSound(r: Reader) {
    return {
      position: [r.s() / 8, r.s() / 8, r.s() / 8],
      soundIndex: r.us(),
      volume: r.ub() / 255,
      attenuation: r.ub() / 64,
      entityIndex: r.us(),
      pitch: r.ub(),
      flags: r.ub()
    }
  },
  intermission(): null {
    // has no arguments
    return null
  },
  finale(r: Reader) {
    return {
      text: r.str()
    }
  },
  cdTrack(r: Reader) {
    return {
      track: r.b(),
      loopTrack: r.b()
    }
  },
  restore(r: Reader) {
    const saveName = r.str()
    const mapCount = r.ub()
    const maps = []
    for (let i = 0; i < mapCount; ++i) {
      maps.push(r.str())
    }

    return { saveName, maps }
  },
  cutscene(r: Reader) {
    return {
      text: r.str()
    }
  },
  weaponAnim(r: Reader) {
    return {
      sequenceNumber: r.b(),
      weaponModelBodyGroup: r.b()
    }
  },
  decalName(r: Reader) {
    return {
      positionIndex: r.ub(),
      decalName: r.str()
    }
  },
  roomType(r: Reader) {
    return {
      type: r.us()
    }
  },
  addAngle(r: Reader) {
    // NOTE: not sure if (360/65536) or (65536/360)
    return {
      angleToAdd: r.s() / (360 / 65536)
    }
  },
  newUserMsg(r: Reader) {
    return {
      index: r.ub(),
      size: r.b(),
      name: r.nstr(16)
    }
  },
  packetEntities(r: Reader, deltaDecoders: DeltaDecoderTable, _isHltv = false, maxPlayers = 32) {
    const bs = new BitStream(r.data.buffer)
    bs.index = r.tell() * 8

    const entityStates = []
    bs.readBits(16) // skip entity count (unreliable)
    let entityNumber = 0
    while (true) {
      const footer = bs.readBits(16)
      if (footer === 0) {
        break
      }

      bs.index -= 16

      const entityNumberIncrement = bs.readBits(1)
      if (!entityNumberIncrement) {
        const absoluteEntityNumber = bs.readBits(1)
        if (absoluteEntityNumber) {
          entityNumber = bs.readBits(11)
        } else {
          entityNumber += bs.readBits(6)
        }
      } else {
        entityNumber++
      }

      const custom = bs.readBits(1)
      const useBaseline = bs.readBits(1)
      if (useBaseline) {
        bs.index += 6 // baseline index
      }

      let entityType = 'entity_state_t'
      if (isPlayerEntityIndex(entityNumber, maxPlayers)) {
        entityType = 'entity_state_player_t'
      } else if (custom) {
        entityType = 'custom_entity_state_t'
      }

      entityStates[entityNumber] = readDelta(bs, deltaDecoders[entityType])
    }

    if (bs.index % 8 > 0) {
      r.seek(Math.floor(bs.index / 8) + 1)
    } else {
      r.seek(bs.index / 8)
    }

    return { entityStates }
  },
  deltaPacketEntities(r: Reader, deltaDecoders: DeltaDecoderTable, _isHltv = false, maxPlayers = 32) {
    const bs = new BitStream(r.data.buffer)
    bs.index = r.tell() * 8

    bs.readBits(16) // skip entity count (unreliable)
    bs.index += 8 // either updatemask or delta sequence number

    const entityStates = []
    const removedEntityIndices = []
    let entityIdx = 0
    while (true) {
      const footer = bs.readBits(16)
      if (footer === 0) {
        break
      }

      bs.index -= 16

      const removeEntity = bs.readBits(1)
      const absoluteEntityNumber = bs.readBits(1)
      if (absoluteEntityNumber) {
        entityIdx = bs.readBits(11)
      } else {
        entityIdx += bs.readBits(6)
      }

      if (removeEntity) {
        removedEntityIndices.push(entityIdx)
        continue
      }

      const custom = bs.readBits(1)
      let entityType = 'entity_state_t'
      if (isPlayerEntityIndex(entityIdx, maxPlayers)) {
        entityType = 'entity_state_player_t'
      } else if (custom) {
        entityType = 'custom_entity_state_t'
      }

      entityStates[entityIdx] = readDelta(bs, deltaDecoders[entityType])
    }

    if (bs.index % 8 > 0) {
      r.seek(Math.floor(bs.index / 8) + 1)
    } else {
      r.seek(bs.index / 8)
    }

    return { entityStates, removedEntityIndices }
  },
  choke(): null {
    // no arguments
    return null
  },
  resourceList(r: Reader) {
    const bs = new BitStream(r.data.buffer)
    bs.index = r.tell() * 8

    // TODO: extract more data???

    const entries = []
    const entryCount = bs.readBits(12)
    for (let i = 0; i < entryCount; ++i) {
      const entry = {
        type: bs.readBits(4),
        name: bs.readString(),
        index: bs.readBits(12),
        size: bs.readBits(24)
      }

      const flags = bs.readBits(3)
      if (flags & 4) {
        // TODO: entry.md5hash = read 128 bits
        bs.index += 128
      }

      // 1 bit = boolean hasExtraInfo
      if (bs.readBits(1)) {
        // 32 bytes extraInfo
        bs.index += 256
      }

      entries.push(entry)
    }

    if (bs.readBits(1)) {
      while (bs.readBits(1)) {
        const nBits = bs.readBits(1) ? 5 : 10
        bs.index += nBits
      }
    }

    if (bs.index % 8 > 0) {
      r.seek(Math.floor(bs.index / 8) + 1)
    } else {
      r.seek(bs.index / 8)
    }

    return entries
  },
  newMoveVars(r: Reader) {
    return {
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
      footsteps: r.b(),
      rollAngle: r.f(),
      rollSpeed: r.f(),
      skyColor: [r.f(), r.f(), r.f()],
      skyVec: [r.f(), r.f(), r.f()],
      skyName: r.str()
    }
  },
  resourceRequest(r: Reader) {
    const data = {
      spawnCount: r.i()
    }
    r.skip(4) // unknown (always 0)

    return data
  },
  customization(r: Reader) {
    const playerIndex = r.ub()
    const type = r.ub()
    const name = r.str()
    const index = r.us()
    const downloadSize = r.ui()
    const flags = r.ub()
    let md5hash: number[] | null = null
    if (flags & 4) {
      md5hash = [r.i(), r.i(), r.i(), r.i()]
    }

    return {
      playerIndex,
      type,
      name,
      index,
      downloadSize,
      flags,
      md5hash
    }
  },
  crosshairAngle(r: Reader) {
    return {
      pitch: r.b(),
      yaw: r.b()
    }
  },
  soundFade(r: Reader) {
    return {
      initialPercent: r.ub(),
      holdTime: r.ub(),
      fadeOutTime: r.ub(),
      fadeInTime: r.ub()
    }
  },
  fileTxferFailed(r: Reader) {
    return {
      filename: r.str()
    }
  },
  hltv(r: Reader) {
    return {
      mode: r.ub()
    }
  },
  director(r: Reader) {
    const length = r.ub()
    return {
      flag: r.ub(),
      message: r.nstr(length - 1)
    }
  },
  voiceInit(r: Reader) {
    return {
      codecName: r.str(),
      quality: r.b()
    }
  },
  voiceData(r: Reader) {
    const playerIndex = r.ub()
    const size = r.us()
    const data = r.arrx(size, ReaderDataType.UByte)
    return { playerIndex, data }
  },
  sendExtraInfo(r: Reader) {
    return {
      fallbackDir: r.str(),
      canCheat: r.ub()
    }
  },
  timeScale(r: Reader) {
    return {
      timeScale: r.f()
    }
  },
  resourceLocation(r: Reader) {
    return {
      url: r.str()
    }
  },
  sendCvarValue(r: Reader) {
    // deprecated
    return {
      name: r.str()
    }
  },
  sendCvarValue2(r: Reader) {
    return {
      requestId: r.ui(),
      name: r.str()
    }
  }
}

// prettier-ignore
const frameReadHandlers = [
  frameReaders.bad,                 // SVC_BAD                      0
  frameReaders.nop,                 // SVC_NOP                      1
  frameReaders.disconnect,          // SVC_DISCONNECT               2
  frameReaders.event,               // SVC_EVENT                    3
  frameReaders.version,             // SVC_VERSION                  4
  frameReaders.setView,             // SVC_SETVIEW                  5
  frameReaders.sound,               // SVC_SOUND                    6
  frameReaders.time,                // SVC_TIME                     7
  frameReaders.print,               // SVC_PRINT                    8
  frameReaders.stuffText,           // SVC_STUFFTEXT                9
  frameReaders.setAngle,            // SVC_SETANGLE                10
  frameReaders.serverInfo,          // SVC_SERVERINFO              11
  frameReaders.lightStyle,          // SVC_LIGHTSTYLE              12
  frameReaders.updateUserInfo,      // SVC_UPDATEUSERINFO          13
  frameReaders.deltaDescription,    // SVC_DELTADESCRIPTION        14
  frameReaders.clientData,          // SVC_CLIENTDATA              15
  frameReaders.stopSound,           // SVC_STOPSOUND               16
  frameReaders.pings,               // SVC_PINGS                   17
  frameReaders.particle,            // SVC_PARTICLE                18
  frameReaders.damage,              // SVC_DAMAGE                  19
  frameReaders.spawnStatic,         // SVC_SPAWN            20
  frameReaders.eventReliable,       // SVC_EVENT_RELIABLE          21
  frameReaders.spawnBaseLine,       // SVC_SPAWNBASELINE           22
  frameReaders.tempEntity,          // SVC_TEMPENTITY              23
  frameReaders.setPause,            // SVC_SETPAUSE                24
  frameReaders.signOnNum,           // SVC_SIGNONNUM               25
  frameReaders.centerPrint,         // SVC_CENTERPRINT             26
  frameReaders.killedMonster,       // SVC_KILLEDMONSTER           27
  frameReaders.foundSecret,         // SVC_FOUNDSECRET             28
  frameReaders.spawnStaticSound,    // SVC_SPAWNSTATICSOUND        29
  frameReaders.intermission,        // SVC_INTERMISSION            30
  frameReaders.finale,              // SVC_FINALE                  31
  frameReaders.cdTrack,             // SVC_CDTRACK                 32
  frameReaders.restore,             // SVC_RESTORE                 33
  frameReaders.cutscene,            // SVC_CUTSCENE                34
  frameReaders.weaponAnim,          // SVC_WEAPONANIM              35
  frameReaders.decalName,           // SVC_DECALNAME               36
  frameReaders.roomType,            // SVC_ROOMTYPE                37
  frameReaders.addAngle,            // SVC_ADDANGLE                38
  frameReaders.newUserMsg,          // SVC_NEWUSERMSG              39
  frameReaders.packetEntities,      // SVC_PACKETENTITIES          40
  frameReaders.deltaPacketEntities, // SVC_DELTAPACKETENTITIES     41
  frameReaders.choke,               // SVC_CHOKE                   42
  frameReaders.resourceList,        // SVC_RESOURCELIST            43
  frameReaders.newMoveVars,         // SVC_NEWMOVEVARS             44
  frameReaders.resourceRequest,     // SVC_RESOURCEREQUEST         45
  frameReaders.customization,       // SVC_CUSTOMIZATION           46
  frameReaders.crosshairAngle,      // SVC_CROSSHAIRANGLE          47
  frameReaders.soundFade,           // SVC_SOUNDFADE               48
  frameReaders.fileTxferFailed,     // SVC_FILETXFERFAILED         49
  frameReaders.hltv,                // SVC_HLTV                    50
  frameReaders.director,            // SVC_DIRECTOR                51
  frameReaders.voiceInit,           // SVC_VOICEINIT               52
  frameReaders.voiceData,           // SVC_VOICEDATA               53
  frameReaders.sendExtraInfo,       // SVC_SENDEXTRAINFO           54
  frameReaders.timeScale,           // SVC_TIMESCALE               55
  frameReaders.resourceLocation,    // SVC_RESOURCELOCATION        56
  frameReaders.sendCvarValue,       // SVC_SENDCVARVALUE           57
  frameReaders.sendCvarValue2       // SVC_SENDCVARVALUE2          58
] as FrameDataHandler[]

export function readFrame(
  r: Reader,
  type: number,
  deltaDecoders: DeltaDecoderTable,
  isHltv = false,
  maxPlayers = 32
) {
  if (type === 0) {
    // SVC_BAD shouldn't happen
    return null
  }

  const handler = frameReadHandlers[type]
  if (handler) {
    return handler(r, deltaDecoders, isHltv, maxPlayers)
  }

  return null
}
