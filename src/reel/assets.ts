import { StudioModel, type StudioTexture } from '../Parsers/StudioModel.ts'

/**
 * Fetches game files by their path inside the game, such as
 * `models/player/gign/gign.mdl`. Returns null when the file does not exist.
 */
export type GameFileSource = (path: string) => Promise<ArrayBuffer | null>

/**
 * Looks a path up under each root in order, the way the engine searches
 * `cstrike` before `valve`. Roots are URLs ending without a slash.
 */
export const httpGameFiles =
  (roots: string[]): GameFileSource =>
  async (path) => {
    for (const root of roots) {
      const response = await fetch(`${root}/${path}`).catch(() => null)
      // Dev servers and SPAs answer unknown paths with their HTML page.
      if (response?.ok && !response.headers.get('content-type')?.includes('text/html')) {
        return response.arrayBuffer()
      }
    }
    return null
  }

export type LoadedStudioModel = {
  buffer: ArrayBuffer
  /** Textures from the model, or from its companion `T.mdl` when it has none. */
  textures: StudioTexture[]
  /** The companion texture file, which also holds the skin table. */
  textureFile?: ArrayBuffer
}

/** Caches game files and parsed models for one reel. */
export class ReelAssets {
  private readonly source: GameFileSource
  private readonly files = new Map<string, Promise<ArrayBuffer | null>>()
  private readonly models = new Map<string, Promise<LoadedStudioModel | null>>()

  constructor(source: GameFileSource) {
    this.source = source
  }

  /** Forgets files under `folder` that could not be read, so the next request asks for them again. */
  async retryMissing(folder: string): Promise<void> {
    for (const [key, pending] of [...this.files]) {
      if (key.startsWith(folder) && !(await pending.catch(() => null))) this.files.delete(key)
    }
  }

  file(path: string): Promise<ArrayBuffer | null> {
    const key = path.replace(/\\/g, '/').toLowerCase()
    let pending = this.files.get(key)
    if (!pending) {
      pending = this.source(key)
      this.files.set(key, pending)
    }
    return pending
  }

  model(path: string): Promise<LoadedStudioModel | null> {
    const key = path.replace(/\\/g, '/').toLowerCase()
    let pending = this.models.get(key)
    if (!pending) {
      pending = (async () => {
        const buffer = await this.file(key)
        if (!buffer) return null
        try {
          const parsed = StudioModel.parse(key, buffer)
          if (parsed.textures.length) return { buffer, textures: parsed.textures }
          // Large GoldSrc models keep their textures in a separate `nameT.mdl`.
          const textureFile = (await this.file(key.replace(/\.mdl$/, 't.mdl'))) ?? undefined
          const textures = textureFile ? StudioModel.parse(key, buffer, textureFile).textures : []
          return { buffer, textures, textureFile }
        } catch (error) {
          // One unreadable model must not stop the replay: it is left out.
          console.warn('[reel] unreadable model', key, error)
          return null
        }
      })()
      this.models.set(key, pending)
    }
    return pending
  }

  /** A fresh posable instance; each drawn entity needs its own. */
  async instance(path: string): Promise<{ model: StudioModel; textures: StudioTexture[] } | null> {
    const loaded = await this.model(path)
    if (!loaded) return null
    return { model: StudioModel.parse(path, loaded.buffer, loaded.textureFile), textures: loaded.textures }
  }
}

export const playerModelPath = (model: string): string =>
  `models/player/${model}/${model}.mdl`

/**
 * The model name for a body model path: `models/player/gign/gign.mdl` →
 * `gign`, and a 1.6 Competitive character such as
 * `models/16competitive/player_ct/<hash>/p.mdl` → `player_ct`.
 */
export const playerModelName = (path: string): string =>
  path.match(/^models\/player\/([^/]+)\//)?.[1] ??
  path.match(/\/(player_(?:ct|t))\//)?.[1] ??
  ''

/** A skin's third-person weapon model: `models/<set>/<weapon>/<hash>/p.mdl`. */
export const SKIN_WEAPON_MODEL = /^(models\/.+)\/([a-z0-9]+)\/[a-f0-9]{8,}\/p\.mdl$/

/**
 * Candidate first-person models for a third-person weapon model, best first:
 * an explicit mapping (skins and custom weapons, whose `v_` file lives in
 * another content-addressed folder), the stock rule `models/p_ak47.mdl` →
 * `models/v_ak47.mdl`, and a `v_` file in the same folder (`…/p.mdl` →
 * `…/v.mdl`, `…/p_x.mdl` → `…/v_x.mdl`).
 *
 * A skin kept as `models/<set>/<weapon>/<hash>/p.mdl` has its `v.mdl` under
 * another hash, which the path cannot tell. Without a mapping it takes the
 * only `v.mdl` the demo precached for that weapon, and then the stock
 * `models/v_<weapon>.mdl`, so the player at least holds the right gun.
 */
export const viewModelCandidates = (
  weaponModel: string,
  explicit: ReadonlyMap<string, string> = new Map(),
  precached: readonly string[] = []
): string[] => {
  const path = weaponModel.replace(/\\/g, '/').toLowerCase()
  const candidates: string[] = []
  const mapped = explicit.get(path)
  if (mapped) candidates.push(mapped.toLowerCase())
  const sibling = path.replace(/\/p(_[^/]*)?\.mdl$/, '/v$1.mdl')
  if (sibling !== path) candidates.push(sibling)
  const skin = path.match(SKIN_WEAPON_MODEL)
  if (skin) {
    const folder = `${skin[1]}/${skin[2]}/`
    const views = precached
      .map((model) => model.replace(/\\/g, '/').toLowerCase())
      .filter((model) => model.startsWith(folder) && /^[a-f0-9]{8,}\/v\.mdl$/.test(model.slice(folder.length)))
    if (new Set(views).size === 1) candidates.push(views[0])
    candidates.push(`models/v_${skin[2]}.mdl`)
  }
  return [...new Set(candidates)]
}

/** Normalises a `p_` → `v_` mapping such as one from a match sidecar file. */
export const viewModelMap = (entries: Record<string, string> = {}): Map<string, string> =>
  new Map(
    Object.entries(entries).map(([weapon, view]) => [
      weapon.replace(/\\/g, '/').toLowerCase(),
      view.replace(/\\/g, '/').toLowerCase()
    ])
  )

/**
 * Tries each source in order and returns the first file found: the player's
 * own game folder first, then the service's server for what it lacks.
 */
export const chainGameFiles =
  (...sources: GameFileSource[]): GameFileSource =>
  async (path) => {
    for (const source of sources) {
      const file = await source(path).catch(() => null)
      if (file) return file
    }
    return null
  }
