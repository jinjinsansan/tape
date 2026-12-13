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
  // 分かっているチャンネルID。ハンドルから調べられなかったときに使う。
  knownChannelId?: string;
  name: string;
  description: string;
};

export const YOUTUBE_CHANNELS: ChannelConfig[] = [
  {
    key: "namisapo",
    handle: "namisapo",
    // これまでフッターの YouTube ボタンが指していたチャンネル
    knownChannelId: "UCHWAYMRP3Ia7CgH6sg1USGg",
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

const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

const resolveChannelId = async (handle: string): Promise<string | null> => {
  try {
    // チャンネルのページは大きくてキャッシュに入らないことがあるので、キャッシュに頼らない。
    const response = await fetch(`https://www.youtube.com/@${handle}`, {
      signal: AbortSignal.timeout(6000),
      cache: "no-store",
      headers: {
        "User-Agent": BROWSER_USER_AGENT,
        "Accept-Language": "ja,en;q=0.8",
        // 同意確認の画面に飛ばされないようにする
        Cookie: "SOCS=CAI; CONSENT=YES+1"
      }
    });
    if (!response.ok) {
      console.warn("YouTube channel page not ok", { handle, status: response.status });
      return null;
    }
    return extractChannelId(await response.text());
  } catch (error) {
    console.warn("Failed to open YouTube channel page", { handle, error });
    return null;
  }
};

const fetchFeed = async (query: string, limit: number): Promise<YouTubeVideo[]> => {
  const response = await fetch(`https://www.youtube.com/feeds/videos.xml?${query}`, {
    signal: AbortSignal.timeout(6000),
    next: { revalidate: FEED_REVALIDATE_SECONDS },
    headers: { "User-Agent": BROWSER_USER_AGENT }
  });
  if (!response.ok) {
    console.warn("YouTube feed not ok", { query, status: response.status });
    return [];
  }
  return parseChannelFeed(await response.text(), limit);
};

// チャンネルごとの結果を、サーバーの中で1時間おぼえておく（毎回 YouTube に聞きに行かない）。
const memory = new Map<string, { at: number; videos: YouTubeVideo[] }>();

const fetchChannelVideos = async (channel: ChannelConfig, limit: number): Promise<YouTubeVideo[]> => {
  const cached = memory.get(channel.key);
  if (cached && Date.now() - cached.at < FEED_REVALIDATE_SECONDS * 1000 && cached.videos.length > 0) {
    return cached.videos.slice(0, limit);
  }
  try {
    let videos: YouTubeVideo[] = [];
    // 1) 分かっているIDがあれば、まずそれで取る（軽い）
    if (channel.knownChannelId) {
      videos = await fetchFeed(`channel_id=${channel.knownChannelId}`, limit);
    }
    // 2) なければ、ハンドルからIDを調べて取る
    if (videos.length === 0) {
      const channelId = await resolveChannelId(channel.handle);
      if (channelId) {
        videos = await fetchFeed(`channel_id=${channelId}`, limit);
      } else {
        console.warn("YouTube channel id not found", { handle: channel.handle });
      }
    }
    if (videos.length > 0) {
      memory.set(channel.key, { at: Date.now(), videos });
    }
    return videos;
  } catch (error) {
    console.warn("Failed to load YouTube channel feed", { handle: channel.handle, error });
    return cached?.videos.slice(0, limit) ?? [];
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
