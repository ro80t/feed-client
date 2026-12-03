import type { FeedFormat } from "./feed";

/** Base class for every error this library throws. */
export class OriginalError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = new.target.name;
  }
}

export class UnknownFormatError extends OriginalError {
  constructor() {
    super("Unknown feed format");
  }
}

/** Network failure (`status` undefined) or non-2xx response. */
export class FetchError extends OriginalError {
  constructor(
    readonly url: string,
    readonly status?: number,
    options?: ErrorOptions,
  ) {
    super(`Failed to fetch ${url}${status ? `: ${status}` : ""}`, options);
  }
}

/** Invalid JSON/XML or a document that doesn't match the format's schema; see `cause`. */
export class ParseError extends OriginalError {
  constructor(
    readonly format: FeedFormat,
    options?: ErrorOptions,
  ) {
    super(`Failed to parse ${format} feed`, options);
  }
}

export const parseAs = <T>(format: FeedFormat, fn: () => T): T => {
  try {
    return fn();
  } catch (cause) {
    throw new ParseError(format, { cause });
  }
};
