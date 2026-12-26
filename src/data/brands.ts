import type { Brand } from "@/types/brand";

/**
 * Brand names are used only to identify the watchmakers represented in the
 * concept portfolio. The summaries below are short editorial overviews, not
 * manufacturer copy or partnership claims. No manufacturer logos are used.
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
      "Rolex has shaped the language of the modern wristwatch — from the fluted bezel and Jubilee bracelet to the dive watch as we know it. The house's designs reward a second look: proportion, finish and a certain quiet confidence. In this concept portfolio, the Rolex selection focuses on two archetypes, a two-tone dress watch and a steel dive watch.",
    signature: "Fluted bezels · Oyster case · Jubilee and Oyster bracelets",
    image: "/images/watches/rolex-datejust-36.jpg",
    imageAlt: "Illustrative two-tone dress watch concept associated with Rolex",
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
      "Tissot occupies a particular place in Swiss watchmaking: a long heritage, a broad canvas and an instinct for making good design accessible. Its classic dress watches carry traditional codes, while its steel sports pieces bring a sharper, more contemporary edge. The two concepts here show that range.",
    signature: "Traditional Swiss dress · Contemporary steel sports",
    image: "/images/watches/tissot-pr-100.jpg",
    imageAlt: "Illustrative black steel watch concept associated with Tissot",
  },
  {
    slug: "titan",
    name: "Titan",
    origin: "India",
    discipline: "Indian watchmaking",
    intro:
      "An Indian watchmaker with a familiar place in daily life, moving easily between celebration, work and everyday wear.",
    longIntro:
      "Few names are as woven into Indian watch retail as Titan. The brand's range spans slim dress watches, gold-toned bracelets and practical everyday pieces with an instinct for local taste and occasion. Our selection highlights two quieter expressions: a slim rose-gold dress watch and a light, minimal everyday piece.",
    signature: "Slim dress watches · Gold-toned bracelets · Indian retail familiarity",
    image: "/images/watches/titan-regalia.jpg",
    imageAlt: "Illustrative slim dress watch concept associated with Titan",
  },
  {
    slug: "seiko",
    name: "Seiko",
    origin: "Japan",
    discipline: "Japanese watchmaking",
    intro:
      "Japanese watchmaking with a deep craft tradition, from quietly beautiful dials to dependable tool watches.",
    longIntro:
      "Seiko's world is one of contrasts: a cocktail-bar dial that changes with the light, or a robust diver built for real use. Both come from the same culture of practical craftsmanship. The concept piece here focuses on the first: a warm, expressive dial made for the evening.",
    signature: "Dial craft · In-house movements · Practical tool watches",
    image: "/images/watches/seiko-presage-cocktail-time.jpg",
    imageAlt: "Illustrative dress watch with a textured dial concept associated with Seiko",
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
      "Rado has never been afraid of shape or surface. Its work explores ceramics, metallurgy and unusual finishes, producing watches that feel architectural on the wrist. The selection here pairs a vintage-inspired dive watch with a dark ceramic dress piece, showing the brand's twin instincts for heritage and forward design.",
    signature: "Ceramic cases · Sculptural shapes · Material research",
    image: "/images/watches/rado-captain-cook.jpg",
    imageAlt: "Illustrative blue-dial sports watch concept associated with Rado",
  },
  {
    slug: "omega",
    name: "Omega",
    origin: "Switzerland",
    discipline: "Swiss watchmaking",
    intro:
      "Swiss precision with a spirit of exploration, carried by clean design and technical ambition.",
    longIntro:
      "Omega's watches move between elegance and adventure. A dive watch can be as resolved as a dress watch; a dress watch can carry the same sense of purpose. The concept piece in this portfolio focuses on the dress side: a champagne dial, a slim steel-and-rose-gold case and a dark leather strap.",
    signature: "Dive heritage · Refined dress design · Technical precision",
    image: "/images/watches/omega-constellation.jpg",
    imageAlt: "Illustrative champagne-dial dress watch concept associated with Omega",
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
      "Longines has built its reputation on balance: a classic dial, a well-judged case, hands that do exactly what they should. The house's dress watches feel connected to a long tradition, pairing refined dials with balanced, understated cases. The Master Collection concept here is a study in that poise.",
    signature: "Classic proportions · Elegant dials · Understated finish",
    image: "/images/watches/longines-master-collection.jpg",
    imageAlt: "Illustrative silver-dial dress watch concept associated with Longines",
  },
  {
    slug: "casio",
    name: "Casio",
    origin: "Japan",
    discipline: "Japanese timekeeping",
    intro:
      "Japanese timekeeping shaped by function, reliability and a democratic approach to design.",
    longIntro:
      "Casio's watches are honest objects. They tell time, they last, and many of them have become design icons in their own right. The Edifice concept here focuses on the brand's sportier side: a black chronograph with a graphic dial and a practical rubber strap.",
    signature: "Digital icons · Practical chronographs · Everyday reliability",
    image: "/images/watches/casio-edifice.jpg",
    imageAlt: "Illustrative black sports chronograph concept associated with Casio",
  },
];

export function getBrand(slug: string): Brand | undefined {
  return brands.find((brand) => brand.slug === slug);
}
