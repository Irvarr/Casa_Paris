/** `slug` is the page address; labels live in the `vendors` messages. */
export const vendorCategories = [
  { key: "venue", slug: "venues" },
  { key: "photo", slug: "photo-and-video" },
  { key: "dj", slug: "djs" },
  { key: "live_music", slug: "banda-and-mariachi" },
  { key: "catering", slug: "catering" },
  { key: "cake", slug: "cakes" },
  { key: "flowers", slug: "flowers" },
  { key: "decor", slug: "decor-and-rentals" },
  { key: "beauty", slug: "hair-and-makeup" },
  { key: "choreography", slug: "choreographers" },
  { key: "attire", slug: "dresses-and-suits" },
  { key: "transport", slug: "limos-and-horses" },
  { key: "planner", slug: "planners" },
] as const;

export type VendorCategoryKey = (typeof vendorCategories)[number]["key"];

export const vendorCategoryKeys = vendorCategories.map((row) => row.key) as [
  VendorCategoryKey,
  ...VendorCategoryKey[],
];

export const categoryBySlug = (slug: string) =>
  vendorCategories.find((row) => row.slug === slug);

export const categorySlug = (key: string) =>
  vendorCategories.find((row) => row.key === key)?.slug;

export const usStates = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL", "GA", "HI", "ID",
  "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO",
  "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA",
  "PR", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
] as const;
