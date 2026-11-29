import { Archivo } from "next/font/google";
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
import { apiBase } from "@/lib/tenant";
import "./globals.css";

// Variable Archivo with its width axis: wide for display, normal for reading.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export async function generateMetadata() {
  const store = await getStorefront();
  return {
    title: {
      default: `${store.name} | Sneakers in your size, paid with M-Pesa`,
      template: `%s | ${store.name}`,
    },
    description: "Nike and Adidas pairs listed by EU size. Pay with M-Pesa on your phone.",
    // Uploaded icon, else one cut from the uploaded symbol, else drawn from the logo style.
    icons: { icon: store.faviconUrl || store.logo.iconUrl || "/brand-icon" },
  };
}

export default async function RootLayout({ children }) {
  const [store, api] = await Promise.all([getStorefront(), apiBase()]);

  return (
    <ClerkProvider>
      <html lang="en" className={archivo.variable}>
        <body className="flex min-h-full flex-col font-sans">
          <a
            href="#main"
            className="sr-only z-[60] bg-box px-4 py-2 font-bold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          >
            Skip to content
          </a>
          <ToastProvider />
          <StoreHydrator />
          {/* Everything below reads this shop's rules and API from context. */}
          <ShopSettings maxPerOrder={store.catalog.maxPerOrder} delivery={store.delivery} apiBase={api}>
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
