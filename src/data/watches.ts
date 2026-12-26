import type { Watch, WatchImage } from "@/types/product";
import type { CollectionSlug } from "@/types/product";
import { creditLine, watchPhotoCredits } from "@/data/photoCredits";

function images(slug: string, brand: string, model: string): WatchImage[] {
  return [
    {
      src: `/images/watches/photo/${slug}.jpg`,
      alt: `Photograph of a ${brand} ${model}, full view`,
      label: "Full view",
    },
    {
      src: `/images/watches/photo/${slug}-detail.jpg`,
      alt: `Close-up photograph of the dial of a ${brand} ${model}`,
      label: "Dial detail",
    },
    {
      src: `/images/watches/photo/${slug}-close.jpg`,
      alt: `Close-up photograph of the case of a ${brand} ${model}`,
      label: "Case detail",
    },
  ];
}

const SAMPLE_SPEC_NOTE = "Sample data — verify before purchase.";
const AVAILABILITY = "Ready to order · demo";

/**
 * Twelve catalogue entries for the HOROLOG storefront demo.
 * Each piece is a real watch, shown with a real photograph credited to its
 * photographer. Prices and specifications are illustrative sample data, not
 * current retail offers or verified manufacturer figures.
 */
export const watches: Watch[] = [
  {
    id: "w-001",
    slug: "rolex-datejust-36",
    brand: "Rolex",
    brandSlug: "rolex",
    model: "Datejust II 116334",
    price: 985000,
    currency: "INR",
    category: "Dress",
    movement: "Automatic",
    caseMaterial: "Stainless steel and yellow gold",
    caseDiameter: "41 mm",
    strapMaterial: "Steel",
    dialColour: "Blue",
    waterResistance: "100 m",
    description:
      "A two-tone Datejust with a fluted bezel, a deep blue dial and a gold-and-steel Oyster bracelet. Classic proportions, with just enough shine to mark an occasion.",
    specifications: [
      { label: "Movement", value: "Automatic · sample data" },
      { label: "Case", value: "Stainless steel and yellow gold · sample data" },
      { label: "Diameter", value: "41 mm · sample data" },
      { label: "Bracelet", value: "Two-tone Oyster bracelet · sample data" },
      { label: "Water resistance", value: "100 m · sample data" },
      { label: "Crystal", value: "Scratch-resistant sapphire · sample data" },
    ],
    images: images("rolex-datejust-36", "Rolex", "Datejust II 116334"),
    collection: "the-classics",
    featured: true,
    isNew: false,
    availabilityLabel: AVAILABILITY,
    sampleCode: "HOR-001",
    imageNote: `Photograph: ${creditLine(watchPhotoCredits["rolex-datejust-36"])}. ${SAMPLE_SPEC_NOTE}`,
  },
  {
    id: "w-002",
    slug: "rolex-submariner-date",
    brand: "Rolex",
    brandSlug: "rolex",
    model: "Submariner 5512",
    price: 925000,
    currency: "INR",
    category: "Sports",
    movement: "Automatic",
    caseMaterial: "Stainless steel",
    caseDiameter: "40 mm",
    strapMaterial: "Steel",
    dialColour: "Black",
    waterResistance: "200 m",
    description:
      "The dive watch archetype, reduced to its essentials: a black dial, a graduated steel bezel and a brushed Oyster bracelet. A study in purpose and proportion.",
    specifications: [
      { label: "Movement", value: "Automatic · sample data" },
      { label: "Case", value: "Stainless steel · sample data" },
      { label: "Diameter", value: "40 mm · sample data" },
      { label: "Bracelet", value: "Steel Oyster bracelet · sample data" },
      { label: "Water resistance", value: "200 m · sample data" },
      { label: "Bezel", value: "Graduated dive bezel · sample data" },
    ],
    images: images("rolex-submariner-date", "Rolex", "Submariner 5512"),
    collection: "modern-icons",
    featured: false,
    isNew: false,
    availabilityLabel: AVAILABILITY,
    sampleCode: "HOR-002",
    imageNote: `Photograph: ${creditLine(watchPhotoCredits["rolex-submariner-date"])}. ${SAMPLE_SPEC_NOTE}`,
  },
  {
    id: "w-003",
    slug: "omega-constellation",
    brand: "Omega",
    brandSlug: "omega",
    model: "Constellation",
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
      "A refined everyday automatic with a slim steel-and-rose-gold-tone case, a Roman-numeral bezel, a light champagne dial and a dark brown leather strap. The restrained profile sits easily under a cuff.",
    specifications: [
      { label: "Movement", value: "Automatic · sample data" },
      { label: "Case", value: "Steel and rose-gold tone · sample data" },
      { label: "Diameter", value: "36 mm · sample data" },
      { label: "Strap", value: "Brown leather strap · sample data" },
      { label: "Water resistance", value: "50 m · sample data" },
      { label: "Dial", value: "Light champagne · sample data" },
    ],
    images: images("omega-constellation", "Omega", "Constellation"),
    collection: "automatic-masterpieces",
    featured: true,
    isNew: false,
    availabilityLabel: AVAILABILITY,
    sampleCode: "HOR-003",
    imageNote: `Photograph: ${creditLine(watchPhotoCredits["omega-constellation"])}. ${SAMPLE_SPEC_NOTE}`,
  },
  {
    id: "w-004",
    slug: "longines-master-collection",
    brand: "Longines",
    brandSlug: "longines",
    model: "Master Collection",
    price: 265000,
    currency: "INR",
    category: "Dress",
    movement: "Automatic",
    caseMaterial: "Stainless steel",
    caseDiameter: "40 mm",
    strapMaterial: "Leather",
    dialColour: "Silver-white",
    waterResistance: "30 m",
    description:
      "Traditional dress watchmaking in a classic key: a silver-white dial with painted Arabic numerals, blued-steel hands and a brown alligator-pattern leather strap. Quiet, precise and enduring.",
    specifications: [
      { label: "Movement", value: "Automatic · sample data" },
      { label: "Case", value: "Stainless steel · sample data" },
      { label: "Diameter", value: "40 mm · sample data" },
      { label: "Strap", value: "Brown leather strap · sample data" },
      { label: "Water resistance", value: "30 m · sample data" },
      { label: "Dial", value: "Silver-white with Arabic numerals · sample data" },
    ],
    images: images("longines-master-collection", "Longines", "Master Collection"),
    collection: "automatic-masterpieces",
    featured: true,
    isNew: false,
    availabilityLabel: AVAILABILITY,
    sampleCode: "HOR-004",
    imageNote: `Photograph: ${creditLine(watchPhotoCredits["longines-master-collection"])}. ${SAMPLE_SPEC_NOTE}`,
  },
  {
    id: "w-005",
    slug: "tissot-le-locle",
    brand: "Tissot",
    brandSlug: "tissot",
    model: "Bridgeport",
    price: 68500,
    currency: "INR",
    category: "Dress",
    movement: "Automatic",
    caseMaterial: "Stainless steel",
    caseDiameter: "40 mm",
    strapMaterial: "Leather",
    dialColour: "Black",
    waterResistance: "50 m",
    description:
      "An elegant automatic dress watch with a black dial, white Roman numerals, a small-seconds sub-dial and a deep burgundy leather strap. A natural first mechanical watch, and a sensible last one.",
    specifications: [
      { label: "Movement", value: "Automatic · sample data" },
      { label: "Case", value: "Stainless steel · sample data" },
      { label: "Diameter", value: "40 mm · sample data" },
      { label: "Strap", value: "Burgundy leather strap · sample data" },
      { label: "Water resistance", value: "50 m · sample data" },
      { label: "Dial", value: "Black with Roman numerals and small seconds · sample data" },
    ],
    images: images("tissot-le-locle", "Tissot", "Bridgeport"),
    collection: "the-classics",
    featured: true,
    isNew: false,
    availabilityLabel: AVAILABILITY,
    sampleCode: "HOR-005",
    imageNote: `Photograph: ${creditLine(watchPhotoCredits["tissot-le-locle"])}. ${SAMPLE_SPEC_NOTE}`,
  },
  {
    id: "w-006",
    slug: "tissot-pr-100",
    brand: "Tissot",
    brandSlug: "tissot",
    model: "Chronograph",
    price: 52000,
    currency: "INR",
    category: "Chronograph",
    movement: "Quartz",
    caseMaterial: "Stainless steel",
    caseDiameter: "42 mm",
    strapMaterial: "Steel",
    dialColour: "Black",
    waterResistance: "100 m",
    description:
      "A sporty Tissot chronograph with a black dial, a tachymeter bezel, orange accents and a brushed steel bracelet. Sharp, practical and easy to wear from morning to evening.",
    specifications: [
      { label: "Movement", value: "Quartz chronograph · sample data" },
      { label: "Case", value: "Stainless steel · sample data" },
      { label: "Diameter", value: "42 mm · sample data" },
      { label: "Bracelet", value: "Steel bracelet · sample data" },
      { label: "Water resistance", value: "100 m · sample data" },
      { label: "Dial", value: "Black with tachymeter bezel · sample data" },
    ],
    images: images("tissot-pr-100", "Tissot", "Chronograph"),
    collection: "modern-icons",
    featured: false,
    isNew: true,
    availabilityLabel: AVAILABILITY,
    sampleCode: "HOR-006",
    imageNote: `Photograph: ${creditLine(watchPhotoCredits["tissot-pr-100"])}. ${SAMPLE_SPEC_NOTE}`,
  },
  {
    id: "w-007",
    slug: "rado-captain-cook",
    brand: "Rado",
    brandSlug: "rado",
    model: "HyperChrome",
    price: 245000,
    currency: "INR",
    category: "Chronograph",
    movement: "Automatic",
    caseMaterial: "Stainless steel with rose-gold tone accents",
    caseDiameter: "45 mm",
    strapMaterial: "Steel",
    dialColour: "Black",
    waterResistance: "100 m",
    description:
      "A dark chronograph with warm rose-gold accents: a black dial with three sub-dials, a tachymeter scale and a brushed steel bracelet. Bold, technical and unmistakably Rado.",
    specifications: [
      { label: "Movement", value: "Automatic chronograph · sample data" },
      { label: "Case", value: "Stainless steel with rose-gold tone accents · sample data" },
      { label: "Diameter", value: "45 mm · sample data" },
      { label: "Bracelet", value: "Steel bracelet · sample data" },
      { label: "Water resistance", value: "100 m · sample data" },
      { label: "Dial", value: "Black with three sub-dials · sample data" },
    ],
    images: images("rado-captain-cook", "Rado", "HyperChrome"),
    collection: "modern-icons",
    featured: true,
    isNew: false,
    availabilityLabel: AVAILABILITY,
    sampleCode: "HOR-007",
    imageNote: `Photograph: ${creditLine(watchPhotoCredits["rado-captain-cook"])}. ${SAMPLE_SPEC_NOTE}`,
  },
  {
    id: "w-008",
    slug: "rado-true-round",
    brand: "Rado",
    brandSlug: "rado",
    model: "True Thinline",
    price: 195000,
    currency: "INR",
    category: "Everyday",
    movement: "Automatic",
    caseMaterial: "Black high-tech ceramic",
    caseDiameter: "39 mm",
    strapMaterial: "Ceramic",
    dialColour: "Grey-black",
    waterResistance: "50 m",
    description:
      "A slim ceramic watch with a matte grey-black dial, minimalist hands and a lightweight steel-and-ceramic bracelet. Quietly architectural, and unlike anything else in the collection.",
    specifications: [
      { label: "Movement", value: "Automatic · sample data" },
      { label: "Case", value: "Black high-tech ceramic · sample data" },
      { label: "Diameter", value: "39 mm · sample data" },
      { label: "Bracelet", value: "Steel and ceramic bracelet · sample data" },
      { label: "Water resistance", value: "50 m · sample data" },
      { label: "Dial", value: "Grey-black with slim hands · sample data" },
    ],
    images: images("rado-true-round", "Rado", "True Thinline"),
    collection: "automatic-masterpieces",
    featured: false,
    isNew: true,
    availabilityLabel: AVAILABILITY,
    sampleCode: "HOR-008",
    imageNote: `Photograph: ${creditLine(watchPhotoCredits["rado-true-round"])}. ${SAMPLE_SPEC_NOTE}`,
  },
  {
    id: "w-009",
    slug: "seiko-presage-cocktail-time",
    brand: "Seiko",
    brandSlug: "seiko",
    model: "6309-7040",
    price: 48000,
    currency: "INR",
    category: "Sports",
    movement: "Automatic",
    caseMaterial: "Stainless steel",
    caseDiameter: "44 mm",
    strapMaterial: "Rubber",
    dialColour: "Black",
    waterResistance: "150 m",
    description:
      "A 1970s Japanese dive watch: a cushion-shaped steel case, a black dial with large luminous markers and a black rubber strap. Built for the water, collected for the character.",
    specifications: [
      { label: "Movement", value: "Automatic · sample data" },
      { label: "Case", value: "Stainless steel · sample data" },
      { label: "Diameter", value: "44 mm · sample data" },
      { label: "Strap", value: "Black rubber strap · sample data" },
      { label: "Water resistance", value: "150 m · sample data" },
      { label: "Dial", value: "Black with luminous markers and day-date · sample data" },
    ],
    images: images("seiko-presage-cocktail-time", "Seiko", "6309-7040"),
    collection: "the-classics",
    featured: true,
    isNew: false,
    availabilityLabel: AVAILABILITY,
    sampleCode: "HOR-009",
    imageNote: `Photograph: ${creditLine(watchPhotoCredits["seiko-presage-cocktail-time"])}. ${SAMPLE_SPEC_NOTE}`,
  },
  {
    id: "w-010",
    slug: "titan-regalia",
    brand: "Titan",
    brandSlug: "titan",
    model: "Sonata",
    price: 12500,
    currency: "INR",
    category: "Dress",
    movement: "Quartz",
    caseMaterial: "Gold-tone",
    caseDiameter: "36 mm",
    strapMaterial: "Steel",
    dialColour: "Champagne",
    waterResistance: "30 m",
    description:
      "A slim gold-tone quartz watch from Titan's Sonata line: a champagne dial with fine baton markers and a polished multi-link bracelet. Understated enough for work, polished enough for a celebration.",
    specifications: [
      { label: "Movement", value: "Quartz · sample data" },
      { label: "Case", value: "Gold-tone · sample data" },
      { label: "Diameter", value: "36 mm · sample data" },
      { label: "Bracelet", value: "Gold-tone multi-link bracelet · sample data" },
      { label: "Water resistance", value: "30 m · sample data" },
      { label: "Dial", value: "Champagne with baton markers · sample data" },
    ],
    images: images("titan-regalia", "Titan", "Sonata"),
    collection: "everyday-elegance",
    featured: true,
    isNew: false,
    availabilityLabel: AVAILABILITY,
    sampleCode: "HOR-010",
    imageNote: `Photograph: ${creditLine(watchPhotoCredits["titan-regalia"])}. ${SAMPLE_SPEC_NOTE}`,
  },
  {
    id: "w-011",
    slug: "titan-stellar",
    brand: "Titan",
    brandSlug: "titan",
    model: "Octane Chronograph",
    price: 9800,
    currency: "INR",
    category: "Chronograph",
    movement: "Quartz",
    caseMaterial: "Stainless steel",
    caseDiameter: "44 mm",
    strapMaterial: "Steel",
    dialColour: "Blue",
    waterResistance: "50 m",
    description:
      "A bold Titan chronograph with a blue sunray dial, three sub-dials, a tachymeter bezel and a brushed steel bracelet. Sporty, precise and easy to read at a glance.",
    specifications: [
      { label: "Movement", value: "Quartz chronograph · sample data" },
      { label: "Case", value: "Stainless steel · sample data" },
      { label: "Diameter", value: "44 mm · sample data" },
      { label: "Bracelet", value: "Steel bracelet · sample data" },
      { label: "Water resistance", value: "50 m · sample data" },
      { label: "Dial", value: "Blue with three sub-dials · sample data" },
    ],
    images: images("titan-stellar", "Titan", "Octane Chronograph"),
    collection: "everyday-elegance",
    featured: false,
    isNew: true,
    availabilityLabel: AVAILABILITY,
    sampleCode: "HOR-011",
    imageNote: `Photograph: ${creditLine(watchPhotoCredits["titan-stellar"])}. ${SAMPLE_SPEC_NOTE}`,
  },
  {
    id: "w-012",
    slug: "casio-edifice",
    brand: "Casio",
    brandSlug: "casio",
    model: "Edifice ERA-300DB",
    price: 11500,
    currency: "INR",
    category: "Chronograph",
    movement: "Quartz",
    caseMaterial: "Stainless steel with black finish",
    caseDiameter: "44 mm",
    strapMaterial: "Steel",
    dialColour: "Black with blue accents",
    waterResistance: "100 m",
    description:
      "A black-and-blue Edifice chronograph with a layered dial, a tachymeter bezel and a brushed steel bracelet. Practical, sharp and easy to pair with a rolled sleeve.",
    specifications: [
      { label: "Movement", value: "Quartz chronograph · sample data" },
      { label: "Case", value: "Stainless steel with black finish · sample data" },
      { label: "Diameter", value: "44 mm · sample data" },
      { label: "Bracelet", value: "Steel bracelet · sample data" },
      { label: "Water resistance", value: "100 m · sample data" },
      { label: "Functions", value: "Chronograph, tachymeter, date display · sample data" },
    ],
    images: images("casio-edifice", "Casio", "Edifice ERA-300DB"),
    collection: "everyday-elegance",
    featured: true,
    isNew: false,
    availabilityLabel: AVAILABILITY,
    sampleCode: "HOR-012",
    imageNote: `Photograph: ${creditLine(watchPhotoCredits["casio-edifice"])}. ${SAMPLE_SPEC_NOTE}`,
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
