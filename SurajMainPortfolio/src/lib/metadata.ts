import type { Metadata } from "next";
import { site } from "@/data/site";

export function pageMetadata(path: string, title: string, description: string, image = "/opengraph-image"): Metadata {
  return {
    title, description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: site.brand, type: "website", images: [{ url: image, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
