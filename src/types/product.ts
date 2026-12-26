export type CollectionSlug =
  | "the-classics"
  | "modern-icons"
  | "automatic-masterpieces"
  | "everyday-elegance";

export type WatchCategory = "Dress" | "Sports" | "Chronograph" | "Everyday";

export type MovementType = "Automatic" | "Quartz";

export type StrapMaterial = "Leather" | "Steel" | "Rubber" | "Ceramic" | "Resin";

export interface WatchImage {
  src: string;
  alt: string;
  label?: string;
}

export interface WatchSpec {
  label: string;
  value: string;
}

export interface Watch {
  id: string;
  slug: string;
  brand: string;
  brandSlug: string;
  model: string;
  price: number;
  currency: "INR";
  category: WatchCategory;
  movement: MovementType;
  caseMaterial: string;
  caseDiameter: string;
  strapMaterial: StrapMaterial;
  dialColour: string;
  waterResistance: string;
  description: string;
  specifications: WatchSpec[];
  images: WatchImage[];
  collection: CollectionSlug;
  featured: boolean;
  isNew: boolean;
  availabilityLabel: string;
  sampleCode: string;
  imageNote: string;
}
