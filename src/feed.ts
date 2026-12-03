export type FeedFormat = "json" | "atom" | "rss";

export interface FeedItem {
  id?: string;
  title?: string;
  link?: string;
  content?: string;
  published?: Date;
}

export interface Feed {
  format: FeedFormat;
  title?: string;
  link?: string;
  description?: string;
  items: FeedItem[];
}

export const toDate = (s?: string): Date | undefined => {
  const d = s ? new Date(s) : undefined;
  return d && !Number.isNaN(d.getTime()) ? d : undefined;
};
