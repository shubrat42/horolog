import type { CollectionSlug } from "./product";

export interface Collection {
  slug: CollectionSlug;
  number: string;
  name: string;
  headline: string;
  shortDescription: string;
  longDescription: string;
  image: string;
  imageAlt: string;
  mood: string;
}
