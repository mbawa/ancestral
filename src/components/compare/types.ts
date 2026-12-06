/** Serializable food summary passed from the server page to client components. */
export interface CompareFood {
  slug: string;
  name: string;
  imageUrl?: string;
  categorySlug?: string;
}

export type Side = "a" | "b";