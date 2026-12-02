"use client";
import { useEffect, useState } from "react";

/** False on the server and the first browser render, then true: for state the server can't know (bag, saved items). */
export default function useIsMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
