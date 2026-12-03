import { expect, test } from "vitest";

import { parseRdf, parseRss } from "./rss";
import { expected, rss, rdf } from "./test-helper";

test("rss", () => {
  expect(parseRss(rss)).toMatchObject(expected("rss", "R", "https://r.example"));
  expect(parseRss(rss).items[0]?.id).toBe("123");
});

test("rss without items", () => {
  expect(parseRss("<rss><channel><title>R</title></channel></rss>").items).toEqual([]);
});

test("rss 1.0 (rdf)", () => {
  expect(parseRdf(rdf)).toMatchObject(expected("rss", "D", "https://d.example"));
  expect(parseRdf(rdf).items[0]?.id).toBe("https://d.example/1");
});
