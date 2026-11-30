import PropTypes from "prop-types";

import Container from "@/components/ui/container";
import { FALLBACK_TEMPLATE, wordsOf } from "@/lib/templates";

/** The first step depends on what the shop sells. */
const firstStep = (w) => ({
  title: `Add your ${w.item} to the bag`,
  body: w.shoe
    ? "Check the EU size on the box label first."
    : w.simple
      ? "Check the photos and the price first."
      : "Check the size on the tag first.",
});

// A real sequence, so the steps are numbered.
const stepsFor = (w) => [
  firstStep(w),
  { title: "Enter your M-Pesa number", body: "At checkout, type the Safaricom number you want to pay from." },
  { title: "Confirm on your phone", body: "A payment prompt appears on your phone. Enter your M-Pesa PIN and the order is placed." },
];

const HowToPay = ({ template = FALLBACK_TEMPLATE }) => (
  <section aria-labelledby="pay-title" className="mt-24">
    <Container>
      <div className="border border-ink bg-paper">
        <h2 id="pay-title" className="width-wide border-b border-ink p-5 text-display-md font-black">
          Paying with M-Pesa
        </h2>
        <ol className="grid md:grid-cols-3">
          {stepsFor(wordsOf(template)).map((step, i) => (
            <li
              key={step.title}
              className={`flex gap-4 p-5 ${i > 0 ? "border-t border-ink md:border-l md:border-t-0" : ""}`}
            >
              <span className="width-extra tabular text-4xl font-black leading-none text-box [-webkit-text-stroke:1.5px_rgb(var(--c-ink))]">
                {i + 1}
              </span>
              <div>
                <h3 className="font-bold">{step.title}</h3>
                <p className="mt-1 text-graphite">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Container>
  </section>
);

HowToPay.propTypes = { template: PropTypes.object };

export default HowToPay;
