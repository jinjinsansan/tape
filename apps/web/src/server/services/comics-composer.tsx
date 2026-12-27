import { ImageResponse } from "next/og";

// 4コマ漫画の合成。sharp / @napi-rs/canvas は Cloudflare Workers で動かないので next/og で描く (2026-12-27)。
export type ComicPanel = {
  index: number;
  caption?: string;
  imageUrl: string;
};

const PANEL_SIZE = 512;
const PADDING = 16;
const TEXT_HEIGHT = 80;
const WIDTH = 2 * PANEL_SIZE + 3 * PADDING;
const HEIGHT = 2 * (PANEL_SIZE + TEXT_HEIGHT) + 3 * PADDING;

/** 使う文字だけの日本語フォントを Google Fonts から取る (無料)。取れない時は null。 */
async function loadJapaneseFont(text: string): Promise<ArrayBuffer | null> {
  try {
    const chars = Array.from(new Set(Array.from(text))).join("");
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400&text=${encodeURIComponent(chars)}`)
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!url) return null;
    const res = await fetch(url);
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

/** 長さに合わせて文字の大きさを決める (元の作りと同じ 18〜12px)。 */
function captionSize(text: string): number {
  for (const size of [18, 16, 14, 12]) {
    const lines = Math.ceil((text.length * size) / (PANEL_SIZE - 20));
    if (lines * size * 1.4 <= TEXT_HEIGHT - 10) return size;
  }
  return 12;
}

/** Composes 4 panels into a single 2x2 grid manga with captions. Returns a PNG Buffer. */
export async function compose4KomaManga(panels: ComicPanel[]): Promise<Buffer> {
  if (panels.length !== 4) {
    throw new Error(`Expected 4 panels, got ${panels.length}`);
  }
  const sorted = [...panels].sort((a, b) => a.index - b.index);
  const font = await loadJapaneseFont(sorted.map((p) => p.caption ?? "").join("") + "…");
  if (!font && sorted.some((p) => p.caption)) {
    throw new Error("日本語の文字データを取得できませんでした。もう一度お試しください。");
  }

  const image = new ImageResponse(
    (
      <div style={{ display: "flex", flexWrap: "wrap", width: WIDTH, height: HEIGHT, padding: PADDING / 2, backgroundColor: "#FFFFFF" }}>
        {sorted.map((panel) => {
          const caption = panel.caption ?? "";
          return (
            <div key={panel.index} style={{ display: "flex", flexDirection: "column", width: PANEL_SIZE, height: PANEL_SIZE + TEXT_HEIGHT, margin: PADDING / 2 }}>
              {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
              <img src={panel.imageUrl} width={PANEL_SIZE} height={PANEL_SIZE} style={{ objectFit: "cover" }} />
              <div style={{ display: "flex", height: TEXT_HEIGHT, alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 10px", overflow: "hidden", color: "#000000", fontSize: captionSize(caption), lineHeight: 1.4 }}>
                {caption}
              </div>
            </div>
          );
        })}
      </div>
    ),
    {
      width: WIDTH,
      height: HEIGHT,
      ...(font ? { fonts: [{ name: "Noto Sans JP", data: font, weight: 400 as const, style: "normal" as const }] } : {})
    }
  );
  return Buffer.from(await image.arrayBuffer());
}
