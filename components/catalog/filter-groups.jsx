"use client";

import { useEffect, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import PropTypes from "prop-types";

import { formatKES, sentenceCase } from "@/lib/format";
import { genderLabel } from "@/lib/gender";
import { cn } from "@/lib/utils";
import { useTemplate, useWords } from "@/hooks/use-template";

const Group = ({ title, summary, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="border-b border-ink/15 py-4">
      <h3>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex w-full items-center justify-between gap-3 text-left font-bold"
        >
          <span>
            {title}
            {summary && <span className="ml-2 font-normal text-graphite">{summary}</span>}
          </span>
          <ChevronDown size={18} className={cn("shrink-0 transition-transform", open && "rotate-180")} aria-hidden="true" />
        </button>
      </h3>
      {open && <div className="mt-3">{children}</div>}
    </section>
  );
};

Group.propTypes = { title: PropTypes.string.isRequired, summary: PropTypes.string, children: PropTypes.node, defaultOpen: PropTypes.bool };

/**
 * Dual-handle price slider with number inputs. Commits on release, blur or
 * Enter, never on every pixel of a drag.
 */
const PriceRange = ({ bounds, value, onCommit }) => {
  const lo = bounds.min;
  const hi = Math.max(bounds.max, bounds.min + 1);
  const [draft, setDraft] = useState({ min: value.min ?? lo, max: value.max ?? hi });

  useEffect(() => {
    setDraft({ min: value.min ?? lo, max: value.max ?? hi });
  }, [value.min, value.max, lo, hi]);

  const commit = (next = draft) => {
    const min = Math.max(lo, Math.min(Number(next.min) || lo, hi));
    const max = Math.min(hi, Math.max(Number(next.max) || hi, min));
    onCommit(min <= lo ? null : min, max >= hi ? null : max);
  };

  const pct = (v) => ((v - lo) / (hi - lo)) * 100;
  const step = hi - lo > 200 ? 10 : 1;

  return (
    <div>
      <div className="relative h-8">
        <div className="absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2 bg-ink/15" />
        <div
          className="absolute top-1/2 h-1 -translate-y-1/2 bg-ink"
          style={{ left: `${pct(draft.min)}%`, right: `${100 - pct(draft.max)}%` }}
        />
        {["min", "max"].map((edge) => (
          <input
            key={edge}
            type="range"
            min={lo}
            max={hi}
            step={step}
            value={draft[edge]}
            aria-label={edge === "min" ? "Minimum price" : "Maximum price"}
            aria-valuetext={formatKES(draft[edge])}
            onChange={(e) => {
              const v = Number(e.target.value);
              setDraft((d) => (edge === "min" ? { ...d, min: Math.min(v, d.max) } : { ...d, max: Math.max(v, d.min) }));
            }}
            onPointerUp={() => commit()}
            onKeyUp={(e) => ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"].includes(e.key) && commit()}
            className="pointer-events-none absolute inset-0 w-full appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-ink [&::-moz-range-thumb]:bg-box [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-ink [&::-webkit-slider-thumb]:bg-box"
          />
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {["min", "max"].map((edge) => (
          <label key={edge} className="block">
            <span className="text-xs text-graphite">{edge === "min" ? "From (KSh)" : "To (KSh)"}</span>
            <input
              type="number"
              inputMode="numeric"
              min={lo}
              max={hi}
              value={draft[edge]}
              onChange={(e) => setDraft((d) => ({ ...d, [edge]: e.target.value }))}
              onBlur={() => commit()}
              onKeyDown={(e) => e.key === "Enter" && commit()}
              className="tabular mt-1 w-full border border-ink bg-paper px-2 py-2 text-sm focus:outline-none focus-visible:outline-box"
            />
          </label>
        ))}
      </div>
    </div>
  );
};

PriceRange.propTypes = {
  bounds: PropTypes.shape({ min: PropTypes.number, max: PropTypes.number }).isRequired,
  value: PropTypes.shape({ min: PropTypes.number, max: PropTypes.number }).isRequired,
  onCommit: PropTypes.func.isRequired,
};

/** Square checkboxes with counts. Options that would return nothing are disabled unless selected. */
const CheckList = ({ options, selected, onToggle, capitalize }) => (
  <ul className="space-y-1">
    {options.map((o) => {
      const checked = selected.includes(o.id);
      const disabled = !checked && o.count === 0;
      return (
        <li key={o.id}>
          <button
            type="button"
            role="checkbox"
            aria-checked={checked}
            disabled={disabled}
            onClick={() => onToggle(o.id)}
            className="flex w-full items-center gap-3 py-1.5 text-left disabled:opacity-40"
          >
            <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center border border-ink", checked ? "bg-ink text-paper" : "bg-paper")}>
              {checked && <Check size={14} strokeWidth={3} />}
            </span>
            <span className={cn("flex-1", capitalize && "capitalize")}>{o.name}</span>
            <span className="tabular text-sm text-graphite">{o.count}</span>
          </button>
        </li>
      );
    })}
  </ul>
);

CheckList.propTypes = {
  options: PropTypes.arrayOf(PropTypes.shape({ id: PropTypes.string, name: PropTypes.string, count: PropTypes.number })).isRequired,
  selected: PropTypes.arrayOf(PropTypes.string).isRequired,
  onToggle: PropTypes.func.isRequired,
  capitalize: PropTypes.bool,
};

/**
 * Gender, brand, size, colour and price filters. Values that would return nothing
 * are disabled (unless already selected), and counts show what each adds.
 * `selection`: { gender: string[], category: string[], size: string[], color: string[], minPrice, maxPrice }
 */
const FilterGroups = ({ facets, selection, hidden = [], onToggle, onPrice }) => {
  const genders = facets.genders ?? [];
  const sizeCounts = facets.sizeCounts ?? facets.sizes.map((value) => ({ value, count: 1 }));
  const price = facets.price;
  const w = useWords();
  const { audience } = useTemplate();
  // A "One size" shop has nothing to filter by size.
  const showSizes = sizeCounts.length > 0 && !(w.simple && sizeCounts.length < 2);

  return (
    <div>
      {audience && !hidden.includes("gender") && genders.length > 0 && (
        <Group title="Gender" summary={selection.gender.length ? selection.gender.map(genderLabel).join(", ") : undefined}>
          <CheckList
            options={genders.map((g) => ({ id: g.value, name: g.name, count: g.count }))}
            selected={selection.gender}
            onToggle={(id) => onToggle("gender", id)}
          />
        </Group>
      )}

      {!hidden.includes("category") && facets.categories.length > 1 && (
        <Group title={w.Group} summary={selection.category.length ? `${selection.category.length} selected` : undefined}>
          <CheckList
            options={facets.categories}
            selected={selection.category}
            onToggle={(id) => onToggle("category", id)}
            capitalize
          />
        </Group>
      )}

      {showSizes && (
        <Group title={w.sizeLabel} summary={selection.size.length ? selection.size.join(", ") : undefined}>
          <div className="grid grid-cols-4 gap-2">
            {sizeCounts.map(({ value, count }) => {
              const selected = selection.size.includes(value);
              const disabled = !selected && count === 0;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={selected}
                  disabled={disabled}
                  onClick={() => onToggle("size", value)}
                  aria-label={`${w.size(value)}${count === 0 ? ", none left" : ""}`}
                  className={cn(
                    "tabular h-11 border text-sm font-bold transition-colors",
                    selected ? "border-ink bg-ink text-paper" : "border-ink bg-paper hover:bg-concrete",
                    disabled && "cursor-not-allowed border-ink/25 text-graphite/60 line-through"
                  )}
                >
                  {value}
                </button>
              );
            })}
          </div>
        </Group>
      )}

      {facets.colors.length > 0 && (
        <Group title="Colour" summary={selection.color.length ? `${selection.color.length} selected` : undefined}>
          <ul className="space-y-1">
            {facets.colors.map((c) => {
              const selected = selection.color.includes(c.id);
              const disabled = !selected && c.count === 0;
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={selected}
                    disabled={disabled}
                    onClick={() => onToggle("color", c.id)}
                    className="flex w-full items-center gap-2 py-1.5 text-left disabled:opacity-40"
                  >
                    <span
                      aria-hidden="true"
                      className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full border", selected ? "border-ink ring-2 ring-box ring-offset-2 ring-offset-paper" : "border-ink/40")}
                      style={{ backgroundColor: c.value }}
                    />
                    <span className="min-w-0 flex-1 truncate text-sm">{sentenceCase(c.name)}</span>
                    <span className="tabular text-xs text-graphite">{c.count}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Group>
      )}

      {price && price.max > price.min && (
        <Group
          title="Price"
          summary={selection.minPrice || selection.maxPrice ? `${formatKES(selection.minPrice ?? price.min)} to ${formatKES(selection.maxPrice ?? price.max)}` : undefined}
        >
          <PriceRange
            bounds={price}
            value={{ min: selection.minPrice, max: selection.maxPrice }}
            onCommit={onPrice}
          />
        </Group>
      )}
    </div>
  );
};

FilterGroups.propTypes = {
  facets: PropTypes.object.isRequired,
  selection: PropTypes.object.isRequired,
  hidden: PropTypes.arrayOf(PropTypes.string),
  onToggle: PropTypes.func.isRequired,
  onPrice: PropTypes.func.isRequired,
};

export default FilterGroups;
