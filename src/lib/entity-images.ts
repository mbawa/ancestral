import fs from "node:fs";
import path from "node:path";

/**
 * Local images for any entity folder, same convention as foods:
 *   public/<folder>/<slug>/main.(jpg|jpeg|png|webp|avif)  = main picture
 *   (no "main.*" = first file alphabetically)
 *   public/<folder>/<slug>/cutout.png                       = transparent cutout for the post maker
 * Server-only (uses fs).
 */

const EXT = /\.(jpe?g|png|webp|avif)$/i;
const CUTOUT = /^cutout\.png$/i;

export type EntityFolder = "items" | "activities" | "goals" | "diets";

export interface EntityImages {
  main?: string;
  cutout?: string;
  gallery: string[];
}

export function getEntityImages(folder: EntityFolder, slug: string): EntityImages {
  if (!/^[a-z0-9-]+$/.test(slug)) return { gallery: [] };
  const dir = path.join(process.cwd(), "public", folder, slug);
  let files: string[] = [];
  try {
    files = fs.readdirSync(dir).filter((f) => EXT.test(f)).sort();
  } catch {
    return { gallery: [] };
  }
  const cutoutFile = files.find((f) => CUTOUT.test(f));
  const photos = files.filter((f) => !CUTOUT.test(f));
  const urls = photos.map((f) => `/${folder}/${slug}/${f}`);
  const main = urls.find((u) => /\/main\.[a-z]+$/i.test(u)) ?? urls[0];
  return {
    main,
    ...(cutoutFile ? { cutout: `/${folder}/${slug}/${cutoutFile}` } : {}),
    gallery: urls,
  };
}