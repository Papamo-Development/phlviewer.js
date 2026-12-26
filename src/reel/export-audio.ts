import { canEncodeAudio } from 'mediabunny'

/** The smallest valid WebAssembly module: just its header. */
const EMPTY_WASM = new Uint8Array([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0])

/** False where the page's Content Security Policy forbids WebAssembly. */
const wasmAllowed = (): boolean => {
  try {
    return new WebAssembly.Module(EMPTY_WASM) instanceof WebAssembly.Module
  } catch {
    return false
  }
}

let bundledAac: Promise<boolean> | null = null

/** Loads the AAC encoder shipped with the library; false when it cannot run here. */
const loadBundledAac = (): Promise<boolean> => {
  bundledAac ??= (async () => {
    if (!wasmAllowed() || typeof Worker === 'undefined') return false
    const { registerAacEncoder } = await import('@mediabunny/aac-encoder')
    registerAacEncoder()
    return true
  })().catch((error) => {
    console.warn('[reel] could not load the AAC encoder', error)
    // Not kept: a later export tries again.
    bundledAac = null
    return false
  })
  return bundledAac
}

/**
 * The codec an exported video's sound can be made in, or null for none. AAC
 * plays everywhere, but Safari before 26 has no audio encoder at all, and
 * Chromium on Linux and Firefox have none for AAC. Those load the library's
 * own encoder; Opus, which fewer players read, is the last resort.
 */
export const exportAudioCodec = async (sampleRate: number, bitrate: number): Promise<'aac' | 'opus' | null> => {
  const options = { numberOfChannels: 2, sampleRate, bitrate }
  if (await canEncodeAudio('aac', options)) return 'aac'
  if (await loadBundledAac()) return 'aac'
  return (await canEncodeAudio('opus', options)) ? 'opus' : null
}
