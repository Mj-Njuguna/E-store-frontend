"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart } from "lucide-react";

import useIsMounted from "@/hooks/use-is-mounted";
import useSaved, { selectSavedCount } from "@/hooks/use-saved";
import { useWords } from "@/hooks/use-template";
import { cn } from "@/lib/utils";

/**
 * Header link to the Saved page with the count. Outlined, so the bag stays the
 * strongest button; box orange while on the Saved page. From tablet width up:
 * on phones it would squeeze the shop's logo away, so phones reach Saved from
 * the menu (mobile-menu-dialog.jsx), which shows the count too.
 */
const NavbarSaved = () => {
  const w = useWords();
  const mounted = useIsMounted();
  const count = useSaved(selectSavedCount);
  const here = usePathname() === "/saved";
  const shown = mounted ? count : 0;

  return (
    <Link
      href="/saved"
      prefetch={false}
      aria-current={here ? "page" : undefined}
      aria-label={`Saved, ${w.count(shown)}`}
      className={cn(
        "hidden h-10 items-center gap-2 border border-ink px-3 transition-colors sm:flex",
        here ? "bg-box text-on-box" : "bg-paper hover:bg-box hover:text-on-box"
      )}
    >
      <Heart size={18} fill={here ? "currentColor" : "none"} aria-hidden="true" />
      <span className="tabular min-w-[1ch] text-sm font-bold">{shown}</span>
    </Link>
  );
};

export default NavbarSaved;
