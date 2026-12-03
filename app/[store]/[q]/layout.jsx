import { Archivo, Bricolage_Grotesque, Fraunces, Syne, Unbounded } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";

import NavbarServer from "@/components/navbar-server";
import Footer from "@/components/footer";
import AuthCheck from "@/components/auth-check";
import SavedSync from "@/components/saved-sync";
import RouterFreshness from "@/components/router-freshness";
import CartDrawer from "@/components/cart-drawer";
import AnnouncementBar from "@/components/announcement-bar";
import ToastProvider from "@/providers/toast-provider";
import StoreHydrator from "@/providers/store-hydrator";
import ShopSettings from "@/providers/shop-settings";
import getStorefront from "@/actions/get-storefront";
import { tabIconUrl } from "@/lib/brand-icon";
import { apiFor } from "@/lib/tenant";
import { pageParams } from "@/lib/page-params";
import { themeVars } from "@/lib/templates";
import "@/app/globals.css";

// Variable Archivo with its width axis: wide for display, normal for reading.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

// Clothing's display face. Only downloaded on shops whose template uses it.
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
  preload: false,
});

// Fonts a shop can pick on its Theme page. Not preloaded: a page only downloads the one it uses.
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", preload: false });
const syne = Syne({ subsets: ["latin"], variable: "--font-syne", display: "swap", preload: false });
const unbounded = Unbounded({ subsets: ["latin"], variable: "--font-unbounded", display: "swap", preload: false });

// Archivo's wide headings fall back to a width-matched stand-in, not the normal-width one
// next/font makes, so they don't re-wrap when the font arrives (see globals.css).
const ARCHIVO = archivo.style.fontFamily.split(",")[0].trim();
const ARCHIVO_WIDE = {
  "--font-display-wide": `${ARCHIVO}, "Archivo Wide Fallback"`,
  "--font-display-extra": `${ARCHIVO}, "Archivo Extra Fallback"`,
};

const DISPLAY_FONTS = {
  archivo: "var(--font-archivo)",
  bricolage: "var(--font-bricolage)",
  fraunces: "var(--font-fraunces)",
  syne: "var(--font-syne)",
  unbounded: "var(--font-unbounded)",
};

// Pages render on first visit and are then cached (ISR); none are built ahead.
export async function generateStaticParams() {
  return [];
}

/**
 * @param {Object} props
 * @param {Promise<{ store: string }>} props.params URL parameters (a Promise in Next.js 15)
 */
export async function generateMetadata({ params }) {
  const { storeId } = await pageParams(params);
  const store = await getStorefront(storeId);
  return {
    title: {
      default: `${store.name} | ${store.template.meta.tagline}`,
      template: `%s | ${store.name}`,
    },
    description: store.template.meta.description,
    // Uploaded icon, else one cut from the uploaded symbol, else drawn from the logo style.
    icons: { icon: tabIconUrl(storeId, store) },
  };
}

/**
 * The root layout. The middleware rewrites every visit to /<storeId>/<query>/<path>
 * (see middleware.js and lib/route-query.js), so the shop comes from the URL and
 * pages can be cached per shop. Nothing here may read headers, cookies or the
 * sign-in on the server: that would make every page render per request again.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children
 * @param {Promise<{ store: string }>} props.params URL parameters (a Promise in Next.js 15)
 */
export default async function RootLayout({ children, params }) {
  const { storeId } = await pageParams(params);
  const store = await getStorefront(storeId);
  const api = apiFor(storeId);
  const displayFont = DISPLAY_FONTS[store.template.theme.font] ? store.template.theme.font : "archivo";

  return (
    <ClerkProvider>
      <html
        lang="en"
        className={`${archivo.variable} ${bricolage.variable} ${fraunces.variable} ${syne.variable} ${unbounded.variable}`}
        data-template={store.template.id}
        data-corners={store.template.theme.corners}
        // Which shop this page is for: the bag is saved per shop (lib/cart-storage.js).
        data-store={storeId}
        style={{ ...themeVars(store.template), "--font-display": DISPLAY_FONTS[displayFont], ...(displayFont === "archivo" ? ARCHIVO_WIDE : {}) }}
      >
        <body className="flex min-h-full flex-col font-sans">
          <a
            href="#main"
            className="sr-only z-[60] bg-box px-4 py-2 font-bold text-on-box focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          >
            Skip to content
          </a>
          <ToastProvider />
          <StoreHydrator />
          {/* Everything below reads this shop's rules and API from context. */}
          <ShopSettings maxPerOrder={store.catalog.maxPerOrder} delivery={store.delivery} apiBase={api} template={store.template}>
            <AuthCheck />
            <SavedSync />
            <RouterFreshness />
            <AnnouncementBar announcement={store.announcement} />
            <NavbarServer store={store} storeId={storeId} />
            <main id="main" className="flex-1">
              {children}
            </main>
            <CartDrawer />
            <Footer store={store} />
          </ShopSettings>
        </body>
      </html>
    </ClerkProvider>
  );
}
