/**
 * Store-wide settings the admin controls: branding, home page, catalog, announcement.
 * Falls back to defaults if the backend is unreachable or predates /storefront.
 */
import { normalizeLogo } from "@/lib/logo";
import { apiFor } from "@/lib/tenant";
import { FALLBACK_TEMPLATE, normalizeTemplate } from "@/lib/templates";


export const DEFAULT_STOREFRONT = {
  name: "E-Shop",
  /** What kind of shop (words, sizes, label, look); see lib/templates.js. */
  template: FALLBACK_TEMPLATE,
  logoUrl: "",
  faviconUrl: "",
  logo: normalizeLogo({}, "E-Shop"),
  hero: { title: "", text: "" },
  sections: ["size", "brands", "pay"],
  catalog: { defaultSort: "featured", pageSize: 12, showSoldOut: false, maxPerOrder: 2 },
  announcement: { enabled: false, text: "", link: "" },
  /** Each is null or { display, href }; hours and location are text. */
  contact: { whatsapp: null, hours: "", phone: null, email: null, instagram: null, tiktok: null, location: "" },
  /** Help pages the store has written: [{ slug, title }]. */
  policies: [],
  /** Delivery options at checkout; empty = no delivery step. */
  delivery: [],
};

/** The hero when the owner hasn't written one: the template's. */
export const heroDefaults = (template) => ({ title: template.home.heroTitle, text: template.home.heroText });

/** @param {string} storeId The shop (from params.store) */
const getStorefront = async (storeId) => {
  try {
    const res = await fetch(`${apiFor(storeId)}/storefront`, { next: { revalidate: 60, tags: ["storefront"] } });
    if (!res.ok) return DEFAULT_STOREFRONT;
    const data = await res.json();
    const name = data.name || DEFAULT_STOREFRONT.name;
    return {
      ...DEFAULT_STOREFRONT,
      ...data,
      name,
      template: normalizeTemplate(data.template),
      logo: normalizeLogo(data, name),
      hero: { ...DEFAULT_STOREFRONT.hero, ...(data.hero ?? {}) },
      catalog: { ...DEFAULT_STOREFRONT.catalog, ...(data.catalog ?? {}) },
      announcement: { ...DEFAULT_STOREFRONT.announcement, ...(data.announcement ?? {}) },
      sections: Array.isArray(data.sections) ? data.sections : DEFAULT_STOREFRONT.sections,
      contact: { ...DEFAULT_STOREFRONT.contact, ...(data.contact ?? {}) },
      policies: Array.isArray(data.policies) ? data.policies : [],
      delivery: Array.isArray(data.delivery) ? data.delivery : [],
    };
  } catch {
    return DEFAULT_STOREFRONT;
  }
};

export default getStorefront;
