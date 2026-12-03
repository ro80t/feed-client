import { XMLParser } from "fast-xml-parser";
import { z } from "zod";

import { parseAs } from "./error";
import { type Feed, toDate } from "./feed";
import { type XmlNode, text, xml, xmlOptions } from "./xml";

const atomLink = z.object({ "@_href": z.string(), "@_rel": z.string().optional() });
const atomSchema = z.object({
  feed: z.object({
    title: text,
    subtitle: text,
    link: z.array(atomLink).default([]),
    entry: z
      .array(
        z.object({
          id: text,
          title: text,
          link: z.array(atomLink).default([]),
          content: text,
          summary: text,
          published: text,
          updated: text,
        }),
      )
      .default([]),
  }),
});

// Keeps Atom text constructs as raw markup so type="xhtml" bodies survive.
const xmlRaw = new XMLParser({
  ...xmlOptions,
  stopNodes: [
    "feed.title",
    "feed.subtitle",
    "feed.entry.title",
    "feed.entry.summary",
    "feed.entry.content",
  ],
});

// Replaces type="xhtml" nodes with their inner markup, minus the required wrapping <div>.
const inlineXhtml = (node: XmlNode | undefined, raw: XmlNode | undefined, keys: string[]) => {
  for (const k of keys) {
    if (node?.[k]?.["@_type"] !== "xhtml") continue;
    const markup = String(raw?.[k]?.["#text"] ?? "");
    node[k] = markup.replace(/^\s*<div[^>]*>([\s\S]*)<\/div>\s*$/, "$1").trim();
  }
};

// Atom allows several <link>s; rel="alternate" (or no rel) is the human-facing one.
const altLink = (links: z.infer<typeof atomLink>[]) =>
  (links.find((l) => !l["@_rel"] || l["@_rel"] === "alternate") ?? links[0])?.["@_href"];

export function parseAtom(input: string): Feed {
  const { feed } = parseAs("atom", () => {
    const doc: XmlNode = xml.parse(input);
    if (input.includes("xhtml")) {
      const raw: XmlNode = xmlRaw.parse(input);
      inlineXhtml(doc.feed, raw.feed, ["title", "subtitle"]);
      doc.feed?.entry?.forEach((e: XmlNode, i: number) =>
        inlineXhtml(e, raw.feed?.entry?.[i], ["title", "summary", "content"]),
      );
    }
    return atomSchema.parse(doc);
  });
  return {
    format: "atom",
    title: feed.title,
    link: altLink(feed.link),
    description: feed.subtitle,
    items: feed.entry.map((e) => ({
      id: e.id,
      title: e.title,
      link: altLink(e.link),
      content: e.content ?? e.summary,
      published: toDate(e.published ?? e.updated),
    })),
  };
}
