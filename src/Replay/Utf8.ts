const utf8 = new TextDecoder('utf-8', { fatal: true })

/**
 * The demo reader turns each byte into one character. GoldSrc userinfo is
 * UTF-8, so names with non-ASCII characters need decoding again. A string
 * that is not valid UTF-8 is kept as read.
 */
export const decodeUtf8Bytes = (value: string): string => {
  if (!/[\u0080-\u00ff]/.test(value)) return value
  const bytes = Uint8Array.from(value, (character) => character.charCodeAt(0) & 0xff)
  try {
    return utf8.decode(bytes)
  } catch {
    return value
  }
}
