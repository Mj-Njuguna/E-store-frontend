import Link from "next/link";
import PropTypes from "prop-types";

import { GENDERS, genderPath } from "@/lib/gender";
import { cn } from "@/lib/utils";
import { FALLBACK_TEMPLATE, wordsOf } from "@/lib/templates";

const WhatsAppIcon = ({ size = 26, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" className={className}>
    <path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3L3 21z" />
  </svg>
);

WhatsAppIcon.propTypes = { size: PropTypes.number, className: PropTypes.string };

/** One field of the label: a small caption, then its content (like "EU" over "38" on the box). */
const Field = ({ label, as: Tag = "section", className, children }) => (
  <Tag aria-label={Tag === "nav" ? label : undefined} className={cn("border-ink p-4 sm:p-5 lg:px-6 lg:pb-6", className)}>
    <p className="text-xs">{label}</p>
    {children}
  </Tag>
);

Field.propTypes = { label: PropTypes.string.isRequired, as: PropTypes.string, className: PropTypes.string, children: PropTypes.node };

const External = ({ href, className, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
    {children}
  </a>
);

External.propTypes = { href: PropTypes.string.isRequired, className: PropTypes.string, children: PropTypes.node };

/**
 * The footer is the box: box orange, ruled like the shoebox end-label, the
 * store's name printed across the bottom at full width and cropped by the
 * edge. WhatsApp leads (the way shoppers here actually ask about sizes),
 * then socials, shop links and the Help pages the store has written.
 * Fields with nothing to show are left out.
 */
const Footer = ({ store }) => {
  const { contact = {}, policies = [] } = store;
  const w = wordsOf(store.template ?? FALLBACK_TEMPLATE);
  const hasTalk = Boolean(contact.whatsapp || contact.phone || contact.email);
  const socials = [
    contact.instagram && { label: "Instagram", ...contact.instagram },
    contact.tiktok && { label: "TikTok", ...contact.tiktok },
  ].filter(Boolean);
  // Wide Archivo at 900, tightly tracked, runs about 0.72em per letter: size the name to fill the width.
  const letters = Math.max(store.name.length, 4);
  const em = letters * 0.72;
  const nameSize = `min(calc((100vw - 2rem) / ${em.toFixed(2)}), ${Math.round(1360 / em)}px)`;

  return (
    <footer className="mt-24 overflow-hidden border-t-2 border-ink bg-box text-on-box">
      <div className="on-box mx-auto max-w-page px-4 pt-6 sm:px-6 sm:pt-10 lg:px-10">
        <div
          className={cn(
            "grid border-2 border-ink",
            hasTalk || socials.length ? "lg:grid-cols-[1.5fr_1fr_1fr_1fr]" : "lg:grid-cols-2"
          )}
        >
          {hasTalk && (
            <Field label="Talk to us" className="border-b lg:border-b-0 lg:border-r">
              {contact.whatsapp && (
                <>
                  {/* Phones: a full-width button. Desktop: the number itself, large. */}
                  <External
                    href={contact.whatsapp.href}
                    className="width-wide mt-3 flex h-14 items-center justify-center gap-2.5 bg-ink text-lg font-black text-paper sm:hidden"
                  >
                    <WhatsAppIcon size={22} />
                    WhatsApp us
                  </External>
                  <External
                    href={contact.whatsapp.href}
                    className="width-extra tabular mt-2.5 hidden items-center gap-3 text-[2rem] font-black leading-none tracking-tight hover:underline hover:underline-offset-4 sm:inline-flex"
                  >
                    <WhatsAppIcon size={28} />
                    {contact.whatsapp.display}
                  </External>
                  <p className="mt-2.5 max-w-sm text-[0.9375rem]">
                    {w.simple ? "Ask us anything about an order." : "Send your size and we'll tell you what fits."}{contact.hours ? ` Replies ${contact.hours}.` : ""}
                  </p>
                </>
              )}
              {(contact.phone || contact.email) && (
                <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-x-5 sm:gap-y-1">
                  {contact.phone && (
                    <a href={contact.phone.href} className="flex h-12 items-center justify-center border border-ink font-bold sm:h-auto sm:border-0 sm:hover:underline sm:hover:underline-offset-4">
                      <span className="sm:hidden">Call</span>
                      <span className="tabular hidden sm:inline">Call {contact.phone.display}</span>
                    </a>
                  )}
                  {contact.email && (
                    <a href={contact.email.href} className="flex h-12 items-center justify-center border border-ink font-bold sm:h-auto sm:border-0 sm:hover:underline sm:hover:underline-offset-4">
                      <span className="sm:hidden">Email</span>
                      <span className="hidden sm:inline">{contact.email.display}</span>
                    </a>
                  )}
                </div>
              )}
            </Field>
          )}

          {socials.length > 0 && (
            <Field label="Follow" as="nav" className="border-b lg:border-b-0 lg:border-r">
              <ul className="mt-1.5 flex flex-wrap gap-x-6 lg:flex-col lg:gap-1">
                {socials.map((s) => (
                  <li key={s.label}>
                    <External href={s.href} className="width-wide block py-1.5 text-xl font-black hover:underline hover:underline-offset-4 lg:text-2xl">
                      {s.label}
                    </External>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[0.9375rem]">New {w.items} land there first.</p>
            </Field>
          )}

          <div className="grid grid-cols-2 lg:contents">
            <Field label="Shop" as="nav" className="border-r">
              <ul className="mt-1.5 font-bold sm:text-[1.0625rem]">
                {(store.template?.audience ?? true ? GENDERS : []).map((g) => (
                  <li key={g.value}>
                    <Link href={genderPath(g.value)} className="block py-1.5 hover:underline hover:underline-offset-4">{g.label}</Link>
                  </li>
                ))}
                <li>
                  <Link href="/" className="block py-1.5 hover:underline hover:underline-offset-4">{w.simple ? "Shop everything" : "Shop by size"}</Link>
                </li>
              </ul>
            </Field>
            <Field label="Help" as="nav">
              <ul className="mt-1.5 font-bold sm:text-[1.0625rem]">
                {policies.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/policies/${p.slug}`} className="block py-1.5 hover:underline hover:underline-offset-4">{p.title}</Link>
                  </li>
                ))}
                <li>
                  <Link href="/orders" className="block py-1.5 hover:underline hover:underline-offset-4">Your orders</Link>
                </li>
                <li>
                  <Link href="/cart" className="block py-1.5 hover:underline hover:underline-offset-4">Your bag</Link>
                </li>
              </ul>
            </Field>
          </div>
        </div>
      </div>

      {/* The print on the side of the box: the name across the full width, cropped by the edge. */}
      <div aria-hidden="true" className="mx-auto max-w-page select-none overflow-hidden px-3 sm:px-5 lg:px-8">
        <p
          className="width-extra -mb-[0.2em] mt-6 whitespace-nowrap font-black leading-none tracking-[-0.045em] sm:mt-10"
          style={{ fontSize: nameSize }}
        >
          {store.name}
        </p>
      </div>

      <div className="relative bg-ink text-paper">
        <div className="mx-auto flex max-w-page flex-col gap-2 px-4 py-3.5 text-[0.8125rem] sm:flex-row sm:items-center sm:gap-8 sm:px-6 lg:px-10">
          <span
            aria-hidden="true"
            className="h-5 w-28 shrink-0 bg-[repeating-linear-gradient(90deg,#fff_0_2px,transparent_2px_4px,#fff_4px_5px,transparent_5px_8px,#fff_8px_11px,transparent_11px_12px)]"
          />
          <span>
            &copy; {new Date().getFullYear()} {store.name}
            {contact.location ? `, ${contact.location}` : ""}
          </span>
          <span className="sm:ml-auto">Pay with M-Pesa: confirm on your phone with your PIN.</span>
          <span className="text-paper/60">Built by Mj Njuguna</span>
        </div>
      </div>
    </footer>
  );
};

Footer.propTypes = {
  store: PropTypes.shape({
    name: PropTypes.string.isRequired,
    contact: PropTypes.object,
    policies: PropTypes.arrayOf(PropTypes.shape({ slug: PropTypes.string, title: PropTypes.string })),
  }).isRequired,
};

export default Footer;
