import fs from "node:fs";
import path from "node:path";

/**
 * Local food images.
 *
 * Convention: put files in  public/foods/<slug>/
 *   - the main photo is named  main.jpg | main.jpeg | main.png | main.webp | main.avif
 *     (if there is no "main.*", the first file alphabetically is used)
 *   - every image in the folder appears in the Pictures gallery
 *
 * No files => the UI shows a labelled placeholder. Server-only (uses fs).
 */

const EXT = /\.(jpe?g|png|webp|avif)$/i;

export interface FoodImages {
  main?: string;
  gallery: string[];
}

export function getFoodImages(slug: string): FoodImages {
  if (!/^[a-z0-9-]+$/.test(slug)) return { gallery: [] };
  const dir = path.join(process.cwd(), "public", "foods", slug);
  let files: string[] = [];
  try {
    files = fs.readdirSync(dir).filter((f) => EXT.test(f)).sort();
  } catch {
    return { gallery: [] };
  }
  const urls = files.map((f) => `/foods/${slug}/${f}`);
  const main = urls.find((u) => /\/main\.[a-z]+$/i.test(u)) ?? urls[0];
  return { main, gallery: urls };
}