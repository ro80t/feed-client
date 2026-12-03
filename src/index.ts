import { parseAtom } from "./atom";
import { FetchError, UnknownFormatError } from "./error";
import type { Feed } from "./feed";
import { parseJsonFeed } from "./json";
import { parseRdf, parseRss } from "./rss";

export { FetchError, OriginalError, ParseError, UnknownFormatError } from "./error";
export type { Feed, FeedFormat, FeedItem } from "./feed";
export { parseAtom, parseJsonFeed, parseRdf, parseRss };

/** Detects the format and parses. */
export function parseFeed(input: string): Feed {
  const s = input.trimStart();
  if (s.startsWith("{")) return parseJsonFeed(s);
  if (/<feed[\s>]/.test(s)) return parseAtom(s);
  if (/<rss[\s>]/.test(s)) return parseRss(s);
  if (/<rdf:RDF[\s>]/.test(s)) return parseRdf(s);
  throw new UnknownFormatError();
}

export async function fetchFeed(url: string | URL, init?: RequestInit): Promise<Feed> {
  const res = await fetch(url, init).catch((cause: unknown) => {
    throw new FetchError(String(url), undefined, { cause });
  });
  if (!res.ok) throw new FetchError(String(url), res.status);
  return parseFeed(await res.text());
}
