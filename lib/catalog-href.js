/** URL for basePath with params changed. Changing anything but `page` resets paging. */
export const catalogHref = (basePath, current, changes) => {
  const next = { ...current, ...changes };
  if (!("page" in changes)) delete next.page;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(next)) {
    if (value !== null && value !== undefined && value !== "") params.set(key, String(value));
  }
  const qs = params.toString();
  return `${basePath}${qs ? `?${qs}` : ""}`;
};

/** Toggle one value in a comma-separated param; returns the new param or null. */
export const toggleListValue = (param, value) => {
  const values = (param ?? "").split(",").filter(Boolean);
  const next = values.includes(value) ? values.filter((v) => v !== value) : [...values, value];
  return next.length ? next.join(",") : null;
};
