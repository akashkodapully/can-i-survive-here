/**
 * Optional, licensed hero photography per city. Leave a city out (or undefined)
 * and a tasteful vector fallback renders instead — so the design never shows a
 * broken or placeholder image.
 *
 * To add a photo: drop in an optimized landscape URL from an allowed host
 * (see next.config images.remotePatterns), e.g.
 *   mumbai: "https://images.unsplash.com/photo-...?w=1600&q=80",
 */
export const CITY_IMAGES: Partial<Record<string, string>> = {
  // mumbai: "",
  // delhi: "",
  // bengaluru: "",
};

export function cityImage(cityId: string): string | undefined {
  return CITY_IMAGES[cityId];
}
