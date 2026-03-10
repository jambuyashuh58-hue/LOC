import slugifyLib from "slugify";

export function generateSlug(name: string): string {
  return slugifyLib(name, {
    lower: true,
    strict: true,
    trim: true,
  });
}

export function ensureUniqueSlug(base: string, existing: string[]): string {
  let slug = base;
  let counter = 1;
  while (existing.includes(slug)) {
    slug = `${base}-${counter}`;
    counter++;
  }
  return slug;
}
