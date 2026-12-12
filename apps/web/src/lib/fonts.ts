import localFont from "next/font/local";

/** 見出し用の明朝体（font-serif で使われる） */
export const shippori = localFont({
  src: [{ path: "../fonts/shippori-mincho-700.woff2", weight: "700", style: "normal" }],
  variable: "--font-shippori",
  display: "swap"
});
