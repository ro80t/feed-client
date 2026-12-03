import { z } from "zod";

import { parseAs } from "./error";
import { type Feed, toDate } from "./feed";
import { text, xml } from "./xml";

const rssSchema = z.object({
  rss: z.object({
    channel: z.object({
      title: text,
      link: text,
      description: text,
      item: z
        .array(
          z.object({
            title: text,
            link: text,
            description: text,
            "content:encoded": text,
            guid: text,
            pubDate: text,
            "dc:date": text,
          }),
        )
        .default([]),
    }),
  }),
});

// RSS 1.0 (RDF): items are siblings of <channel>, not children.
const rdfSchema = z.object({
  "rdf:RDF": z.object({
    channel: z.object({ title: text, link: text, description: text }),
    item: z
      .array(
        z.object({
          "@_rdf:about": z.string().optional(),
          title: text,
          link: text,
          description: text,
          "content:encoded": text,
          "dc:date": text,
        }),
      )
      .default([]),
  }),
});

export function parseRss(input: string): Feed {
  const { channel } = parseAs("rss", () => rssSchema.parse(xml.parse(input))).rss;
  return {
    format: "rss",
    title: channel.title,
    link: channel.link,
    description: channel.description,
    items: channel.item.map((i) => ({
      id: i.guid ?? i.link,
      title: i.title,
      link: i.link,
      content: i["content:encoded"] ?? i.description,
      published: toDate(i.pubDate ?? i["dc:date"]),
    })),
  };
}

export function parseRdf(input: string): Feed {
  const rdf = parseAs("rss", () => rdfSchema.parse(xml.parse(input)))["rdf:RDF"];
  return {
    format: "rss",
    title: rdf.channel.title,
    link: rdf.channel.link,
    description: rdf.channel.description,
    items: rdf.item.map((i) => ({
      id: i["@_rdf:about"] ?? i.link,
      title: i.title,
      link: i.link,
      content: i["content:encoded"] ?? i.description,
      published: toDate(i["dc:date"]),
    })),
  };
}
