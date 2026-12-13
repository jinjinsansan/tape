// Top に出す YouTube チャンネルの最新動画。
// 鍵のいらない公開フィード（feeds/videos.xml）だけを使う。費用はかからない。
// 取得に失敗したときは videos を空で返し、画面はチャンネルへのリンクだけを出す。

export type YouTubeVideo = {
  id: string;
  title: string;
  url: string;
  thumbnailUrl: string;
  publishedAt: string | null;
};

export type YouTubeChannelFeed = {
  key: string;
  name: string;
  description: string;
  channelUrl: string;
  videos: YouTubeVideo[];
};

type ChannelConfig = {
  key: string;
  handle: string;
  name: string;
  description: string;
};

export const YOUTUBE_CHANNELS: ChannelConfig[] = [
  {
    key: "namisapo",
    handle: "namisapo",
    name: "テープ式心理学チャンネル",
    description: "勉強会の録画や、テープ式心理学のお話"
  },
  {
    key: "michelle",
    handle: "shinrilogic",
    name: "ミシェルチャンネル",
    description: "ミシェルの解説動画"
  }
];

const CHANNEL_ID_REVALIDATE_SECONDS = 60 * 60 * 24 * 7; // チャンネルIDは変わらないので1週間
const FEED_REVALIDATE_SECONDS = 60 * 60; // 最新動画は1時間ごと
const CHANNEL_ID_PATTERN = "UC[A-Za-z0-9_-]{22}";

const decodeXml = (value: string) =>
  value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, code: string) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .trim();

export const extractChannelId = (html: string): string | null => {
  const patterns = [
    new RegExp(`<link rel="canonical" href="https://www\\.youtube\\.com/channel/(${CHANNEL_ID_PATTERN})"`),
    new RegExp(`"externalId":"(${CHANNEL_ID_PATTERN})"`),
    new RegExp(`<meta itemprop="(?:channelId|identifier)" content="(${CHANNEL_ID_PATTERN})"`),
    new RegExp(`"browseId":"(${CHANNEL_ID_PATTERN})"`)
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match) return match[1];
  }
  return null;
};

export const parseChannelFeed = (xml: string, limit: number): YouTubeVideo[] => {
  const videos: YouTubeVideo[] = [];
  const entries = xml.split("<entry>").slice(1);
  for (const entry of entries) {
    const id = entry.match(/<yt:videoId>([A-Za-z0-9_-]{6,20})<\/yt:videoId>/)?.[1];
    const title = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1];
    if (!id || !title) continue;
    videos.push({
      id,
      title: decodeXml(title),
      url: `https://www.youtube.com/watch?v=${id}`,
      thumbnailUrl: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`,
      publishedAt: entry.match(/<published>([^<]+)<\/published>/)?.[1] ?? null
    });
    if (videos.length >= limit) break;
  }
  return videos;
};

const resolveChannelId = async (handle: string): Promise<string | null> => {
  const response = await fetch(`https://www.youtube.com/@${handle}`, {
    signal: AbortSignal.timeout(4000),
    next: { revalidate: CHANNEL_ID_REVALIDATE_SECONDS },
    headers: {
      "Accept-Language": "ja,en;q=0.8",
      // 同意確認の画面に飛ばされないようにする
      Cookie: "SOCS=CAI; CONSENT=YES+1"
    }
  });
  if (!response.ok) return null;
  return extractChannelId(await response.text());
};

const fetchChannelVideos = async (channel: ChannelConfig, limit: number): Promise<YouTubeVideo[]> => {
  try {
    const channelId = await resolveChannelId(channel.handle);
    if (!channelId) {
      console.warn("YouTube channel id not found", { handle: channel.handle });
      return [];
    }
    const response = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`, {
      signal: AbortSignal.timeout(4000),
      next: { revalidate: FEED_REVALIDATE_SECONDS }
    });
    if (!response.ok) return [];
    return parseChannelFeed(await response.text(), limit);
  } catch (error) {
    console.warn("Failed to load YouTube channel feed", { handle: channel.handle, error });
    return [];
  }
};

export async function fetchYouTubeChannelFeeds(limit = 4): Promise<YouTubeChannelFeed[]> {
  return Promise.all(
    YOUTUBE_CHANNELS.map(async (channel) => ({
      key: channel.key,
      name: channel.name,
      description: channel.description,
      channelUrl: `https://www.youtube.com/@${channel.handle}`,
      videos: await fetchChannelVideos(channel, limit)
    }))
  );
}
