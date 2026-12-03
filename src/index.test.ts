import { afterEach, expect, test, vi } from "vitest";

import {
  FetchError,
  OriginalError,
  ParseError,
  UnknownFormatError,
  fetchFeed,
  parseFeed,
} from "./index";
import { atom, json, rdf, rss } from "./test-helper";

test("parseFeed detects format", () => {
  expect(parseFeed(json).format).toBe("json");
  expect(parseFeed(atom).format).toBe("atom");
  expect(parseFeed(rss).format).toBe("rss");
  expect(parseFeed(rdf).title).toBe("D");
});

test("unknown format throws", () => {
  expect(() => parseFeed("<html></html>")).toThrow(UnknownFormatError);
});

afterEach(() => vi.unstubAllGlobals());

test("fetchFeed", async () => {
  vi.stubGlobal("fetch", async () => new Response(rss));
  expect((await fetchFeed("https://r.example/feed")).format).toBe("rss");
  vi.stubGlobal("fetch", async () => new Response("", { status: 404 }));
  await expect(fetchFeed("https://r.example/feed")).rejects.toMatchObject({
    name: "FetchError",
    status: 404,
  });
  vi.stubGlobal("fetch", async () => {
    throw new TypeError("network down");
  });
  await expect(fetchFeed("https://r.example/feed")).rejects.toBeInstanceOf(FetchError);
});

test("ParseError wraps invalid input and is an OriginalError", () => {
  for (const bad of ["{", '{"version":"x"}', "<feed><link/></feed>"]) {
    let err: unknown;
    try {
      parseFeed(bad);
    } catch (e) {
      err = e;
    }
    expect(err).toBeInstanceOf(ParseError);
    expect(err).toBeInstanceOf(OriginalError);
    expect((err as ParseError).cause).toBeDefined();
  }
});
