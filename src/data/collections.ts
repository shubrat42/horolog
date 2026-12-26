import type { Collection } from "@/types/collection";

export const collections: Collection[] = [
  {
    slug: "the-classics",
    number: "01",
    name: "The Classics",
    headline: "THE CLASSICS",
    shortDescription:
      "Traditional, refined timepieces with understated elegance.",
    longDescription:
      "Watches that understand the value of restraint. Clean dials, balanced proportions and finishes that reveal themselves slowly. This is the wardrobe of watchmaking: pieces that stay right, year after year.",
    image: "/images/collections/the-classics.jpg",
    imageAlt: "Illustrative two-tone classic watch in warm light on a dark background",
    mood: "Quiet, enduring, precise",
  },
  {
    slug: "modern-icons",
    number: "02",
    name: "Modern Icons",
    headline: "MODERN ICONS",
    shortDescription: "Contemporary watches with distinctive design.",
    longDescription:
      "Design with a clear point of view. Integrated bracelets, confident bezels and dials that hold their colour. These are the pieces that define how a generation sees the wristwatch.",
    image: "/images/collections/modern-icons.jpg",
    imageAlt: "Illustrative steel sports watch on deep red leather",
    mood: "Assured, contemporary, graphic",
  },
  {
    slug: "automatic-masterpieces",
    number: "03",
    name: "Automatic Masterpieces",
    headline: "AUTOMATIC MASTERPIECES",
    shortDescription: "Mechanical and automatic watches, made to be understood.",
    longDescription:
      "A watch that winds itself is a small act of engineering poetry. Each piece in this collection is automatic, with a character shaped by its movement, its finish and the way it measures a day.",
    image: "/images/collections/automatic-masterpieces.jpg",
    imageAlt: "Concept exploded render of the HOROLOG watch, showing the crystal, fluted bezel, dial, movement, case and bracelet separated in order",
    mood: "Mechanical, considered, alive",
  },
  {
    slug: "everyday-elegance",
    number: "04",
    name: "Everyday Elegance",
    headline: "EVERYDAY ELEGANCE",
    shortDescription: "Versatile watches for daily use, without compromise.",
    longDescription:
      "The most worn watch in a collection is often the simplest. Slim cases, easy bracelets and dials that work from morning to evening — pieces designed to make every day feel a little more considered.",
    image: "/images/collections/everyday-elegance.jpg",
    imageAlt: "Illustrative white-dial watch with a blue leather strap worn on the wrist",
    mood: "Easy, versatile, modern",
  },
];

export function getCollection(slug: string): Collection | undefined {
  return collections.find((collection) => collection.slug === slug);
}
