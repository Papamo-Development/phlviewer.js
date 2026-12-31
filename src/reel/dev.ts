// Development page for the highlight reel; not part of the library build.
import { HighlightReel, ReelPlayer, findReelPlayer, httpGameFiles, type ReelPlayerState } from './index.ts'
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

let reel: HighlightReel | null = null
let player_: ReelPlayer | null = null
let timeline: TimelineView | null = null

const formatTime = (seconds: number) => {
  const whole = Math.max(0, Math.floor(seconds))
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}

const showState = (state: ReelPlayerState) => {
  timeline?.setPosition(state.demoTime)
  const label = state.position.mode === 'reel' ? 'Highlights' : 'Match'
  clock.textContent = `${label} ${formatTime(state.position.time)} / ${formatTime(state.length)}`
  playButton.innerHTML = state.playing ? ICONS.pause : ICONS.play
  playButton.title = state.playing ? 'Pause (Space)' : 'Play (Space)'
  playButton.setAttribute('aria-label', state.playing ? 'Pause' : 'Play')
  const section = state.section
  exportButton.textContent = section
    ? `Export section (${section.end - section.start < 60 ? `${(section.end - section.start).toFixed(1)} s` : formatTime(section.end - section.start)})`
    : 'Export MP4'
  exportButton.title = section
    ? `Exports ${formatTime(section.start)}–${formatTime(section.end)} of the match. Esc clears the section.`
    : 'Exports the highlights. Drag across the timeline to export a section instead.'
}

let toastTimer = 0
const showToast = (text: string) => {
  toast.textContent = text
  toast.classList.add('shown')
  clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => toast.classList.remove('shown'), 700)
}

const toggle = () => {
  if (!player_ || playButton.disabled) return
  player_.toggle()
}

const changeVolume = (delta: number) => {
  if (!player_) return
  player_.setVolume(player_.state.volume + delta)
  const volume = player_.state.volume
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
  // For scripted use: ?roots=<url>,<url> replaces REEL_GAME_ROOTS,
  // ?size=<width>x<height> the shape picked above, and ?player=<roster index,
  // name or reference> the player followed.
  const params = new URLSearchParams(location.search)
  const demoPath = params.get('demo')
  const file = element<HTMLInputElement>('demo').files?.[0]
  if (!file && !demoPath) return
  player_?.dispose()
  player_ = null
  reel?.dispose()
  reel = null
  playButton.disabled = exportButton.disabled = highlightsButton.disabled = true
  status.textContent = 'Parsing demo and loading map…'
  const [width, height] = (params.get('size') ?? element<HTMLSelectElement>('shape').value).split('x').map(Number)
  try {
    const started = performance.now()
    reel = await HighlightReel.create({
      demo: file
        ? await file.arrayBuffer()
        : await fetch(`/@fs/${demoPath!.replace(/\\/g, '/').replace(/^\//, '')}`).then((response) => {
            if (!response.ok) throw new Error(`Demo request failed: ${response.status}`)
            return response.arrayBuffer()
          }),
      files: httpGameFiles(params.get('roots')?.split(',').filter(Boolean) ?? REEL_GAME_ROOTS),
      pickPlayer: (roster) => {
        const wanted = params.get('player')
        if (!wanted) return null
        const listed = /^\d+$/.test(wanted) ? roster[Number(wanted)] : roster.find((entry) => entry.ref === wanted)
        return listed?.ref ?? findReelPlayer(roster, [wanted])
      },
      width,
      height,
      viewModels: JSON.parse(element<HTMLInputElement>('viewmodels').value.trim() || '{}')
    })
    ;(window as unknown as { reel: HighlightReel }).reel = reel
    stage.replaceChildren(reel.canvas, toast)
    const current = new ReelPlayer(reel, showState)
    player_ = current
    timeline = new TimelineView(
      reel.timeline(),
      (demoTime) => {
        if (player_ === current) current.seekMatch(demoTime)
      },
      (marked) => {
        if (player_ === current) current.setSection(marked)
      },
      reel.killIcons
    )
    element('timeline').replaceChildren(timeline.element)
    ;(window as unknown as { timeline: TimelineView }).timeline = timeline
    element('clips').textContent = reel.clips
      .map((clip, index) => `${index + 1}. round ${clip.round}, ${clip.startTime.toFixed(1)}s–${clip.endTime.toFixed(1)}s, score ${clip.score}, ${clip.tags.join(' ') || 'kills'}`)
      .join('  |  ')
    status.textContent = `${reel.playerName}: ${reel.clips.length} clips, ${reel.duration.toFixed(1)}s (loaded in ${Math.round(performance.now() - started)} ms)${reel.missingTextures.length ? `, missing textures: ${reel.missingTextures.length}` : ''}${reel.missingMap ? `, map not found: ${reel.missingMap}` : ''}`
    await current.draw()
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
highlightsButton.addEventListener('click', () => player_?.playHighlights())

document.addEventListener('keydown', (event) => {
  if ((event.target as HTMLElement).closest('input, select, textarea') || event.altKey || event.ctrlKey || event.metaKey) return
  const actions: Record<string, () => void> = {
    Space: toggle,
    KeyK: toggle,
    ArrowLeft: () => {
      player_?.seek(player_.state.position.time - SEEK_STEP)
      showToast(`−${SEEK_STEP} s`)
    },
    ArrowRight: () => {
      player_?.seek(player_.state.position.time + SEEK_STEP)
      showToast(`+${SEEK_STEP} s`)
    },
    ArrowUp: () => changeVolume(VOLUME_STEP),
    ArrowDown: () => changeVolume(-VOLUME_STEP),
    KeyF: toggleFullscreen,
    Escape: () => timeline?.clearSection()
  }
  const action = actions[event.code]
  if (!action || !player_) return
  event.preventDefault()
  // A focused button would also react to Space; keep the key for the player.
  ;(document.activeElement as HTMLElement | null)?.blur?.()
  action()
})

playButton.innerHTML = ICONS.play
fullscreenButton.innerHTML = ICONS.fullscreen

exportButton.addEventListener('click', async () => {
  if (!reel || !player_) return
  playButton.disabled = exportButton.disabled = highlightsButton.disabled = true
  const started = performance.now()
  try {
    const exported = player_.state.section
    const blob = await player_.exportMp4((fraction) => {
      status.textContent = `Exporting… ${Math.round(fraction * 100)}%`
    })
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
