import satori from "satori";
import { SITE } from "@/config";
import wordmark from "../../../../shared/preferences/spore-wordmark.svg?raw";
import loadOgFonts from "./loadOgFonts";

const logo = `data:image/svg+xml;base64,${Buffer.from(wordmark).toString("base64")}`;
const hostname = new URL(SITE.website).hostname;

export default async function blogCard(locale, title, byline = "") {
  const section = locale === "zh" ? "博客" : "Blog";
  // Reserve four lines for long titles, accounting for full-width CJK glyphs.
  const length = Array.from(title).reduce(
    (n, char) => n + (char.charCodeAt(0) < 128 ? 0.55 : 1), 0
  );
  const fontSize = length > 58 ? 48 : length > 40 ? 58 : 68;

  return satori(
    {
      type: "div",
      props: {
        style: {
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "62px 80px",
          backgroundColor: "#f6f6f1",
          color: "#0f2e1f",
        },
        children: [
          {
            type: "div",
            props: {
              style: { display: "flex", alignItems: "center", fontSize: 36, gap: 36 },
              children: [
                { type: "img", props: { src: logo, width: 218, height: 58 } },
                section,
              ],
            },
          },
          {
            type: "div",
            props: {
              style: {
                fontSize,
                fontWeight: 700,
                lineHeight: 1.24,
                lineClamp: 4,
                textWrap: "balance",
                whiteSpace: "pre-wrap",
              },
              children: byline ? title : title.replace("，", "，\n"),
            },
          },
          {
            type: "div",
            props: {
              style: {
                display: "flex",
                justifyContent: "space-between",
                borderTop: "2px solid #bdcebc",
                paddingTop: 18,
                fontSize: 28,
                color: "#405f49",
              },
              children: [
                { type: "span", props: { children: hostname } },
                { type: "span", props: { children: byline } },
              ],
            },
          },
        ],
      },
    },
    {
      width: 1200,
      height: 630,
      fonts: await loadOgFonts([section, title, hostname, byline].join(" ")),
    }
  );
}
