import { XMLParser } from "fast-xml-parser";
import { z } from "zod";

export const xmlOptions = {
  ignoreAttributes: false,
  parseTagValue: false,
  isArray: (_name: string, jpath: unknown) =>
    ["feed.link", "feed.entry", "feed.entry.link", "rss.channel.item", "rdf:RDF.item"].includes(
      String(jpath),
    ),
};
export const xml = new XMLParser(xmlOptions);

export type XmlNode = Record<string, any>;

// XML text nodes with attributes come back as { "#text": ..., "@_type": ... }.
const toText = (v: unknown): unknown =>
  v && typeof v === "object" ? (v as Record<string, unknown>)["#text"] : v;
export const text = z.preprocess(toText, z.string().optional());
