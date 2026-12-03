import { expect, test } from "vitest";

import { parseJsonFeed } from "./json";
import { expected, json } from "./test-helper";

test("json feed", () => {
  expect(parseJsonFeed(json)).toMatchObject(expected("json", "J", "https://j.example"));
  expect(parseJsonFeed(json).items[0]?.id).toBe("1");
});
