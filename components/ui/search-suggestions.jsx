"use client";

import Image from "next/image";
import PropTypes from "prop-types";

import { euSize, formatKES } from "@/lib/format";

/**
 * Wraps the parts of `text` that match the query so the shopper sees why a
 * suggestion appeared.
 */
function HighlightedText({ text, query }) {
  if (!query || !text) return <span>{text}</span>;

  const keywords = query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);

  const pattern = keywords.map((kw) => kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const regex = new RegExp(`(${pattern})`, "gi");
  const parts = text.split(regex);

  return (
    <span>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="bg-box/30 text-ink">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  );
}

HighlightedText.propTypes = {
  text: PropTypes.string.isRequired,
  query: PropTypes.string.isRequired,
};

const SearchSuggestions = ({ suggestions, isVisible, isLoading, onSelect, onSubmit, searchQuery }) => {
  if (!isVisible || searchQuery.length < 2) return null;

  return (
    <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-[26rem] overflow-auto border border-ink bg-paper">
      {suggestions.length > 0 ? (
        <ul>
          {suggestions.map((product) => (
            <li key={product.id}>
              <button
                type="button"
                className="flex w-full items-center gap-3 border-b border-ink/10 px-3 py-2 text-left hover:bg-concrete"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onSelect(product.name, product.id);
                }}
              >
                <span className="relative h-11 w-11 shrink-0 bg-paper">
                  {product.images?.[0]?.url ? (
                    <Image src={product.images[0].url} alt="" fill sizes="44px" className="object-cover" />
                  ) : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="product-name block truncate text-sm font-bold">
                    <HighlightedText text={product.name} query={searchQuery} />
                  </span>
                  <span className="flex gap-3 text-xs text-graphite">
                    <span className="capitalize">{product.category?.name}</span>
                    <span className="tabular">EU {euSize(product.size)}</span>
                  </span>
                </span>
                <span className="tabular shrink-0 text-sm font-semibold">{formatKES(product.price)}</span>
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                onSubmit();
              }}
              className="w-full px-3 py-2.5 text-left text-sm font-bold hover:bg-concrete"
            >
              See all results for &ldquo;{searchQuery}&rdquo;
            </button>
          </li>
        </ul>
      ) : (
        <p className="px-3 py-4 text-sm text-graphite">
          {isLoading ? "Searching…" : <>No pairs match &ldquo;{searchQuery}&rdquo;. Try a brand or model, like Jordan or Samba.</>}
        </p>
      )}
    </div>
  );
};

SearchSuggestions.propTypes = {
  suggestions: PropTypes.array.isRequired,
  isVisible: PropTypes.bool.isRequired,
  isLoading: PropTypes.bool,
  onSelect: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  searchQuery: PropTypes.string.isRequired,
};

export default SearchSuggestions;
