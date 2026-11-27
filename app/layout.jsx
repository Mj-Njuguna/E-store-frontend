import { Archivo } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";

import NavbarServer from "@/components/navbar-server";
import Footer from "@/components/footer";
import AuthCheck from "@/components/auth-check";
import CartDrawer from "@/components/cart-drawer";
import ToastProvider from "@/providers/toast-provider";
import StoreHydrator from "@/providers/store-hydrator";
import "./globals.css";

// Variable Archivo with its width axis: wide for display, normal for reading.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata = {
  title: {
    default: "E-Shop | Sneakers in your size, paid with M-Pesa",
    template: "%s | E-Shop",
  },
  description: "Nike and Adidas pairs listed by EU size. Pay with M-Pesa on your phone.",
};

export default function RootLayout({ children }) {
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
          <AuthCheck />
          <NavbarServer />
          <main id="main" className="flex-1">
            {children}
          </main>
          <CartDrawer />
          <Footer />
        </body>
      </html>
    </ClerkProvider>
  );
}
