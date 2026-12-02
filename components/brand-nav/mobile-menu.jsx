"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import PropTypes from "prop-types";

import { BrandShape } from "@/components/brand-nav/brand-panel";
import useLazyOpen from "@/hooks/use-lazy-open";

const loadDialog = () => import("@/components/brand-nav/mobile-menu-dialog");
const MobileMenuDialog = dynamic(loadDialog, { ssr: false });

/** Phone and tablet menu button. The menu's code loads on touch, hover or focus, or on first open. */
const MobileMenu = ({ brands, store, signedIn }) => {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { mounted, prefetch } = useLazyOpen(open, loadDialog);
  const close = () => setOpen(false);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        onPointerEnter={prefetch}
        onFocus={prefetch}
        onTouchStart={prefetch}
        aria-label="Open menu"
        className="-ml-2 flex h-11 w-11 shrink-0 items-center justify-center lg:hidden"
      >
        <Menu size={24} aria-hidden="true" />
      </button>
      {mounted && <MobileMenuDialog open={open} onClose={close} brands={brands} store={store} signedIn={signedIn} />}
    </>
  );
};

MobileMenu.propTypes = {
  brands: PropTypes.arrayOf(BrandShape).isRequired,
  store: PropTypes.object.isRequired,
  signedIn: PropTypes.bool,
};

export default MobileMenu;
