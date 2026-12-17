import { sanitizeImageSrc } from "../catalog/format";
import { sanitizeStorefrontHref } from "../config/storefront-config";
import {
  SUPPORTED_HOMEPAGE_SECTION_TYPES,
  type HeroBannerConfig,
  type HomepageConfig,
  type HomepageLayoutVariant,
  type HomepageSectionConfig,
  type HomepageSectionType,
} from "./types";

const SUPPORTED_TYPE_SET: ReadonlySet<string> = new Set(
  SUPPORTED_HOMEPAGE_SECTION_TYPES,
);
const ALLOWED_LAYOUTS: ReadonlySet<HomepageLayoutVariant> = new Set([
  "carousel",
  "grid",
  "horizontal",
  "banner",
]);

function isSupportedSectionType(value: unknown): value is HomepageSectionType {
  return typeof value === "string" && SUPPORTED_TYPE_SET.has(value);
}

function sanitizeBanner(banner: HeroBannerConfig): HeroBannerConfig {
  return {
    ...banner,
    ctaHref: sanitizeStorefrontHref(banner.ctaHref),
    desktopImage: {
      ...banner.desktopImage,
      src: sanitizeImageSrc(banner.desktopImage.src),
    },
    mobileImage: {
      ...banner.mobileImage,
      src: sanitizeImageSrc(banner.mobileImage.src),
    },
  };
}

export function validateHomepageSections(
  rawSections: ReadonlyArray<HomepageSectionConfig>,
): HomepageSectionConfig[] {
  const seenIds = new Set<string>();
  const valid: HomepageSectionConfig[] = [];

  for (const section of rawSections) {
    if (!section || typeof section.id !== "string") continue;
    const id = section.id.trim();
    if (!id || seenIds.has(id)) continue;
    if (!section.enabled) continue;
    if (!isSupportedSectionType(section.type)) continue;

    seenIds.add(id);

    const layoutVariant = ALLOWED_LAYOUTS.has(section.layoutVariant)
      ? section.layoutVariant
      : "horizontal";
    const itemLimit =
      typeof section.itemLimit === "number" &&
      Number.isFinite(section.itemLimit)
        ? Math.min(24, Math.max(1, Math.floor(section.itemLimit)))
        : 8;
    const order =
      typeof section.order === "number" && Number.isFinite(section.order)
        ? section.order
        : 999;

    valid.push({
      ...section,
      id,
      layoutVariant,
      itemLimit,
      order,
      viewAllHref: sanitizeStorefrontHref(section.viewAllHref),
    });
  }

  return valid.sort((a, b) => a.order - b.order);
}

export function validateHomepageConfig(raw: HomepageConfig): HomepageConfig {
  return {
    ...raw,
    heroAutoplayMs:
      typeof raw.heroAutoplayMs === "number" && raw.heroAutoplayMs >= 3000
        ? Math.min(15_000, raw.heroAutoplayMs)
        : 6000,
    banners: raw.banners.map(sanitizeBanner),
    promoBanner: raw.promoBanner ? sanitizeBanner(raw.promoBanner) : undefined,
    sections: validateHomepageSections(raw.sections),
  };
}
