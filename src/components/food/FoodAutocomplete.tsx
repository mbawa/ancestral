"use client";

import { Select } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";

export interface FoodOption {
  value: string; // slug
  label: string; // name
}

interface Props {
  options: FoodOption[];
  /** Currently selected slug (controlled), or null for an empty field. */
  value?: string | null;
  label?: string;
  placeholder?: string;
  size?: "xs" | "sm" | "md";
  /** Slugs that cannot be chosen (e.g. the food on the other side). */
  disabledSlugs?: string[];
  onSelect: (slug: string) => void;
}

/** Searchable picker over real food records. Selecting reports the slug. */
export default function FoodAutocomplete({
  options, value, label, placeholder = "Search foods…", size = "sm", disabledSlugs = [], onSelect,
}: Props) {
  const data = options.map((o) => ({ ...o, disabled: disabledSlugs.includes(o.value) }));
  return (
    <Select
      data={data}
      value={value ?? null}
      label={label}
      placeholder={placeholder}
      size={size}
      searchable
      allowDeselect={false}
      nothingFoundMessage="No matching food"
      leftSection={<IconSearch size={16} />}
      comboboxProps={{ withinPortal: true, zIndex: 400 }}
      onChange={(slug) => {
        if (slug) onSelect(slug);
      }}
    />
  );
}