"use client";

import Link from "next/link";
import { Heart } from "lucide-react";

import { CountBadge, headerIconClass } from "@/components/ui/header-icon";
import useIsMounted from "@/hooks/use-is-mounted";
import usePagePath from "@/hooks/use-page-path";
import useSaved, { selectSavedCount } from "@/hooks/use-saved";
import { useWords } from "@/hooks/use-template";
import { cn } from "@/lib/utils";

/**
 * Header link to the Saved page: a plain heart with the count as a badge. On
 * the Saved page the heart fills and an accent bar sits on the header's bottom
 * edge. Hidden under 360px, where it would squeeze the shop's logo away; the
 * phone menu links to Saved too (mobile-menu-dialog.jsx).
 */
const NavbarSaved = () => {
  const w = useWords();
  const mounted = useIsMounted();
  const count = useSaved(selectSavedCount);
  const here = usePagePath() === "/saved";
  const shown = mounted ? count : 0;

  return (
    <Link
      href="/saved"
      prefetch={false}
      aria-current={here ? "page" : undefined}
      aria-label={`Saved, ${w.count(shown)}`}
      className={cn(headerIconClass, "max-[359px]:hidden")}
    >
      <Heart size={22} strokeWidth={2} fill={here ? "currentColor" : "none"} aria-hidden="true" />
      <CountBadge count={shown} />
      {here && <span aria-hidden="true" className="absolute -bottom-2.5 inset-x-1 h-1 bg-box" />}
    </Link>
  );
};

export default NavbarSaved;
