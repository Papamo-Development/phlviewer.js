import type { TimelineData, TimelineMarker, TimelineMarkerKind } from './timeline-data.ts'
import { killIconName, type KillIcons } from './kill-icons.ts'
import { tinted } from './game-hud.ts'
import { englishReelText, type ReelText } from './text.ts'

const WINNER_COLOR = { ct: '#3d7fd9', terrorist: '#d9822b' } as const
const UNDECIDED_COLOR = '#4a4f57'
const MARKER_COLOR: Record<TimelineMarkerKind, string> = {
  kill: '#7be07b',
  death: '#e65a5a',
  'bomb-planted': '#ffcc33',
  'bomb-defused': '#5ab4ff',
  'bomb-exploded': '#ff7a3d',
  report: '#ff4fd8'
}

/** Longest section that can be marked for export, in seconds. */
export const MAX_SECTION = 300
/** Pointer travel, in pixels, before a press counts as a drag rather than a click. */
const DRAG_THRESHOLD = 4

export type TimelineSection = { start: number; end: number }

/** Pixel layout, in CSS pixels. */
const MARKER_ROW = 14
const BAR_TOP = 18
const BAR_HEIGHT = 12
const HEIGHT = BAR_TOP + BAR_HEIGHT + 16
const ROUND_GAP = 2
/** The player bar's colour, painted behind the track. */
const TRACK_BACKGROUND = '#15171a'
/** Height of kill feed icons on the track, in pixels. */
const ICON_HEIGHT = 11
/** Deaths use the kill feed icon in red, so they read apart from kills. */
const DEATH_TINT = [235, 70, 70] as const
/** Narrowest window the track zooms to, in seconds. */
const MIN_VIEW = 10
/** How fast Ctrl+wheel zooms: the window scales by e^(delta × this) per wheel pixel. */
const ZOOM_SPEED = 0.002

const formatLength = (seconds: number): string =>
  seconds < 60 ? `${seconds.toFixed(1)} s` : `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
/** Pixels either side of a highlight that still select it on click. */
const HIGHLIGHT_SLACK = 4
/** Pixels a hovered round segment grows above and below the track. */
const HOVER_GROW = 4
/** Hover growth eases toward its target with this time constant, in seconds. */
const HOVER_EASE = 0.06

/**
 * A match scrubber: one segment per round coloured by the winning side, the
 * player's kills, deaths and bomb events as ticks above it, and the reel's
 * clips outlined. Clicking calls `onSeek` with a demo time.
 */
export class TimelineView {
  readonly element: HTMLDivElement
  private readonly canvas: HTMLCanvasElement
  private readonly tooltip: HTMLDivElement
  private position: number | null = null
  private width = 0
  private section: TimelineSection | null = null
  private drag: { anchor: number; x: number; moved: boolean } | null = null
  /** Fingers on the track, by pointer, with where each is across it. */
  private readonly fingers = new Map<number, number>()
  private pinch: { distance: number; span: number; anchor: number } | null = null
  /** Index of the round under the pointer, and each round's growth from 0 to 1. */
  /** The stretch of the match shown, in demo seconds. */
  private view: { start: number; end: number }
  private pending = 0
  private hoveredRound = -1
  /** Where each marker was last drawn, for hover. */
  private markerBoxes: { left: number; right: number; marker: TimelineMarker }[] = []
  private readonly growth: number[] = []
  private animating = false

  /**
   * `onSeek` gets the demo time of a click; `onSection` the section marked by
   * dragging across the track (at most MAX_SECTION seconds), or null once cleared.
   */
  constructor(
    private data: TimelineData,
    private readonly onSeek: (demoTime: number) => void,
    private readonly onSection: (section: TimelineSection | null) => void = () => {},
    /** Kill feed sprites from `loadKillIcons`; without them kills and deaths are ticks. */
    private readonly icons: KillIcons = new Map(),
    private readonly text: ReelText = englishReelText
  ) {
    this.view = { start: 0, end: data.length }
    this.element = document.createElement('div')
    this.element.style.cssText = 'position: relative; user-select: none;'
    this.canvas = document.createElement('canvas')
    this.canvas.style.cssText = `display: block; width: 100%; height: ${HEIGHT}px; cursor: pointer; touch-action: none;`
    this.tooltip = document.createElement('div')
    this.tooltip.style.cssText =
      'position: absolute; bottom: 100%; transform: translateX(-50%); margin-bottom: 4px; padding: 3px 7px; ' +
      'background: rgba(0,0,0,0.85); color: #eee; font: 12px system-ui, sans-serif; white-space: nowrap; ' +
      'pointer-events: none; display: none;'
    this.element.append(this.canvas, this.tooltip)

    this.canvas.addEventListener('wheel', (event) => this.wheel(event), { passive: false })
    this.canvas.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return
      this.canvas.setPointerCapture(event.pointerId)
      if (event.pointerType === 'touch') {
        this.fingers.set(event.pointerId, this.canvasX(event))
        if (this.fingers.size === 2) return this.startPinch()
        if (this.fingers.size > 2) return
      }
      this.drag = { anchor: this.timeAt(event.offsetX), x: event.offsetX, moved: false }
    })
    this.canvas.addEventListener('pointermove', (event) => {
      if (this.fingers.has(event.pointerId)) this.fingers.set(event.pointerId, this.canvasX(event))
      if (this.pinch) return this.movePinch()
      if (!this.drag) return this.hover(event.offsetX, event.offsetY)
      if (!this.drag.moved && Math.abs(event.offsetX - this.drag.x) < DRAG_THRESHOLD) return
      this.drag.moved = true
      this.tooltip.style.display = 'none'
      const anchor = this.drag.anchor
      const time = this.timeAt(event.offsetX)
      // The far end stops MAX_SECTION seconds from where the drag began.
      const end = Math.min(Math.max(time, anchor - MAX_SECTION), anchor + MAX_SECTION)
      this.section = { start: Math.min(anchor, end), end: Math.max(anchor, end) }
      this.draw()
      this.hover(event.offsetX, event.offsetY)
    })
    this.canvas.addEventListener('pointerup', (event) => {
      this.liftFinger(event.pointerId)
      const drag = this.drag
      this.drag = null
      if (!drag) return
      if (drag.moved && this.section && this.section.end - this.section.start >= 0.5) {
        this.onSection({ ...this.section })
      } else if (drag.moved) {
        this.clearSection()
      } else {
        this.select(this.timeAt(event.offsetX), event.shiftKey, event.offsetX)
      }
    })
    this.canvas.addEventListener('pointercancel', (event) => {
      this.liftFinger(event.pointerId)
      this.drag = null
    })
    this.canvas.addEventListener('mouseleave', () => {
      this.tooltip.style.display = 'none'
      this.setHoveredRound(-1)
    })
    new ResizeObserver(() => this.draw()).observe(this.canvas)
  }

  /**
   * A click marks the highlight under it, or else the whole round, and jumps
   * to its start. A click inside what is already marked jumps to that exact
   * time and keeps the mark. Between rounds it only jumps.
   */
  private select(time: number, extend = false, x = 0): void {
    // Highlights are a few pixels wide on a full match, so allow some slack.
    const slack = (HIGHLIGHT_SLACK / Math.max(this.width, 1)) * this.span()
    const target =
      this.data.highlights.find((clip) => time >= clip.start - slack && time <= clip.end + slack) ??
      this.data.rounds.find((round) => time >= round.start && time <= round.end)
    if (!target) return this.onSeek(time)
    // The second click in a marked round or highlight picks a moment in it.
    const marked = this.section
    if (!extend && marked && ((time >= marked.start && time <= marked.end) || Math.abs(marked.start - target.start) < 0.05))
      return this.onSeek(time)
    if (extend && this.section) {
      // Shift+click adds the round just before or just after the section,
      // as long as the section stays within MAX_SECTION.
      const rounds = this.data.rounds
      const index = rounds.findIndex((round) => time >= round.start && time <= round.end)
      if (index < 0) return
      const first = rounds.findIndex((round) => round.end > this.section!.start + 0.05)
      const last = rounds.length - 1 - [...rounds].reverse().findIndex((round) => round.start < this.section!.end - 0.05)
      if (index >= first && index <= last) return
      if (index !== first - 1 && index !== last + 1) {
        this.flash(this.text.shiftClickAdjacent, x)
        return
      }
      const start = Math.min(this.section.start, rounds[index].start)
      const end = Math.max(this.section.end, rounds[index].end)
      if (end - start > MAX_SECTION + 0.05) {
        this.flash(this.text.sectionTooLong(formatLength(end - start)), x)
        return
      }
      this.section = { start, end }
      this.draw()
      this.onSection({ ...this.section })
      return
    }
    this.section = { start: target.start, end: Math.min(target.end, target.start + MAX_SECTION) }
    this.draw()
    this.onSection({ ...this.section })
  }

  private flashTimer = 0

  /** Shows a short message above the track at `x`. */
  private flash(text: string, x: number): void {
    this.tooltip.textContent = text
    this.tooltip.style.left = `${Math.min(Math.max(x, 160), this.width - 160)}px`
    this.tooltip.style.display = 'block'
    clearTimeout(this.flashTimer)
    this.flashTimer = window.setTimeout(() => (this.tooltip.style.display = 'none'), 2000)
  }

  /** The kill feed weapon icon for a kill or death; deaths are red. Headshots show only in the tooltip. */
  private markerIcons(marker: TimelineMarker): { image: CanvasImageSource; width: number; height: number }[] {
    const names = [killIconName(marker.weapon ?? '')]
    return names.flatMap((name) => {
      const icon = this.icons.get(name)
      if (!icon) return []
      return [{ image: marker.kind === 'death' ? tinted(icon, DEATH_TINT) : icon.image, width: icon.width, height: icon.height }]
    })
  }

  /**
   * Replaces what the track shows, for a match that is still going: more
   * rounds and markers, and a longer span. The marked section and the zoom
   * stay; a track that showed the whole match keeps showing all of it.
   */
  setData(data: TimelineData): void {
    const whole = this.span() >= this.total() - 0.01
    this.data = data
    if (whole) this.view = { start: 0, end: this.total() }
    this.draw()
  }

  /**
   * Seconds of the match that exist but are not loaded yet, drawn as a hatched
   * stretch after the loaded part: what is still downloading, and what a
   * delayed live match has not released. Zero for a finished recording.
   */
  setPending(seconds: number): void {
    const pending = Math.max(0, Number.isFinite(seconds) ? seconds : 0)
    if (Math.abs(pending - this.pending) < 0.5) return
    const whole = this.span() >= this.total() - 0.01
    this.pending = pending
    if (whole) this.view = { start: 0, end: this.total() }
    else this.setView(this.view.start, this.view.end)
    this.draw()
  }

  /** The loaded match plus what is not loaded yet. */
  private total(): number {
    return this.data.length + this.pending
  }

  /** Removes the marked section. */
  clearSection(): void {
    if (!this.section) return
    this.section = null
    this.draw()
    this.onSection(null)
  }

  /** Moves the playhead to a demo time; null hides it. */
  setPosition(demoTime: number | null): void {
    if (demoTime === this.position) return
    this.position = demoTime
    // While zoomed in, page the window along so the playhead stays in view.
    if (demoTime !== null && !this.drag && (demoTime < this.view.start || demoTime > this.view.end)) {
      const span = this.span()
      const start = demoTime > this.view.end ? demoTime - span * 0.1 : demoTime - span * 0.9
      return this.setView(start, start + span)
    }
    this.draw()
  }

  private x(time: number): number {
    return ((time - this.view.start) / this.span()) * this.width
  }

  private timeAt(x: number): number {
    return this.view.start + (Math.min(Math.max(x, 0), this.width) / this.width) * this.span()
  }

  /** Seconds of match the track shows; less than the match once zoomed in. */
  private span(): number {
    return this.view.end - this.view.start
  }

  /** Sets the visible window, kept inside the match and at least MIN_VIEW long. */
  private setView(start: number, end: number): void {
    const length = this.total()
    const span = Math.min(length, Math.max(MIN_VIEW, end - start))
    const clamped = Math.min(Math.max(start, 0), length - span)
    this.view = { start: clamped, end: clamped + span }
    this.draw()
  }

  private canvasX(event: PointerEvent): number {
    return event.clientX - this.canvas.getBoundingClientRect().left
  }

  /** Two fingers on the track: what they held when the second one landed. */
  private startPinch(): void {
    const [a, b] = [...this.fingers.values()]
    // The first finger had begun a press or a section; two fingers zoom instead.
    if (this.drag?.moved) this.clearSection()
    this.drag = null
    this.tooltip.style.display = 'none'
    this.pinch = { distance: Math.max(Math.abs(a - b), 1), span: this.span(), anchor: this.timeAt((a + b) / 2) }
  }

  /**
   * Spreading the fingers zooms in and pinching zooms out, as Ctrl+wheel does;
   * the moment between them stays between them, so moving both also pans.
   */
  private movePinch(): void {
    if (!this.pinch || this.fingers.size < 2) return
    const [a, b] = [...this.fingers.values()]
    const span = Math.min(this.total(), Math.max(MIN_VIEW, (this.pinch.span * this.pinch.distance) / Math.max(Math.abs(a - b), 1)))
    const fraction = Math.min(Math.max((a + b) / 2 / Math.max(this.width, 1), 0), 1)
    this.setView(this.pinch.anchor - fraction * span, this.pinch.anchor - fraction * span + span)
  }

  /** A pinch ends with its first lifted finger; the other one then selects nothing. */
  private liftFinger(pointerId: number): void {
    if (!this.fingers.delete(pointerId)) return
    if (this.fingers.size < 2) this.pinch = null
  }

  /** Ctrl+wheel zooms around the pointer; a plain wheel pans once zoomed in. */
  private wheel(event: WheelEvent): void {
    const zoomed = this.span() < this.total() - 0.01
    if (!event.ctrlKey && !zoomed) return
    event.preventDefault()
    // Pixels, lines or pages: bring every wheel to roughly pixels.
    const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? this.width : 1
    if (event.ctrlKey) {
      const anchor = this.timeAt(event.offsetX)
      const fraction = event.offsetX / Math.max(this.width, 1)
      const span = this.span() * Math.exp(event.deltaY * scale * ZOOM_SPEED)
      const clamped = Math.min(this.total(), Math.max(MIN_VIEW, span))
      this.setView(anchor - fraction * clamped, anchor - fraction * clamped + clamped)
    } else {
      const delta = (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY) * scale
      const shift = (delta / Math.max(this.width, 1)) * this.span()
      this.setView(this.view.start + shift, this.view.end + shift)
    }
    this.hover(event.offsetX, event.offsetY)
  }

  private setHoveredRound(index: number): void {
    if (index === this.hoveredRound) return
    this.hoveredRound = index
    if (this.animating) return
    this.animating = true
    let last = performance.now()
    const step = (now: number) => {
      const factor = 1 - Math.exp(-Math.max(0, now - last) / 1000 / HOVER_EASE)
      last = now
      let moving = false
      this.data.rounds.forEach((_, round) => {
        const target = round === this.hoveredRound ? 1 : 0
        const current = this.growth[round] ?? 0
        let next = current + (target - current) * factor
        if (Math.abs(target - next) < 0.01) next = target
        else moving = true
        this.growth[round] = next
      })
      this.draw()
      if (moving) requestAnimationFrame(step)
      else this.animating = false
    }
    requestAnimationFrame(step)
  }

  private hover(x: number, y: number): void {
    const time = this.timeAt(x)
    this.setHoveredRound(this.data.rounds.findIndex((round) => time >= round.start && time <= round.end))
    let text = ''
    if (this.drag?.moved && this.section) {
      const seconds = this.section.end - this.section.start
      text = this.text.sectionTooltip(`${seconds.toFixed(1)} s`, seconds >= MAX_SECTION - 0.05)
      this.tooltip.textContent = text
      this.tooltip.style.left = `${Math.min(Math.max(x, 60), this.width - 60)}px`
      this.tooltip.style.display = 'block'
      return
    }
    if (y < BAR_TOP) {
      // The marker drawn under the pointer, or the nearest within a few pixels.
      let best = 4
      for (const box of this.markerBoxes) {
        const distance = x < box.left ? box.left - x : x > box.right ? x - box.right : 0
        if (distance < best || (distance === 0 && best === 0 && !text)) {
          best = distance
          text = box.marker.text
        }
      }
    }
    if (!text) {
      const round = this.data.rounds.find((candidate) => time >= candidate.start && time <= candidate.end)
      const slack = (HIGHLIGHT_SLACK / Math.max(this.width, 1)) * this.span()
      const clip = this.data.highlights.find(
        (candidate) => time >= candidate.start - slack && time <= candidate.end + slack
      )
      if (round) {
        const winner = round.winner === 'ct' ? this.text.ctWin : round.winner === 'terrorist' ? this.text.tWin : this.text.noWinner
        text = this.text.roundTooltip(round.label, winner)
      }
      if (clip) text = `${text ? `${text} · ` : ''}${this.text.highlightTooltip(clip.index, clip.title)}`
      if (text) text += ` · ${clip ? this.text.clickClip : this.text.clickRound}`
    }
    if (!text) {
      this.tooltip.style.display = 'none'
      return
    }
    this.tooltip.textContent = text
    this.tooltip.style.left = `${Math.min(Math.max(x, 60), this.width - 60)}px`
    this.tooltip.style.display = 'block'
  }

  private draw(): void {
    const ratio = window.devicePixelRatio || 1
    this.width = this.canvas.clientWidth
    if (!this.width) return
    this.canvas.width = Math.round(this.width * ratio)
    this.canvas.height = Math.round(HEIGHT * ratio)
    const context = this.canvas.getContext('2d')!
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.clearRect(0, 0, this.width, HEIGHT)
    // An opaque background, so the additive HUD sprites have something to add to.
    context.fillStyle = TRACK_BACKGROUND
    context.fillRect(0, 0, this.width, HEIGHT)

    // Track background, then a segment per round.
    context.fillStyle = '#23262b'
    context.fillRect(0, BAR_TOP, this.width, BAR_HEIGHT)
    this.data.rounds.forEach((round, index) => {
      const left = this.x(round.start)
      const right = this.x(round.end)
      const grow = (this.growth[index] ?? 0) * HOVER_GROW
      context.fillStyle = round.winner ? WINNER_COLOR[round.winner] : UNDECIDED_COLOR
      context.fillRect(left, BAR_TOP - grow, Math.max(1, right - left - ROUND_GAP), BAR_HEIGHT + grow * 2)
    })

    // Not loaded yet: a darker, hatched stretch after the last loaded moment.
    if (this.pending > 0) {
      const left = Math.max(0, this.x(this.data.length))
      const right = Math.min(this.width, this.x(this.total()))
      if (right > left) {
        context.save()
        context.beginPath()
        context.rect(left, BAR_TOP, right - left, BAR_HEIGHT)
        context.clip()
        context.fillStyle = '#15171a'
        context.fillRect(left, BAR_TOP, right - left, BAR_HEIGHT)
        context.strokeStyle = 'rgba(255, 255, 255, 0.16)'
        context.lineWidth = 1
        context.beginPath()
        for (let x = left - BAR_HEIGHT; x < right; x += 6) {
          context.moveTo(x, BAR_TOP + BAR_HEIGHT)
          context.lineTo(x + BAR_HEIGHT, BAR_TOP)
        }
        context.stroke()
        context.restore()
      }
    }

    // Highlight clips: a white outline on the bar and a label below.
    context.strokeStyle = '#fff'
    context.lineWidth = 2
    context.font = '600 10px system-ui, sans-serif'
    context.textAlign = 'center'
    context.textBaseline = 'top'
    for (const clip of this.data.highlights) {
      const left = this.x(clip.start)
      const width = Math.max(3, this.x(clip.end) - left)
      context.strokeRect(left, BAR_TOP - 1, width, BAR_HEIGHT + 2)
      context.fillStyle = '#fff'
      context.fillText(String(clip.index), left + width / 2, BAR_TOP + BAR_HEIGHT + 3)
    }

    // Markers. Kills and deaths show the kill feed's weapon icon, small; where icons would overlap they fall back to a tick, and
    // zooming in spreads them out. Bomb events are diamonds.
    this.markerBoxes = []
    let lastRight = -Infinity
    for (const marker of this.data.markers) {
      const x = Math.round(this.x(marker.time)) + 0.5
      if (x < -40 || x > this.width + 40) continue
      context.strokeStyle = MARKER_COLOR[marker.kind]
      if (marker.kind === 'kill' || marker.kind === 'death') {
        const parts = this.markerIcons(marker)
        const widths = parts.map((icon) => (icon.width * ICON_HEIGHT) / icon.height)
        const total = widths.reduce((sum, width) => sum + width, 0) + Math.max(0, parts.length - 1)
        const left = x - total / 2
        if (parts.length && left >= lastRight + 2) {
          let at = left
          const top = BAR_TOP - HOVER_GROW - 1 - ICON_HEIGHT
          // HUD sprites are black where empty; add them, as the game does.
          context.globalCompositeOperation = 'lighter'
          parts.forEach((icon, index) => {
            context.drawImage(icon.image, at, top, widths[index], ICON_HEIGHT)
            at += widths[index] + 1
          })
          context.globalCompositeOperation = 'source-over'
          lastRight = left + total
          this.markerBoxes.push({ left, right: left + total, marker })
          continue
        }
        context.lineWidth = 2
        context.beginPath()
        context.moveTo(x, BAR_TOP - 2)
        context.lineTo(x, BAR_TOP - MARKER_ROW + 2)
        context.stroke()
        this.markerBoxes.push({ left: x - 3, right: x + 3, marker })
        continue
      }
      if (marker.kind === 'report') {
        // A filled flag on a pole that reaches down across the track.
        context.fillStyle = MARKER_COLOR.report
        context.lineWidth = 2
        context.beginPath()
        context.moveTo(x, 1)
        context.lineTo(x, BAR_TOP + BAR_HEIGHT)
        context.stroke()
        context.beginPath()
        context.moveTo(x, 1)
        context.lineTo(x + 9, 5)
        context.lineTo(x, 9)
        context.closePath()
        context.fill()
        this.markerBoxes.push({ left: x - 3, right: x + 10, marker })
        continue
      }
      context.lineWidth = 1.5
      context.beginPath()
      const y = BAR_TOP - 8
      context.moveTo(x, y - 4)
      context.lineTo(x + 4, y)
      context.lineTo(x, y + 4)
      context.lineTo(x - 4, y)
      context.closePath()
      context.stroke()
      this.markerBoxes.push({ left: x - 5, right: x + 5, marker })
    }

    // Marked section: a bright band over the track with edge handles.
    if (this.section) {
      const left = this.x(this.section.start)
      const right = this.x(this.section.end)
      context.fillStyle = 'rgba(255, 255, 255, 0.22)'
      context.fillRect(left, 0, Math.max(2, right - left), BAR_TOP + BAR_HEIGHT + 2)
      context.fillStyle = '#ffe14d'
      context.fillRect(left - 1, 0, 2, BAR_TOP + BAR_HEIGHT + 2)
      context.fillRect(right - 1, 0, 2, BAR_TOP + BAR_HEIGHT + 2)
    }

    // Overview line while zoomed in: the whole match, with the visible window lit.
    if (this.span() < this.total() - 0.01) {
      const y = HEIGHT - 3
      context.fillStyle = 'rgba(255, 255, 255, 0.15)'
      context.fillRect(0, y, this.width, 2)
      context.fillStyle = 'rgba(255, 255, 255, 0.7)'
      const left = (this.view.start / this.total()) * this.width
      context.fillRect(left, y, Math.max(3, (this.span() / this.total()) * this.width), 2)
    }

    // Playhead.
    if (this.position !== null) {
      const x = Math.round(this.x(this.position)) + 0.5
      context.strokeStyle = '#fff'
      context.lineWidth = 2
      context.beginPath()
      context.moveTo(x, 0)
      context.lineTo(x, BAR_TOP + BAR_HEIGHT + 2)
      context.stroke()
    }
  }
}
