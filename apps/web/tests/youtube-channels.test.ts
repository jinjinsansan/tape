import { describe, expect, it } from "vitest";
import { extractChannelId, parseChannelFeed } from "@/lib/youtube-channels";

const FEED = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns:yt="http://www.youtube.com/xml/schemas/2015" xmlns="http://www.w3.org/2005/Atom">
 <title>ch</title>
 <entry>
  <id>yt:video:STTK-iKBVIs</id>
  <yt:videoId>STTK-iKBVIs</yt:videoId>
  <title>第1回 &amp; はじめに &#12354;</title>
  <published>2026-12-01T03:00:00+00:00</published>
 </entry>
 <entry>
  <yt:videoId>YKxMYadqi3U</yt:videoId>
  <title>第2回</title>
  <published>2026-12-02T03:00:00+00:00</published>
 </entry>
 <entry>
  <yt:videoId>zT6mPbpPuWY</yt:videoId>
  <title>第3回</title>
 </entry>
</feed>`;

describe("youtube channel feed", () => {
  it("reads videos from the public feed and respects the limit", () => {
    const videos = parseChannelFeed(FEED, 2);
    expect(videos).toHaveLength(2);
    expect(videos[0]).toMatchObject({
      id: "STTK-iKBVIs",
      title: "第1回 & はじめに あ",
      url: "https://www.youtube.com/watch?v=STTK-iKBVIs",
      thumbnailUrl: "https://i.ytimg.com/vi/STTK-iKBVIs/mqdefault.jpg"
    });
  });

  it("returns no videos for a broken feed", () => {
    expect(parseChannelFeed("<html>error</html>", 4)).toEqual([]);
  });

  it("finds the channel id in a channel page", () => {
    const id = "UCHWAYMRP3Ia7CgH6sg1USGg";
    expect(extractChannelId(`<link rel="canonical" href="https://www.youtube.com/channel/${id}">`)).toBe(id);
    expect(extractChannelId(`{"externalId":"${id}"}`)).toBe(id);
    expect(extractChannelId("<html>consent</html>")).toBeNull();
  });
});
