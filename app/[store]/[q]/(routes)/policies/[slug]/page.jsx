import Link from "next/link";
import { notFound } from "next/navigation";

import Container from "@/components/ui/container";
import getPolicy from "@/actions/get-policy";
import getStorefront from "@/actions/get-storefront";
import LightMarkdown from "@/lib/light-markdown";
import { cn } from "@/lib/utils";
import { pageParams } from "@/lib/page-params";

export const revalidate = 60;

export async function generateStaticParams() {
  return [];
}

/**
 * @param {Object} props
 * @param {Promise<{ slug: string }>} props.params URL parameters (a Promise in Next.js 15)
 */
export async function generateMetadata({ params }) {
  const { storeId, slug } = await pageParams(params);
  const policy = await getPolicy(storeId, slug);
  return { title: policy ? policy.title : "Help" };
}

const updated = (iso) =>
  iso ? new Intl.DateTimeFormat("en-KE", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso)) : null;

/**
 * A Help page the store wrote in the admin (Delivery, Returns, Privacy, Terms):
 * the other pages as a ruled menu, the text, and WhatsApp for questions.
 * @param {Object} props
 * @param {Promise<{ slug: string }>} props.params URL parameters (a Promise in Next.js 15)
 */
export default async function PolicyPage({ params }) {
  const { storeId, slug } = await pageParams(params);
  const [store, policy] = await Promise.all([getStorefront(storeId), getPolicy(storeId, slug)]);
  if (!policy) notFound();
  const date = updated(policy.updatedAt);
  const whatsapp = store.contact?.whatsapp;

  return (
    <Container className="pb-8 pt-10 sm:pt-12">
      <p className="text-graphite">Help</p>
      <h1 className="width-extra mt-1 text-display-lg font-black">{policy.title}</h1>
      {date && <p className="mt-3 text-graphite">Updated {date}</p>}

      <div className="mt-8 grid items-start gap-8 sm:mt-10 lg:grid-cols-[15rem_minmax(0,44rem)_1fr] lg:gap-14">
        <nav aria-label="Help pages" className="border-2 border-ink bg-paper">
          <ul>
            {store.policies.map((p) => {
              const current = p.slug === policy.slug;
              return (
                <li key={p.slug} className="border-b border-ink last:border-b-0">
                  <Link
                    href={`/policies/${p.slug}`}
                    aria-current={current ? "page" : undefined}
                    className={cn("block px-4 py-3.5 font-bold", current ? "bg-ink text-paper" : "hover:bg-concrete")}
                  >
                    {p.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <article className="text-[1.0625rem] leading-relaxed sm:text-lg">
          <LightMarkdown text={policy.body} />
        </article>

        {whatsapp && (
          <aside className="on-box border-2 border-ink p-5">
            <p className="text-xs">Questions</p>
            <p className="width-wide mt-2 text-[1.375rem] font-black leading-tight">Ask before you buy.</p>
            <p className="mt-2 text-[0.9375rem]">{store.template.sizes.system === "simple" ? "Message us on WhatsApp with any question." : "Send your size on WhatsApp and we'll tell you what fits."}</p>
            <a
              href={whatsapp.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex h-12 items-center justify-center bg-ink font-bold text-paper hover:bg-paper hover:text-ink"
            >
              WhatsApp us
            </a>
          </aside>
        )}
      </div>
    </Container>
  );
}
