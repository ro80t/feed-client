import { expect, test } from "vitest";

import { parseAtom } from "./atom";
import { expected, atom } from "./test-helper";

test("atom", () => {
  expect(parseAtom(atom)).toMatchObject(expected("atom", "A", "https://a.example"));
});

test("atom xhtml content", () => {
  const feed = parseAtom(`<feed xmlns="http://www.w3.org/2005/Atom">
    <title type="xhtml"><div xmlns="http://www.w3.org/1999/xhtml">X <b>T</b></div></title>
    <entry>
      <title>plain &amp; text</title>
      <content type="xhtml"><div xmlns="http://www.w3.org/1999/xhtml"><p>x &amp; <a href="/y">y</a></p></div></content>
    </entry>
    <entry><summary type="html">&lt;i&gt;s&lt;/i&gt;</summary></entry>
  </feed>`);
  expect(feed.title).toBe("X <b>T</b>");
  expect(feed.items[0]).toMatchObject({
    title: "plain & text",
    content: '<p>x &amp; <a href="/y">y</a></p>',
  });
  expect(feed.items[1]?.content).toBe("<i>s</i>");
});
