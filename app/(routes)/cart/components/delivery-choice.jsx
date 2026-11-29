"use client";

import PropTypes from "prop-types";

import { formatKES } from "@/lib/format";
import { cn } from "@/lib/utils";

const PROMPT = { station: "Pick-up station or town", address: "Delivery address" };
const PLACEHOLDER = { station: "e.g. Westlands, Nairobi", address: "Estate, street, house or building" };

/**
 * How the pairs get to the shopper: the store's options as large cards, then
 * who to deliver to and where. The fee is added to the M-Pesa total.
 */
const DeliveryChoice = ({ options, value, onChange, error, disabled }) => {
  const chosen = options.find((o) => o.id === value.optionId);
  const set = (patch) => onChange({ ...value, ...patch });
  const field = "tabular mt-1.5 h-11 w-full border border-ink bg-paper px-3 placeholder:text-graphite/70 focus:outline-none focus-visible:outline-box";

  return (
    <div id="delivery">
      <fieldset disabled={disabled}>
        <legend className="width-wide text-lg font-black">How it gets to you</legend>
        <div className="mt-3 space-y-2">
          {options.map((o) => {
            const selected = o.id === value.optionId;
            return (
              <label
                key={o.id}
                className={cn(
                  "grid cursor-pointer grid-cols-[1.25rem_minmax(0,1fr)_auto] items-start gap-3 border bg-paper px-3.5 py-3",
                  selected ? "border-2 border-ink" : "border-rule hover:border-ink"
                )}
              >
                <input
                  type="radio"
                  name="delivery-option"
                  checked={selected}
                  onChange={() => set({ optionId: o.id })}
                  className="mt-1 h-4 w-4 accent-ink"
                />
                <span>
                  <span className="block font-bold">{o.label}</span>
                  {o.eta && <span className="block text-sm text-graphite">{o.eta}</span>}
                </span>
                <span className="tabular font-bold">{o.fee ? formatKES(o.fee) : "Free"}</span>
              </label>
            );
          })}
        </div>

        {chosen && (
          <div className="mt-4 grid grid-cols-2 gap-3">
            <label className="col-span-2 block sm:col-span-1">
              <span className="text-sm font-bold">Full name</span>
              <input className={field} autoComplete="name" value={value.name} onChange={(e) => set({ name: e.target.value })} />
            </label>
            <label className="col-span-2 block sm:col-span-1">
              <span className="text-sm font-bold">Phone for delivery</span>
              <input className={field} type="tel" inputMode="tel" autoComplete="tel" placeholder="0712 345 678" value={value.phone} onChange={(e) => set({ phone: e.target.value })} />
            </label>
            {chosen.destination !== "none" && (
              <label className="col-span-2 block">
                <span className="text-sm font-bold">{PROMPT[chosen.destination]}</span>
                <input
                  className={field}
                  autoComplete={chosen.destination === "address" ? "street-address" : "address-level2"}
                  placeholder={PLACEHOLDER[chosen.destination]}
                  value={value.address}
                  onChange={(e) => set({ address: e.target.value })}
                />
              </label>
            )}
          </div>
        )}
      </fieldset>
      {error && <p role="alert" className="mt-3 text-sm font-semibold">{error}</p>}
    </div>
  );
};

DeliveryChoice.propTypes = {
  options: PropTypes.arrayOf(PropTypes.object).isRequired,
  value: PropTypes.shape({ optionId: PropTypes.string, name: PropTypes.string, phone: PropTypes.string, address: PropTypes.string }).isRequired,
  onChange: PropTypes.func.isRequired,
  error: PropTypes.string,
  disabled: PropTypes.bool,
};

export default DeliveryChoice;
