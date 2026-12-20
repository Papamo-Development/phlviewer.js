// Development page for the highlight reel; not part of the library build.
import { HighlightReel, httpGameFiles } from './index.ts'
import { TimelineView } from './timeline-view.ts'

declare const REEL_GAME_ROOTS: string[]

const element = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T
const status = element<HTMLSpanElement>('status')
const playButton = element<HTMLButtonElement>('play')
const exportButton = element<HTMLButtonElement>('export')
const highlightsButton = element<HTMLButtonElement>('highlights')
const fullscreenButton = element<HTMLButtonElement>('fullscreen')
const stage = element<HTMLDivElement>('stage')
const player = element<HTMLDivElement>('player')
const toast = element<HTMLDivElement>('toast')
const clock = element<HTMLSpanElement>('clock')

const ICONS = {
  play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M6 4.5h4v15H6zM14 4.5h4v15h-4z"/></svg>',
  fullscreen:
    '<svg viewBox="0 0 24 24"><path d="M4 4h6v2H6v4H4zM14 4h6v6h-2V6h-4zM4 14h2v4h4v2H4zM18 14h2v6h-6v-2h4z"/></svg>',
  exitFullscreen:
    '<svg viewBox="0 0 24 24"><path d="M8 4h2v6H4V8h4zM14 4h2v4h4v2h-6zM4 14h6v6H8v-4H4zM14 14h6v2h-4v4h-2z"/></svg>'
}

/** Seconds an arrow key seeks. */
const SEEK_STEP = 5
const VOLUME_STEP = 0.1
/** Seconds of match sound mixed at a time while playing the whole match. */
const MATCH_AUDIO_CHUNK = 15

let reel: HighlightReel | null = null
let timeline: TimelineView | null = null
let playing = false
/**
 * Where playback is: in the highlight reel (seconds into the reel), or in the
 * whole match after a timeline click (demo seconds).
 */
let position: { mode: 'reel' | 'match'; time: number } = { mode: 'reel', time: 0 }
let volume = 1
/** The stretch of the match marked on the timeline for export; null exports the highlights. */
let section: { start: number; end: number } | null = null

const showSection = () => {
  exportButton.textContent = section
    ? `Export section (${section.end - section.start < 60 ? `${(section.end - section.start).toFixed(1)} s` : formatTime(section.end - section.start)})`
    : 'Export MP4'
  exportButton.title = section
    ? `Exports ${formatTime(section.start)}–${formatTime(section.end)} of the match. Esc clears the section.`
    : 'Exports the highlights. Drag across the timeline to export a section instead.'
}

let audioContext: AudioContext | null = null
let masterGain: GainNode | null = null
let audioSources: AudioBufferSourceNode[] = []
/** Bumped on every start and stop, so a stale animation loop ends itself. */
let run = 0

const formatTime = (seconds: number) => {
  const whole = Math.max(0, Math.floor(seconds))
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}

const length = () => (!reel ? 0 : position.mode === 'reel' ? reel.duration : reel.matchLength)

const showPosition = () => {
  if (!reel) return
  const demoTime = position.mode === 'reel' ? reel.locate(position.time).demoTime : position.time
  timeline?.setPosition(demoTime)
  const label = position.mode === 'reel' ? 'Highlights' : 'Match'
  clock.textContent = `${label} ${formatTime(position.time)} / ${formatTime(length())}`
}

const setPlaying = (value: boolean) => {
  playing = value
  playButton.innerHTML = value ? ICONS.pause : ICONS.play
  playButton.title = value ? 'Pause (Space)' : 'Play (Space)'
  playButton.setAttribute('aria-label', value ? 'Pause' : 'Play')
}

let toastTimer = 0
const showToast = (text: string) => {
  toast.textContent = text
  toast.classList.add('shown')
  clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => toast.classList.remove('shown'), 700)
}

const stopAudio = () => {
  for (const source of audioSources) source.stop()
  audioSources = []
}

const stop = () => {
  run++
  stopAudio()
  setPlaying(false)
}

/** Draws the frame at the current position without playing. */
const drawPosition = async () => {
  if (!reel) return
  if (position.mode === 'reel') await reel.drawAt(position.time)
  else await reel.drawDemoTime(position.time)
  showPosition()
}

/** Plays `buffer` so that its time `offset` is heard at context time `at`. */
const schedule = (context: AudioContext, buffer: AudioBuffer | null, at: number, offset = 0) => {
  if (!buffer || !masterGain) return
  const lateBy = Math.max(0, context.currentTime - at)
  if (offset + lateBy >= buffer.duration) return
  const source = context.createBufferSource()
  source.buffer = buffer
  source.connect(masterGain)
  source.start(Math.max(at, context.currentTime), offset + lateBy)
  audioSources.push(source)
}

const start = async () => {
  if (!reel) return
  const current = reel
  const token = ++run
  setPlaying(true)
  audioContext ??= new AudioContext()
  if (!masterGain) {
    masterGain = audioContext.createGain()
    masterGain.connect(audioContext.destination)
  }
  masterGain.gain.value = volume
  const context = audioContext
  await context.resume()
  if (position.time >= length() - 0.05) position.time = 0
  // At the end of a marked section, Play runs the section again.
  if (position.mode === 'match' && section && Math.abs(position.time - section.end) < 0.05) position.time = section.start
  const from = position.time
  // Playback that starts before a marked section's end pauses on reaching it.
  const pauseAt = position.mode === 'match' && section && from < section.end ? section.end : Infinity
  const mode = position.mode

  // The audio clock paces the picture, so sound and image stay together.
  if (mode === 'reel') {
    const sound = await current.audio()
    if (token !== run) return
    const startedAt = context.currentTime + 0.05
    schedule(context, sound, startedAt, from)
    const tick = async () => {
      if (token !== run) return
      const time = from + Math.max(0, context.currentTime - startedAt)
      if (time >= current.duration) {
        position.time = current.duration
        showPosition()
        return stop()
      }
      position.time = time
      await current.drawAt(time)
      showPosition()
      requestAnimationFrame(() => void tick())
    }
    return void tick()
  }

  // The whole match. Sound is mixed in short stretches, each fetched while the
  // one before plays.
  const end = current.matchLength
  const firstSound = await current.audioRange(from, Math.min(end, from + MATCH_AUDIO_CHUNK))
  if (token !== run) return
  const startedAt = context.currentTime + 0.05
  schedule(context, firstSound, startedAt)
  let nextChunk = 1
  let fetching = false
  const tick = async () => {
    if (token !== run) return
    const time = from + Math.max(0, context.currentTime - startedAt)
    if (time >= Math.min(end, pauseAt)) {
      position.time = Math.min(end, pauseAt)
      stop()
      await current.drawDemoTime(position.time)
      return showPosition()
    }
    position.time = time
    const chunkStart = from + nextChunk * MATCH_AUDIO_CHUNK
    if (!fetching && chunkStart < end && time > chunkStart - MATCH_AUDIO_CHUNK / 2) {
      fetching = true
      const chunk = nextChunk++
      void current.audioRange(chunkStart, Math.min(end, chunkStart + MATCH_AUDIO_CHUNK)).then((sound) => {
        fetching = false
        if (token === run) schedule(context, sound, startedAt + chunk * MATCH_AUDIO_CHUNK)
      })
    }
    await current.drawDemoTime(time)
    showPosition()
    requestAnimationFrame(() => void tick())
  }
  void tick()
}

const toggle = () => {
  if (!reel || playButton.disabled) return
  if (playing) stop()
  else void start()
}

/** Moves to `time` in the current mode; keeps playing if it was playing. */
const seekTo = (time: number) => {
  if (!reel) return
  const wasPlaying = playing
  stop()
  position.time = Math.min(Math.max(time, 0), length())
  if (wasPlaying) void start()
  else void drawPosition()
}

const changeVolume = (delta: number) => {
  volume = Math.round(Math.min(1, Math.max(0, volume + delta)) * 10) / 10
  if (masterGain) masterGain.gain.value = volume
  showToast(volume === 0 ? 'Muted' : `Volume ${Math.round(volume * 100)}%`)
}

const toggleFullscreen = () => {
  if (document.fullscreenElement) void document.exitFullscreen()
  else void player.requestFullscreen()
}

document.addEventListener('fullscreenchange', () => {
  const full = document.fullscreenElement === player
  fullscreenButton.innerHTML = full ? ICONS.exitFullscreen : ICONS.fullscreen
  fullscreenButton.title = full ? 'Exit fullscreen (F)' : 'Fullscreen (F)'
})

const load = async () => {
  // ?demo=<absolute path> loads a demo from disk through the dev server, for
  // demos larger than a file input is convenient for. The folder must be in
  // REEL_DEMO_DIRS.
  const demoPath = new URLSearchParams(location.search).get('demo')
  const file = element<HTMLInputElement>('demo').files?.[0]
  if (!file && !demoPath) return
  stop()
  reel?.dispose()
  reel = null
  playButton.disabled = exportButton.disabled = highlightsButton.disabled = true
  status.textContent = 'Parsing demo and loading map…'
  const [width, height] = element<HTMLSelectElement>('shape').value.split('x').map(Number)
  try {
    const started = performance.now()
    reel = await HighlightReel.create({
      demo: file
        ? await file.arrayBuffer()
        : await fetch(`/@fs/${demoPath!.replace(/\\/g, '/').replace(/^\//, '')}`).then((response) => {
            if (!response.ok) throw new Error(`Demo request failed: ${response.status}`)
            return response.arrayBuffer()
          }),
      files: httpGameFiles(REEL_GAME_ROOTS),
      width,
      height,
      viewModels: JSON.parse(element<HTMLInputElement>('viewmodels').value.trim() || '{}')
    })
    ;(window as unknown as { reel: HighlightReel }).reel = reel
    stage.replaceChildren(reel.canvas, toast)
    const current = reel
    position = { mode: 'reel', time: 0 }
    section = null
    showSection()
    timeline = new TimelineView(
      current.timeline(),
      (demoTime) => {
        if (reel !== current) return
        position.mode = 'match'
        seekTo(demoTime)
      },
      (marked) => {
        section = marked
        showSection()
        // Show the marked section's first frame, paused.
        if (marked && reel === current) {
          position.mode = 'match'
          seekTo(marked.start)
        }
      },
      current.killIcons
    )
    element('timeline').replaceChildren(timeline.element)
    ;(window as unknown as { timeline: TimelineView }).timeline = timeline
    element('clips').textContent = reel.clips
      .map((clip, index) => `${index + 1}. round ${clip.round}, ${clip.startTime.toFixed(1)}s–${clip.endTime.toFixed(1)}s, score ${clip.score}, ${clip.tags.join(' ') || 'kills'}`)
      .join('  |  ')
    status.textContent = `${reel.playerName}: ${reel.clips.length} clips, ${reel.duration.toFixed(1)}s (loaded in ${Math.round(performance.now() - started)} ms)${reel.missingTextures.length ? `, missing textures: ${reel.missingTextures.length}` : ''}${reel.missingMap ? `, map not found: ${reel.missingMap}` : ''}`
    await drawPosition()
    playButton.disabled = exportButton.disabled = highlightsButton.disabled = false
  } catch (error) {
    console.error(error)
    status.textContent = `Failed: ${(error as Error).message}`
  }
}

element('demo').addEventListener('change', () => void load())
element('shape').addEventListener('change', () => void load())
element('viewmodels').addEventListener('change', () => void load())

playButton.addEventListener('click', toggle)
// Clicking the picture plays and pauses, as in a video player.
stage.addEventListener('click', toggle)
stage.addEventListener('dblclick', toggleFullscreen)
fullscreenButton.addEventListener('click', toggleFullscreen)

// Back to the highlight reel after browsing the match.
highlightsButton.addEventListener('click', () => {
  stop()
  position = { mode: 'reel', time: 0 }
  void start()
})

document.addEventListener('keydown', (event) => {
  if ((event.target as HTMLElement).closest('input, select, textarea') || event.altKey || event.ctrlKey || event.metaKey) return
  const actions: Record<string, () => void> = {
    Space: toggle,
    KeyK: toggle,
    ArrowLeft: () => {
      seekTo(position.time - SEEK_STEP)
      showToast(`−${SEEK_STEP} s`)
    },
    ArrowRight: () => {
      seekTo(position.time + SEEK_STEP)
      showToast(`+${SEEK_STEP} s`)
    },
    ArrowUp: () => changeVolume(VOLUME_STEP),
    ArrowDown: () => changeVolume(-VOLUME_STEP),
    KeyF: toggleFullscreen,
    Escape: () => timeline?.clearSection()
  }
  const action = actions[event.code]
  if (!action || !reel) return
  event.preventDefault()
  // A focused button would also react to Space; keep the key for the player.
  ;(document.activeElement as HTMLElement | null)?.blur?.()
  action()
})

setPlaying(false)
fullscreenButton.innerHTML = ICONS.fullscreen

exportButton.addEventListener('click', async () => {
  if (!reel) return
  stop()
  playButton.disabled = exportButton.disabled = highlightsButton.disabled = true
  const started = performance.now()
  try {
    const exported = section
    const blob = await reel.exportMp4(
      60,
      (fraction) => {
        status.textContent = `Exporting… ${Math.round(fraction * 100)}%`
      },
      undefined,
      exported ?? undefined
    )
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    const name = reel.playerName.replace(/[^\w-]+/g, '_')
    link.download = exported
      ? `${name}-${formatTime(exported.start).replace(':', 'm')}s.mp4`
      : `highlights-${name}.mp4`
    link.click()
    status.textContent = `Exported ${(blob.size / 1e6).toFixed(1)} MB in ${((performance.now() - started) / 1000).toFixed(1)} s`
  } catch (error) {
    console.error(error)
    status.textContent = `Export failed: ${(error as Error).message}`
  } finally {
    playButton.disabled = exportButton.disabled = highlightsButton.disabled = false
  }
})

if (new URLSearchParams(location.search).has('demo')) void load()
