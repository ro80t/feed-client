# feed-client

A client that fetches and parses JSON Feed, Atom, and RSS (2.0, 0.9x, 1.0), normalizing them into a common shape.

## Installation

```bash
bun add feed-client
npm install feed-client
pnpm add feed-client
yarn add feed-client
deno add npm:feed-client
```

Works anywhere `fetch` is available (Node.js 18+, Bun, Deno, browsers).

## Usage

### Fetch from a URL

The format is detected automatically.

```ts
import { fetchFeed } from "feed-client";

const feed = await fetchFeed("https://example.com/feed.xml");

console.log(feed.format); // "json" | "atom" | "rss"
for (const item of feed.items) {
  console.log(item.title, item.link, item.published?.toISOString());
}
```

The second argument is passed straight to `fetch` as `RequestInit` (timeouts, headers, etc.).

```ts
await fetchFeed(url, {
  signal: AbortSignal.timeout(5_000),
  headers: { "User-Agent": "my-reader/1.0" },
});
```

### Parse a string

```ts
import { parseFeed } from "feed-client";

const feed = parseFeed(xmlOrJsonString); // auto-detected
```

If you already know the format, use a specific parser.

```ts
import { parseAtom, parseJsonFeed, parseRdf, parseRss } from "feed-client";

parseJsonFeed(jsonString); // JSON Feed 1.0 / 1.1 (an already-parsed object also works)
parseAtom(xmlString); // Atom 1.0
parseRss(xmlString); // RSS 2.0 / 0.9x
parseRdf(xmlString); // RSS 1.0 (RDF)
```

## Return value

```ts
interface Feed {
  format: "json" | "atom" | "rss";
  title?: string;
  link?: string;
  description?: string;
  items: FeedItem[];
}

interface FeedItem {
  id?: string;
  title?: string;
  link?: string;
  content?: string; // may be HTML
  published?: Date;
}
```

Fields are mapped from each format as follows (`→` means "falls back to").

| FeedItem    | JSON Feed                                   | Atom                    | RSS 2.0                           | RSS 1.0                           |
| ----------- | ------------------------------------------- | ----------------------- | --------------------------------- | --------------------------------- |
| `id`        | `id`                                        | `id`                    | `guid` → `link`                   | `rdf:about` → `link`              |
| `link`      | `url`                                       | `link[rel=alternate]`   | `link`                            | `link`                            |
| `content`   | `content_html` → `content_text` → `summary` | `content` → `summary`   | `content:encoded` → `description` | `content:encoded` → `description` |
| `published` | `date_published`                            | `published` → `updated` | `pubDate` → `dc:date`             | `dc:date`                         |

Atom elements with `type="xhtml"` are returned as a markup string with the wrapping `<div>` removed.

> [!WARNING]
> `content` is the feed's HTML as-is. Sanitize it before rendering.

## Errors

Every error extends `OriginalError`.

| Class                | Thrown when                                          | Properties                                          |
| -------------------- | ---------------------------------------------------- | --------------------------------------------------- |
| `UnknownFormatError` | The input doesn't match any supported format         | —                                                   |
| `FetchError`         | Network failure or a non-2xx response                | `url`, `status` (`undefined` on network failure)    |
| `ParseError`         | Invalid JSON / XML, or the document fails the schema | `format`, `cause` (the original error or zod error) |

```ts
import { FetchError, OriginalError, ParseError, fetchFeed } from "feed-client";

try {
  await fetchFeed(url);
} catch (e) {
  if (e instanceof FetchError) console.error(e.status);
  else if (e instanceof ParseError) console.error(e.format, e.cause);
  else if (e instanceof OriginalError) console.error(e.message);
  else throw e;
}
```

## Development

```bash
bun install
bun run test       # vitest
bun run lint       # oxlint
bun run fmt        # oxfmt
bun run typecheck  # tsc
bun run build      # tsdown → dist/
```
