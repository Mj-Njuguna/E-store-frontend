import Container from "@/components/ui/container";

// A real sequence, so the steps are numbered.
const STEPS = [
  { title: "Add your pair to the bag", body: "Check the EU size on the box label first. Each listing is a single size." },
  { title: "Enter your M-Pesa number", body: "At checkout, type the Safaricom number you want to pay from." },
  { title: "Confirm on your phone", body: "A payment prompt appears on your phone. Enter your M-Pesa PIN and the order is placed." },
];

const HowToPay = () => (
  <section aria-labelledby="pay-title" className="mt-24">
    <Container>
      <div className="border border-ink bg-paper">
        <h2 id="pay-title" className="width-wide border-b border-ink p-5 text-display-md font-black">
          Paying with M-Pesa
        </h2>
        <ol className="grid md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className={`flex gap-4 p-5 ${i > 0 ? "border-t border-ink md:border-l md:border-t-0" : ""}`}
            >
              <span className="width-extra tabular text-4xl font-black leading-none text-box [-webkit-text-stroke:1.5px_#000]">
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

export default HowToPay;
