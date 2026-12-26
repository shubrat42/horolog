import type { Watch, WatchImage } from "@/types/product";
import type { CollectionSlug } from "@/types/product";

const NOTE =
  "Illustrative concept visual — not an official manufacturer photograph.";

function images(slug: string, brand: string, model: string): WatchImage[] {
  return [
    {
      src: `/images/watches/${slug}.jpg`,
      alt: `Illustrative concept visual of a ${brand} ${model} style watch, full view`,
      label: "Full view",
    },
    {
      src: `/images/watches/${slug}-detail.jpg`,
      alt: `Illustrative close-up of the dial of a ${brand} ${model} style watch`,
      label: "Dial detail",
    },
    {
      src: `/images/watches/${slug}-close.jpg`,
      alt: `Illustrative close-up of the case of a ${brand} ${model} style watch`,
      label: "Case detail",
    },
  ];
}

const SAMPLE_SPEC_NOTE = "Sample data — verify before purchase.";

/**
 * Twelve illustrative catalogue entries for a frontend demonstration.
 * Model family names identify a design direction only. No reference numbers,
 * stock, official specifications or current retail prices are claimed.
 * Prices are illustrative sample INR values. Images are labelled as
 * illustrative concept visuals in the interface.
 */
export const watches: Watch[] = [
  {
    id: "w-001",
    slug: "rolex-datejust-36",
    brand: "Rolex",
    brandSlug: "rolex",
    model: "Datejust 36 — Concept Study",
    price: 985000,
    currency: "INR",
    category: "Dress",
    movement: "Automatic",
    caseMaterial: "Stainless steel and yellow gold",
    caseDiameter: "36 mm",
    strapMaterial: "Steel",
    dialColour: "Champagne",
    waterResistance: "100 m",
    description:
      "A two-tone dress watch concept built around a fluted bezel, a warm champagne dial and a five-link bracelet. Classic proportions, with just enough shine to mark an occasion.",
    specifications: [
      { label: "Movement", value: "Automatic · sample data" },
      { label: "Case", value: "Stainless steel and yellow gold · sample data" },
      { label: "Diameter", value: "36 mm · sample data" },
      { label: "Bracelet", value: "Two-tone five-link steel bracelet · sample data" },
      { label: "Water resistance", value: "100 m · sample data" },
      { label: "Crystal", value: "Scratch-resistant sapphire · sample data" },
    ],
    images: images("rolex-datejust-36", "Rolex", "Datejust 36"),
    collection: "the-classics",
    featured: true,
    isNew: false,
    availabilityLabel: "Enquire for availability",
    sampleCode: "HOR-001",
    imageNote: `${NOTE} ${SAMPLE_SPEC_NOTE}`,
  },
  {
    id: "w-002",
    slug: "rolex-submariner-date",
    brand: "Rolex",
    brandSlug: "rolex",
    model: "Submariner Date — Concept Study",
    price: 925000,
    currency: "INR",
    category: "Sports",
    movement: "Automatic",
    caseMaterial: "Stainless steel",
    caseDiameter: "41 mm",
    strapMaterial: "Steel",
    dialColour: "Black",
    waterResistance: "300 m",
    description:
      "The dive watch archetype, reduced to its essentials: a black dial, a deeply defined bezel and a brushed steel bracelet. A study in purpose and proportion.",
    specifications: [
      { label: "Movement", value: "Automatic · sample data" },
      { label: "Case", value: "Stainless steel · sample data" },
      { label: "Diameter", value: "41 mm · sample data" },
      { label: "Bracelet", value: "Steel bracelet · sample data" },
      { label: "Water resistance", value: "300 m · sample data" },
      { label: "Bezel", value: "Unidirectional dive bezel · sample data" },
    ],
    images: images("rolex-submariner-date", "Rolex", "Submariner Date"),
    collection: "modern-icons",
    featured: false,
    isNew: false,
    availabilityLabel: "Enquire for availability",
    sampleCode: "HOR-002",
    imageNote: `${NOTE} ${SAMPLE_SPEC_NOTE}`,
  },
  {
    id: "w-003",
    slug: "omega-constellation",
    brand: "Omega",
    brandSlug: "omega",
    model: "Constellation — Concept Study",
    price: 675000,
    currency: "INR",
    category: "Dress",
    movement: "Automatic",
    caseMaterial: "Stainless steel and rose-gold tone",
    caseDiameter: "36 mm",
    strapMaterial: "Leather",
    dialColour: "Champagne",
    waterResistance: "50 m",
    description:
      "A refined everyday automatic with a slim steel-and-rose-gold case, champagne dial and dark leather strap. The restrained profile sits easily under a cuff.",
    specifications: [
      { label: "Movement", value: "Automatic · sample data" },
      { label: "Case", value: "Stainless steel and rose-gold tone · sample data" },
      { label: "Diameter", value: "36 mm · sample data" },
      { label: "Strap", value: "Dark brown leather strap · sample data" },
      { label: "Water resistance", value: "50 m · sample data" },
      { label: "Dial", value: "Champagne sunray · sample data" },
    ],
    images: images("omega-constellation", "Omega", "Constellation"),
    collection: "automatic-masterpieces",
    featured: true,
    isNew: false,
    availabilityLabel: "Enquire for availability",
    sampleCode: "HOR-003",
    imageNote: `${NOTE} ${SAMPLE_SPEC_NOTE}`,
  },
  {
    id: "w-004",
    slug: "longines-master-collection",
    brand: "Longines",
    brandSlug: "longines",
    model: "Master Collection — Concept Study",
    price: 265000,
    currency: "INR",
    category: "Dress",
    movement: "Automatic",
    caseMaterial: "Stainless steel with yellow-gold tone",
    caseDiameter: "40 mm",
    strapMaterial: "Leather",
    dialColour: "Blue",
    waterResistance: "30 m",
    description:
      "Traditional dress watchmaking in a deeper key: a blue sunray dial, warm gold-tone accents and a matching blue leather strap. Quiet, precise and enduring.",
    specifications: [
      { label: "Movement", value: "Automatic · sample data" },
      { label: "Case", value: "Stainless steel with yellow-gold tone · sample data" },
      { label: "Diameter", value: "40 mm · sample data" },
      { label: "Strap", value: "Blue leather strap · sample data" },
      { label: "Water resistance", value: "30 m · sample data" },
      { label: "Dial", value: "Blue sunray · sample data" },
    ],
    images: images("longines-master-collection", "Longines", "Master Collection"),
    collection: "automatic-masterpieces",
    featured: true,
    isNew: false,
    availabilityLabel: "Enquire for availability",
    sampleCode: "HOR-004",
    imageNote: `${NOTE} ${SAMPLE_SPEC_NOTE}`,
  },
  {
    id: "w-005",
    slug: "tissot-le-locle",
    brand: "Tissot",
    brandSlug: "tissot",
    model: "Le Locle Chronograph — Concept Study",
    price: 68500,
    currency: "INR",
    category: "Chronograph",
    movement: "Automatic",
    caseMaterial: "Stainless steel",
    caseDiameter: "41 mm",
    strapMaterial: "Leather",
    dialColour: "Silver-white",
    waterResistance: "30 m",
    description:
      "An elegant automatic chronograph concept with a silver-white dial, three recessed sub-dials and a warm brown leather strap. A natural first mechanical watch, and a sensible last one.",
    specifications: [
      { label: "Movement", value: "Automatic chronograph · sample data" },
      { label: "Case", value: "Stainless steel · sample data" },
      { label: "Diameter", value: "41 mm · sample data" },
      { label: "Strap", value: "Brown leather strap · sample data" },
      { label: "Water resistance", value: "30 m · sample data" },
      { label: "Dial", value: "Silver-white with three sub-dials · sample data" },
    ],
    images: images("tissot-le-locle", "Tissot", "Le Locle Chronograph"),
    collection: "the-classics",
    featured: true,
    isNew: false,
    availabilityLabel: "Enquire for availability",
    sampleCode: "HOR-005",
    imageNote: `${NOTE} ${SAMPLE_SPEC_NOTE}`,
  },
  {
    id: "w-006",
    slug: "tissot-pr-100",
    brand: "Tissot",
    brandSlug: "tissot",
    model: "PR 100 — Concept Study",
    price: 52000,
    currency: "INR",
    category: "Everyday",
    movement: "Automatic",
    caseMaterial: "Black-coated stainless steel",
    caseDiameter: "40 mm",
    strapMaterial: "Steel",
    dialColour: "Black",
    waterResistance: "100 m",
    description:
      "A black-on-black automatic with a clean dial and a fine steel mesh bracelet. Understated, modern and easy to wear from morning to evening.",
    specifications: [
      { label: "Movement", value: "Automatic · sample data" },
      { label: "Case", value: "Black-coated stainless steel · sample data" },
      { label: "Diameter", value: "40 mm · sample data" },
      { label: "Bracelet", value: "Fine steel mesh bracelet · sample data" },
      { label: "Water resistance", value: "100 m · sample data" },
      { label: "Dial", value: "Black matte · sample data" },
    ],
    images: images("tissot-pr-100", "Tissot", "PR 100"),
    collection: "modern-icons",
    featured: false,
    isNew: true,
    availabilityLabel: "Enquire for availability",
    sampleCode: "HOR-006",
    imageNote: `${NOTE} ${SAMPLE_SPEC_NOTE}`,
  },
  {
    id: "w-007",
    slug: "rado-captain-cook",
    brand: "Rado",
    brandSlug: "rado",
    model: "Captain Cook — Concept Study",
    price: 245000,
    currency: "INR",
    category: "Sports",
    movement: "Automatic",
    caseMaterial: "Stainless steel and bronze-tone",
    caseDiameter: "42 mm",
    strapMaterial: "Leather",
    dialColour: "Blue",
    waterResistance: "300 m",
    description:
      "Vintage dive character with a contemporary finish: a deep blue dial, bronze-tone bezel accents and a tan leather strap that gains character with wear.",
    specifications: [
      { label: "Movement", value: "Automatic · sample data" },
      { label: "Case", value: "Stainless steel and bronze-tone details · sample data" },
      { label: "Diameter", value: "42 mm · sample data" },
      { label: "Strap", value: "Tan leather strap · sample data" },
      { label: "Water resistance", value: "300 m · sample data" },
      { label: "Dial", value: "Blue sunray · sample data" },
    ],
    images: images("rado-captain-cook", "Rado", "Captain Cook"),
    collection: "modern-icons",
    featured: true,
    isNew: false,
    availabilityLabel: "Enquire for availability",
    sampleCode: "HOR-007",
    imageNote: `${NOTE} ${SAMPLE_SPEC_NOTE}`,
  },
  {
    id: "w-008",
    slug: "rado-true-round",
    brand: "Rado",
    brandSlug: "rado",
    model: "True Round — Concept Study",
    price: 195000,
    currency: "INR",
    category: "Everyday",
    movement: "Automatic",
    caseMaterial: "Black ceramic",
    caseDiameter: "40 mm",
    strapMaterial: "Leather",
    dialColour: "Black",
    waterResistance: "50 m",
    description:
      "A dark ceramic case, black dial and understated leather strap. Lightweight in wear, quietly architectural, and unlike anything else in the collection.",
    specifications: [
      { label: "Movement", value: "Automatic · sample data" },
      { label: "Case", value: "Black ceramic · sample data" },
      { label: "Diameter", value: "40 mm · sample data" },
      { label: "Strap", value: "Black leather strap · sample data" },
      { label: "Water resistance", value: "50 m · sample data" },
      { label: "Dial", value: "Black with slim baton markers · sample data" },
    ],
    images: images("rado-true-round", "Rado", "True Round"),
    collection: "automatic-masterpieces",
    featured: false,
    isNew: true,
    availabilityLabel: "Enquire for availability",
    sampleCode: "HOR-008",
    imageNote: `${NOTE} ${SAMPLE_SPEC_NOTE}`,
  },
  {
    id: "w-009",
    slug: "seiko-presage-cocktail-time",
    brand: "Seiko",
    brandSlug: "seiko",
    model: "Presage Cocktail Time — Concept Study",
    price: 48000,
    currency: "INR",
    category: "Dress",
    movement: "Automatic",
    caseMaterial: "Stainless steel with gold-tone accents",
    caseDiameter: "40.5 mm",
    strapMaterial: "Leather",
    dialColour: "Champagne",
    waterResistance: "50 m",
    description:
      "A dial made to catch the light. Warm champagne, a fine radiating texture and slender hands give this automatic an evening-ready character.",
    specifications: [
      { label: "Movement", value: "Automatic · sample data" },
      { label: "Case", value: "Stainless steel with gold-tone accents · sample data" },
      { label: "Diameter", value: "40.5 mm · sample data" },
      { label: "Strap", value: "Dark brown leather · sample data" },
      { label: "Water resistance", value: "50 m · sample data" },
      { label: "Dial", value: "Champagne sunray-textured · sample data" },
    ],
    images: images(
      "seiko-presage-cocktail-time",
      "Seiko",
      "Presage Cocktail Time"
    ),
    collection: "the-classics",
    featured: true,
    isNew: false,
    availabilityLabel: "Enquire for availability",
    sampleCode: "HOR-009",
    imageNote: `${NOTE} ${SAMPLE_SPEC_NOTE}`,
  },
  {
    id: "w-010",
    slug: "titan-regalia",
    brand: "Titan",
    brandSlug: "titan",
    model: "Regalia — Concept Study",
    price: 12500,
    currency: "INR",
    category: "Dress",
    movement: "Quartz",
    caseMaterial: "Rose-gold tone and steel",
    caseDiameter: "40 mm",
    strapMaterial: "Leather",
    dialColour: "Champagne",
    waterResistance: "30 m",
    description:
      "A slim rose-gold dress watch with a champagne dial and a warm brown leather strap. Understated enough for work, polished enough for a celebration.",
    specifications: [
      { label: "Movement", value: "Quartz · sample data" },
      { label: "Case", value: "Rose-gold tone and steel · sample data" },
      { label: "Diameter", value: "40 mm · sample data" },
      { label: "Strap", value: "Brown leather strap · sample data" },
      { label: "Water resistance", value: "30 m · sample data" },
      { label: "Dial", value: "Champagne with slim baton markers · sample data" },
    ],
    images: images("titan-regalia", "Titan", "Regalia"),
    collection: "everyday-elegance",
    featured: true,
    isNew: false,
    availabilityLabel: "Enquire for availability",
    sampleCode: "HOR-010",
    imageNote: `${NOTE} ${SAMPLE_SPEC_NOTE}`,
  },
  {
    id: "w-011",
    slug: "titan-stellar",
    brand: "Titan",
    brandSlug: "titan",
    model: "Stellar — Concept Study",
    price: 9800,
    currency: "INR",
    category: "Dress",
    movement: "Quartz",
    caseMaterial: "Stainless steel",
    caseDiameter: "38 mm",
    strapMaterial: "Leather",
    dialColour: "White",
    waterResistance: "30 m",
    description:
      "A light, minimal everyday watch with a clean white dial, slim stainless-steel case and a deep blue leather strap. Easy to wear, and quietly distinctive.",
    specifications: [
      { label: "Movement", value: "Quartz · sample data" },
      { label: "Case", value: "Stainless steel · sample data" },
      { label: "Diameter", value: "38 mm · sample data" },
      { label: "Strap", value: "Blue leather strap · sample data" },
      { label: "Water resistance", value: "30 m · sample data" },
      { label: "Dial", value: "White with slender baton markers · sample data" },
    ],
    images: images("titan-stellar", "Titan", "Stellar"),
    collection: "everyday-elegance",
    featured: false,
    isNew: true,
    availabilityLabel: "Enquire for availability",
    sampleCode: "HOR-011",
    imageNote: `${NOTE} ${SAMPLE_SPEC_NOTE}`,
  },
  {
    id: "w-012",
    slug: "casio-edifice",
    brand: "Casio",
    brandSlug: "casio",
    model: "Edifice — Concept Study",
    price: 11500,
    currency: "INR",
    category: "Chronograph",
    movement: "Quartz",
    caseMaterial: "Stainless steel with black finish",
    caseDiameter: "44 mm",
    strapMaterial: "Rubber",
    dialColour: "Black",
    waterResistance: "100 m",
    description:
      "A black sports chronograph concept with a graphic dial and rubber strap. Practical, sharp and easy to pair with a rolled sleeve.",
    specifications: [
      { label: "Movement", value: "Quartz chronograph · sample data" },
      { label: "Case", value: "Stainless steel with black finish · sample data" },
      { label: "Diameter", value: "44 mm · sample data" },
      { label: "Strap", value: "Black rubber strap · sample data" },
      { label: "Water resistance", value: "100 m · sample data" },
      { label: "Functions", value: "Chronograph, date display · sample data" },
    ],
    images: images("casio-edifice", "Casio", "Edifice"),
    collection: "everyday-elegance",
    featured: true,
    isNew: false,
    availabilityLabel: "Enquire for availability",
    sampleCode: "HOR-012",
    imageNote: `${NOTE} ${SAMPLE_SPEC_NOTE}`,
  },
];

export function getWatch(slug: string): Watch | undefined {
  return watches.find((watch) => watch.slug === slug);
}

export function getWatchBySlug(slug: string): Watch | undefined {
  return getWatch(slug);
}

export function getWatchesByBrand(brandSlug: string): Watch[] {
  return watches.filter((watch) => watch.brandSlug === brandSlug);
}

export function getWatchesByCollection(collection: CollectionSlug): Watch[] {
  return watches.filter((watch) => watch.collection === collection);
}

export function getFeaturedWatches(): Watch[] {
  return watches.filter((watch) => watch.featured);
}

export function getRelatedWatches(watch: Watch, limit = 4): Watch[] {
  const sameBrand = watches.filter(
    (item) => item.slug !== watch.slug && item.brandSlug === watch.brandSlug
  );
  const sameCollection = watches.filter(
    (item) =>
      item.slug !== watch.slug &&
      item.collection === watch.collection &&
      !sameBrand.includes(item)
  );
  const others = watches.filter(
    (item) =>
      item.slug !== watch.slug &&
      item.brandSlug !== watch.brandSlug &&
      item.collection !== watch.collection
  );
  return [...sameBrand, ...sameCollection, ...others].slice(0, limit);
}

export const priceBands = [
  { id: "under-25k", label: "Under ₹25,000", min: 0, max: 25000 },
  { id: "25k-1l", label: "₹25,000 – ₹1,00,000", min: 25000, max: 100000 },
  { id: "1l-3l", label: "₹1,00,000 – ₹3,00,000", min: 100000, max: 300000 },
  { id: "3l-plus", label: "Above ₹3,00,000", min: 300000, max: Infinity },
] as const;

export type PriceBandId = (typeof priceBands)[number]["id"];
