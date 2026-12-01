import { Archivo, Bricolage_Grotesque, Fraunces, Syne, Unbounded } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";

import NavbarServer from "@/components/navbar-server";
import Footer from "@/components/footer";
import AuthCheck from "@/components/auth-check";
import CartDrawer from "@/components/cart-drawer";
import AnnouncementBar from "@/components/announcement-bar";
import ToastProvider from "@/providers/toast-provider";
import StoreHydrator from "@/providers/store-hydrator";
import ShopSettings from "@/providers/shop-settings";
import getStorefront from "@/actions/get-storefront";
import { apiBase, getStoreId } from "@/lib/tenant";
import { themeVars } from "@/lib/templates";
import "./globals.css";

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

const DISPLAY_FONTS = {
  archivo: "var(--font-archivo)",
  bricolage: "var(--font-bricolage)",
  fraunces: "var(--font-fraunces)",
  syne: "var(--font-syne)",
  unbounded: "var(--font-unbounded)",
};

export async function generateMetadata() {
  const store = await getStorefront();
  return {
    title: {
      default: `${store.name} | ${store.template.meta.tagline}`,
      template: `%s | ${store.name}`,
    },
    description: store.template.meta.description,
    // Uploaded icon, else one cut from the uploaded symbol, else drawn from the logo style.
    icons: { icon: store.faviconUrl || store.logo.iconUrl || "/brand-icon" },
  };
}

export default async function RootLayout({ children }) {
  const [store, api, storeId] = await Promise.all([getStorefront(), apiBase(), getStoreId()]);

  return (
    <ClerkProvider>
      <html
        lang="en"
        className={`${archivo.variable} ${bricolage.variable} ${fraunces.variable} ${syne.variable} ${unbounded.variable}`}
        data-template={store.template.id}
        data-corners={store.template.theme.corners}
        // Which shop this page is for: the bag is saved per shop (lib/cart-storage.js).
        data-store={storeId}
        style={{ ...themeVars(store.template), "--font-display": DISPLAY_FONTS[store.template.theme.font] ?? DISPLAY_FONTS.archivo }}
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
            <AnnouncementBar announcement={store.announcement} />
            <NavbarServer store={store} />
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
