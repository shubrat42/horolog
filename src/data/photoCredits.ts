/**
 * Photograph credits for the real-watch imagery on HOROLOG.
 *
 * Product, collection and editorial photographs come from two sources:
 *  - Flickr photographers who publish under a Creative Commons licence or the
 *    Public Domain Mark (CC BY 2.0, CC BY-SA 2.0 / 3.0 / 4.0, PDM 1.0).
 *  - Wikimedia Commons contributors under Creative Commons licences.
 *
 * Images were cropped and resized for the site; no other edits were made.
 * The craftsmanship stills, the Automatic Masterpieces collection image and
 * the hero/anatomy posters are original HOROLOG 3D renders, not photographs.
 */
export interface PhotoCredit {
  author: string;
  license: string;
  licenseUrl: string;
  source: "Flickr" | "Wikimedia Commons" | "HOROLOG original";
  sourceUrl: string;
}

const CC_BY_2 = "https://creativecommons.org/licenses/by/2.0/";
const CC_BY_SA_2 = "https://creativecommons.org/licenses/by-sa/2.0/";
const CC_BY_SA_3 = "https://creativecommons.org/licenses/by-sa/3.0/";
const CC_BY_SA_4 = "https://creativecommons.org/licenses/by-sa/4.0/";
const PDM_1 = "https://creativecommons.org/publicdomain/mark/1.0/";

const johnson = (id: number | string, license: "PDM" = "PDM"): PhotoCredit => ({
  author: "Johnson Watch",
  license: "Public Domain Mark 1.0",
  licenseUrl: PDM_1,
  source: "Flickr",
  sourceUrl: `https://www.flickr.com/photos/johnsonwatchco/${id}/`,
});

/** Keyed by watch slug. */
export const watchPhotoCredits: Record<string, PhotoCredit> = {
  "rolex-datejust-36": {
    author: "hypo.physe",
    license: "CC BY-SA 2.0",
    licenseUrl: CC_BY_SA_2,
    source: "Flickr",
    sourceUrl: "https://www.flickr.com/photos/hypophyse/4788440734/",
  },
  "rolex-submariner-date": {
    author: "hypo.physe",
    license: "CC BY-SA 2.0",
    licenseUrl: CC_BY_SA_2,
    source: "Flickr",
    sourceUrl: "https://www.flickr.com/photos/hypophyse/3909708617/",
  },
  "omega-constellation": johnson(38326420916),
  "longines-master-collection": {
    author: "Nghị Trần",
    license: "CC BY 2.0",
    licenseUrl: CC_BY_2,
    source: "Flickr",
    sourceUrl: "https://www.flickr.com/photos/b3kool/1400338145/",
  },
  "tissot-le-locle": {
    author: "sedu riku",
    license: "Public Domain Mark 1.0",
    licenseUrl: PDM_1,
    source: "Flickr",
    sourceUrl: "https://www.flickr.com/photos/185966777@N03/49205103111/",
  },
  "tissot-pr-100": johnson(33868198564),
  "rado-captain-cook": johnson(35091343912),
  "rado-true-round": johnson(35091343792),
  "seiko-presage-cocktail-time": {
    author: "Duc Ly",
    license: "CC BY-SA 2.0",
    licenseUrl: CC_BY_SA_2,
    source: "Flickr",
    sourceUrl: "https://www.flickr.com/photos/ducly/3596355088/",
  },
  "titan-regalia": {
    author: "Joydeep",
    license: "CC BY-SA 3.0",
    licenseUrl: CC_BY_SA_3,
    source: "Wikimedia Commons",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Sonata_wrist_watch.jpg",
  },
  "titan-stellar": {
    author: "KuwarOnline",
    license: "CC BY-SA 3.0",
    licenseUrl: CC_BY_SA_3,
    source: "Wikimedia Commons",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Titan_Octane_Series_Watch.jpg",
  },
  "casio-edifice": johnson(34548714602),
};

/** Keyed by collection slug. */
export const collectionPhotoCredits: Record<string, PhotoCredit> = {
  "the-classics": watchPhotoCredits["tissot-le-locle"],
  "modern-icons": johnson(34447947603),
  "everyday-elegance": {
    author: "Joydeep",
    license: "CC BY-SA 3.0",
    licenseUrl: CC_BY_SA_3,
    source: "Wikimedia Commons",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:TITAN_watch.jpg",
  },
  "automatic-masterpieces": {
    author: "HOROLOG",
    license: "Original 3D render",
    licenseUrl: "",
    source: "HOROLOG original",
    sourceUrl: "",
  },
};

export const editorialPhotoCredits = {
  intro: johnson(37109994990),
  boutique: {
    author: "Wikimedia Commons contributor",
    license: "CC BY-SA 4.0",
    licenseUrl: CC_BY_SA_4,
    source: "Wikimedia Commons" as const,
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Philip_Stein_Group_GmbH_watch_store_23_January_2025_Philippines_interiorH.jpg",
  } satisfies PhotoCredit,
};

export function creditLine(credit: PhotoCredit): string {
  return `${credit.author} · ${credit.license} · ${credit.source}`;
}
