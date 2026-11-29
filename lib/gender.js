/**
 * Who a pair is for. The backend stores male, female, kids or unisex;
 * unisex pairs are listed under both Male and Female.
 */
export const GENDERS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "kids", label: "Kids" },
];

export const isShopGender = (value) => GENDERS.some((g) => g.value === value);

export const genderLabel = (value) => GENDERS.find((g) => g.value === value)?.label ?? value;

/** Does a pair whose gender is `gender` show under the filter `filter`? */
export const matchesGender = (gender, filter) =>
  (gender ?? "unisex") === filter || ((gender ?? "unisex") === "unisex" && filter !== "kids");

export const genderPath = (value) => `/shop/${value}`;
