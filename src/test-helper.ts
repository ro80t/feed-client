import { expect } from "vitest";

export const expected = (format: string, title: string, link: string) => ({
  format,
  title,
  link,
  items: [
    expect.objectContaining({
      title: "a",
      link: `${link}/1`,
      content: "<p>x</p>",
      published: new Date("2026-01-01T00:00:00Z"),
    }),
  ],
});

export const json = JSON.stringify({
  version: "https://jsonfeed.org/version/1.1",
  title: "J",
  home_page_url: "https://j.example",
  items: [
    {
      id: 1,
      url: "https://j.example/1",
      title: "a",
      content_html: "<p>x</p>",
      date_published: "2026-01-01T00:00:00Z",
    },
  ],
});

export const atom = `<?xml version="1.0"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title type="text">A</title>
  <link rel="self" href="https://a.example/feed"/>
  <link href="https://a.example"/>
  <entry>
    <id>urn:1</id><title>a</title>
    <link rel="alternate" href="https://a.example/1"/>
    <content type="html">&lt;p&gt;x&lt;/p&gt;</content>
    <updated>2026-01-01T00:00:00Z</updated>
  </entry>
</feed>`;

export const rss = `<?xml version="1.0"?>
<rss version="2.0"><channel>
  <title>R</title><link>https://r.example</link><description>d</description>
  <item>
    <title>a</title><link>https://r.example/1</link>
    <description><![CDATA[<p>x</p>]]></description>
    <guid isPermaLink="false">123</guid>
    <pubDate>Thu, 01 Jan 2026 00:00:00 GMT</pubDate>
  </item>
</channel></rss>`;

export const rdf = `<?xml version="1.0"?>
<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/"
  xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel rdf:about="https://d.example/rss">
    <title>D</title><link>https://d.example</link><description>d</description>
    <items><rdf:Seq><rdf:li rdf:resource="https://d.example/1"/></rdf:Seq></items>
  </channel>
  <item rdf:about="https://d.example/1">
    <title>a</title><link>https://d.example/1</link>
    <content:encoded><![CDATA[<p>x</p>]]></content:encoded>
    <dc:date>2026-01-01T09:00:00+09:00</dc:date>
  </item>
</rdf:RDF>`;
