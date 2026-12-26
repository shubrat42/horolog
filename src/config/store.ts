/**
 * HOROLOG — central store configuration.
 * Change this file to re-brand the entire site for a real retailer.
 * Placeholders are intentionally obvious and must be replaced before launch.
 */
export const storeConfig = {
  siteUrl: "https://horolog-six.vercel.app",
  storeName: "HOROLOG",
  wordmark: "HOROLOG",
  tagline: "Every second has a story.",
  description:
    "A premium multi-brand watch retail experience. Curated timepieces, considered service and a quieter way to discover watchmaking.",
  demoNotice:
    "HOROLOG is a concept retail identity and frontend demonstration. It is not affiliated with, authorised by, or endorsed by any watch brand shown. Products, prices and specifications are illustrative sample data.",
  shortDemoNotice:
    "Concept showcase · Brands and products are illustrative, not official listings.",

  logo: {
    monogram: "H",
    rest: "OROLOG",
  },

  contact: {
    phone: "+91 XXXXX XXXXX",
    phoneHref: "tel:+91XXXXXXXXXX",
    email: "enquiries@horolog.example",
    emailHref: "mailto:enquiries@horolog.example",
    addressLine1: "[Boutique address placeholder]",
    addressLine2: "[Street and landmark placeholder]",
    city: "[City], [State] [PIN]",
    country: "India",
    addressNote: "Replace with the retailer's registered boutique address.",
  },

  businessHours: [
    { days: "Monday – Saturday", hours: "10:30 – 19:30" },
    { days: "Sunday", hours: "By appointment" },
  ],
  hoursNote: "Placeholder hours. Confirm before publishing.",

  socialLinks: [
    { label: "Instagram", href: "https://www.instagram.com/", handle: "@placeholder" },
    { label: "Pinterest", href: "https://www.pinterest.com/", handle: "/placeholder" },
    { label: "YouTube", href: "https://www.youtube.com/", handle: "@placeholder" },
  ],
  socialNote: "Placeholder profile links. Replace with the retailer's accounts.",

  navigation: [
    { label: "Collections", href: "/collections" },
    { label: "Brands", href: "/brands" },
    { label: "Our Story", href: "/about" },
  ],

  secondaryNavigation: [
    { label: "All Watches", href: "/watches" },
    { label: "The Collector's Edit", href: "/watches?sort=featured" },
    { label: "Visit the Boutique", href: "/contact" },
  ],

  home: {
    hero: {
      eyebrow: "Fine watch retail · India",
      headline: "TIMELESS BY DESIGN.",
      supporting:
        "Discover exceptional timepieces from some of the world's most respected watchmakers.",
      primaryCta: { label: "EXPLORE COLLECTION", href: "/watches" },
      secondaryCta: { label: "DISCOVER OUR WORLD", href: "/about" },
    },
    intro: {
      eyebrow: "The HOROLOG view",
      headline: "A LEGACY IN EVERY DETAIL.",
      copy: "Timepieces are more than instruments of measurement. They represent craftsmanship, precision and the moments that define us.",
      body: "HOROLOG brings together a considered selection of watchmakers — those who shape decades of design into a single, quietly extraordinary object.",
      cta: { label: "Explore our story", href: "/about" },
    },
    anatomy: {
      eyebrow: "Chapter 03 · Inside the object",
      headline: "THE ANATOMY OF TIME.",
      supporting: "Every movement has a purpose. Every component has a place.",
      note: "Scroll slowly to separate the watch. Scroll back to bring it together again.",
    },
    brands: {
      eyebrow: "The world of watchmaking",
      headline: "THE NAMES THAT DEFINE TIME.",
      copy: "Eight houses, eight distinct ideas of precision. Begin with the name you know, then discover the craft behind it.",
    },
    collections: {
      eyebrow: "Curated collections",
      headline: "CURATED FOR EVERY MOMENT.",
    },
    craftsmanship: {
      eyebrow: "Craftsmanship",
      headline: "BEHIND EVERY SECOND.",
      copy: "The finished watch is only the last chapter. Before it, there are hundreds of small decisions: a brushed bevel, a polished screw, a gear train brought to life by a steady hand.",
    },
    featured: {
      eyebrow: "The Collector's Edit",
      headline: "A STUDY IN TIMELESS DESIGN.",
      copy: "A considered selection from the HOROLOG catalogue. Each piece is shown as an illustrative concept, chosen for the clarity of its design rather than the noise around it.",
    },
    closing: {
      eyebrow: "Visit HOROLOG",
      headline: "TIME, WELL SPENT.",
      copy: "A watch is best understood in person. Sit with a piece, feel its weight and take your time. Our advisors are here to help you find the one that belongs to you.",
    },
  },

  brandList: [
    "rolex",
    "tissot",
    "titan",
    "seiko",
    "rado",
    "omega",
    "longines",
    "casio",
  ],

  featuredCollections: [
    "the-classics",
    "modern-icons",
    "automatic-masterpieces",
    "everyday-elegance",
  ],

  /** Theme tokens are injected as CSS custom properties in app/layout.tsx. */
  themeSettings: {
    warmIvory: "#F4F0E8",
    pureWhite: "#FFFFFF",
    deepCharcoal: "#151515",
    softBlack: "#202020",
    champagneGold: "#B99A62",
    mutedGold: "#C8B28C",
    stoneBeige: "#D9D1C3",
    secondaryText: "#77736C",
    subtleBorder: "#E4DED3",
    displayFont: "var(--font-serif)",
    bodyFont: "var(--font-sans)",
  },
} as const;

export type StoreConfig = typeof storeConfig;
