import { notFound } from "next/navigation";

/** Any address no page matches: the shop's own "not here" page, with a 404 status. */
export default function Missing() {
  notFound();
}
