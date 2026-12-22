/**
 * The demo reader turns each byte into one character. GoldSrc userinfo is
 * UTF-8, so names with non-ASCII characters need decoding again. A string
 * that is not valid UTF-8 is kept as read.
 */
export declare const decodeUtf8Bytes: (value: string) => string;
