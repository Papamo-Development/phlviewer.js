/**
 * The codec an exported video's sound can be made in, or null for none. AAC
 * plays everywhere, but Safari before 26 has no audio encoder at all, and
 * Chromium on Linux and Firefox have none for AAC. Those load the library's
 * own encoder; Opus, which fewer players read, is the last resort.
 */
export declare const exportAudioCodec: (sampleRate: number, bitrate: number) => Promise<"aac" | "opus" | null>;
