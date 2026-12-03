import { z } from "zod";

import { parseAs } from "./error";
import { type Feed, toDate } from "./feed";

const jsonFeedSchema = z.object({
  version: z.string().startsWith("https://jsonfeed.org/version/"),
  title: z.string().optional(),
  home_page_url: z.string().optional(),
  description: z.string().optional(),
  items: z.array(
    z.object({
      id: z.coerce.string(),
      url: z.string().optional(),
      title: z.string().optional(),
      content_html: z.string().optional(),
      content_text: z.string().optional(),
      summary: z.string().optional(),
      date_published: z.string().optional(),
    }),
  ),
});

export function parseJsonFeed(input: string | unknown): Feed {
  const f = parseAs("json", () =>
    jsonFeedSchema.parse(typeof input === "string" ? JSON.parse(input) : input),
  );
  return {
    format: "json",
    title: f.title,
    link: f.home_page_url,
    description: f.description,
    items: f.items.map((i) => ({
      id: i.id,
      title: i.title,
      link: i.url,
      content: i.content_html ?? i.content_text ?? i.summary,
      published: toDate(i.date_published),
    })),
  };
}
