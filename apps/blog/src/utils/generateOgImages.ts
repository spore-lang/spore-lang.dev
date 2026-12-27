import { Resvg } from "@resvg/resvg-js";
import { type CollectionEntry } from "astro:content";
import { DEFAULT_BLOG_LOCALE, getBlogCopy, type BlogLocale } from "@/i18n/blog";
import { getPostLocale } from "@/utils/blogContent";
import blogCard from "./og-template";

function svgBufferToPngBuffer(svg: string) {
  const resvg = new Resvg(svg);
  const pngData = resvg.render();
  return pngData.asPng();
}

export async function generateOgImageForPost(post: CollectionEntry<"blog">) {
  const locale = getPostLocale(post);
  const svg = await blogCard(
    locale,
    post.data.title,
    `${getBlogCopy(locale).by} ${post.data.author}`
  );
  return svgBufferToPngBuffer(svg);
}

export async function generateOgImageForSite(
  locale: BlogLocale = DEFAULT_BLOG_LOCALE
) {
  const svg = await blogCard(locale, getBlogCopy(locale).siteDescription);
  return svgBufferToPngBuffer(svg);
}
