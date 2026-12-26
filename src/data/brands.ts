import type { Brand } from "@/types/brand";

/**
 * Brand names are used only to identify the watchmakers represented in the
 * concept portfolio. The summaries below are short editorial overviews, not
 * manufacturer copy or partnership claims. Photographs show real watches;
 * brand logos appear only as they are printed on those watches.
 */
export const brands: Brand[] = [
  {
    slug: "rolex",
    name: "Rolex",
    origin: "Switzerland",
    discipline: "Swiss watchmaking",
    intro:
      "A Swiss house whose name is closely tied to precision, endurance and some of the most recognisable silhouettes in watchmaking.",
    longIntro:
      "Rolex has shaped the language of the modern wristwatch — from the fluted bezel and Jubilee bracelet to the dive watch as we know it. The house's designs reward a second look: proportion, finish and a certain quiet confidence. In this showcase, the Rolex selection focuses on two archetypes: a two-tone Datejust and a steel Submariner.",
    signature: "Fluted bezels · Oyster case · Jubilee and Oyster bracelets",
    image: "/images/watches/photo/rolex-datejust-36.jpg",
    imageAlt: "Photograph of a two-tone Rolex Datejust II 116334 with a blue dial",
    dark: true,
  },
  {
    slug: "tissot",
    name: "Tissot",
    origin: "Switzerland",
    discipline: "Swiss watchmaking",
    intro:
      "Swiss watchmaking with a democratic spirit — refined design and mechanical credibility, made approachable.",
    longIntro:
      "Tissot occupies a particular place in Swiss watchmaking: a long heritage, a broad canvas and an instinct for making good design accessible. Its classic dress watches carry traditional codes, while its steel sports pieces bring a sharper, more contemporary edge. The two Tissot watches here show that range.",
    signature: "Traditional Swiss dress · Contemporary steel sports",
    image: "/images/watches/photo/tissot-pr-100.jpg",
    imageAlt: "Photograph of a Tissot chronograph with a black dial and steel bracelet",
  },
  {
    slug: "titan",
    name: "Titan",
    origin: "India",
    discipline: "Indian watchmaking",
    intro:
      "An Indian watchmaker with a familiar place in daily life, moving easily between celebration, work and everyday wear.",
    longIntro:
      "Few names are as woven into Indian watch retail as Titan. The brand's range spans slim dress watches, gold-toned bracelets and practical everyday pieces with an instinct for local taste and occasion. Our selection pairs a gold-tone Sonata dress watch with a bold Octane chronograph.",
    signature: "Slim dress watches · Gold-toned bracelets · Indian retail familiarity",
    image: "/images/watches/photo/titan-regalia.jpg",
    imageAlt: "Photograph of a gold-tone Titan Sonata quartz watch",
  },
  {
    slug: "seiko",
    name: "Seiko",
    origin: "Japan",
    discipline: "Japanese watchmaking",
    intro:
      "Japanese watchmaking with a deep craft tradition, from quietly beautiful dials to dependable tool watches.",
    longIntro:
      "Seiko's world is one of contrasts: a cocktail-bar dial that changes with the light, or a robust diver built for real use. Both come from the same culture of practical craftsmanship. The Seiko piece here is a 1970s 6309 diver: a cushion case, a black dial and a rubber strap.",
    signature: "Dial craft · In-house movements · Practical tool watches",
    image: "/images/watches/photo/seiko-presage-cocktail-time.jpg",
    imageAlt: "Photograph of a Seiko 6309-7040 dive watch with a black dial and rubber strap",
    dark: true,
  },
  {
    slug: "rado",
    name: "Rado",
    origin: "Switzerland",
    discipline: "Swiss watchmaking",
    intro:
      "A Swiss house known for material innovation and sculptural, design-led watchmaking.",
    longIntro:
      "Rado has never been afraid of shape or surface. Its work explores ceramics, metallurgy and unusual finishes, producing watches that feel architectural on the wrist. The selection here pairs a black-and-rose-gold HyperChrome chronograph with a slim ceramic True Thinline.",
    signature: "Ceramic cases · Sculptural shapes · Material research",
    image: "/images/watches/photo/rado-captain-cook.jpg",
    imageAlt: "Photograph of a Rado HyperChrome chronograph with a black dial and rose-gold accents",
  },
  {
    slug: "omega",
    name: "Omega",
    origin: "Switzerland",
    discipline: "Swiss watchmaking",
    intro:
      "Swiss precision with a spirit of exploration, carried by clean design and technical ambition.",
    longIntro:
      "Omega's watches move between elegance and adventure. A dive watch can be as resolved as a dress watch; a dress watch can carry the same sense of purpose. The piece shown here is a rose-gold-tone Constellation with a light champagne dial and a brown leather strap.",
    signature: "Dive heritage · Refined dress design · Technical precision",
    image: "/images/watches/photo/omega-constellation.jpg",
    imageAlt: "Photograph of a rose-gold Omega Constellation with a light champagne dial and brown leather strap",
    dark: true,
  },
  {
    slug: "longines",
    name: "Longines",
    origin: "Switzerland",
    discipline: "Swiss watchmaking",
    intro:
      "Elegant Swiss watchmaking with a long heritage in classic proportions and understated refinement.",
    longIntro:
      "Longines has built its reputation on balance: a classic dial, a well-judged case, hands that do exactly what they should. The house's dress watches feel connected to a long tradition, pairing refined dials with balanced, understated cases. The Master Collection piece here is a study in that poise.",
    signature: "Classic proportions · Elegant dials · Understated finish",
    image: "/images/watches/photo/longines-master-collection.jpg",
    imageAlt: "Photograph of a Longines Master Collection automatic watch with a silver-white dial and brown leather strap",
  },
  {
    slug: "casio",
    name: "Casio",
    origin: "Japan",
    discipline: "Japanese timekeeping",
    intro:
      "Japanese timekeeping shaped by function, reliability and a democratic approach to design.",
    longIntro:
      "Casio's watches are honest objects. They tell time, they last, and many of them have become design icons in their own right. The Edifice piece here shows the brand's sportier side: a black-and-blue chronograph with a layered dial and a steel bracelet.",
    signature: "Digital icons · Practical chronographs · Everyday reliability",
    image: "/images/watches/photo/casio-edifice.jpg",
    imageAlt: "Photograph of a Casio Edifice ERA-300DB chronograph with a black and blue dial",
  },
];

export function getBrand(slug: string): Brand | undefined {
  return brands.find((brand) => brand.slug === slug);
}
