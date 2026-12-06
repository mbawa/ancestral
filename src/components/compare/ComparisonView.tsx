"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ColorSwatch, Group, Paper, Select, SimpleGrid, Stack, Text } from "@mantine/core";
import type { FoodOption } from "@/components/food/FoodAutocomplete";
import { countRows, filterSections, pairHref } from "@/lib/compare";
import type { CompareBasis, CompareFilter, ComparisonSectionData } from "@/lib/compare";
import ComparisonHeader, { ComparisonCompactBar } from "./ComparisonHeader";
import ComparisonSection from "./ComparisonSection";
import type { CompareFood, Side } from "./types";

interface Props {
  foodA: CompareFood;
  foodB: CompareFood;
  options: FoodOption[];
  sections: ComparisonSectionData[];
  illustrative: boolean;
}

export default function ComparisonView({ foodA, foodB, options, sections, illustrative }: Props) {
  const router = useRouter();
  const [filter, setFilter] = useState<CompareFilter>("all");
  const [basis, setBasis] = useState<CompareBasis>("per-100g");
  const [showCompact, setShowCompact] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);

  // Show the shrunk bar once the full header has scrolled above the viewport.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setShowCompact(!entry.isIntersecting && entry.boundingClientRect.bottom < 0),
      { threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Replacing one side keeps the other food.
  const replace = (side: Side, slug: string) => {
    router.push(side === "a" ? pairHref(slug, foodB.slug) : pairHref(foodA.slug, slug));
  };

  const visible = filterSections(sections, filter);
  const shown = countRows(visible);
  const total = countRows(sections);

  return (
    <Stack gap="md">
      <div ref={headerRef}>
        <ComparisonHeader foodA={foodA} foodB={foodB} options={options} onReplace={replace} />
      </div>
      {showCompact && <ComparisonCompactBar foodA={foodA} foodB={foodB} options={options} onReplace={replace} />}

      <Paper withBorder radius="md" p="md">
        <Stack gap="sm">
          <SimpleGrid cols={{ base: 1, xs: 2 }} spacing="sm">
            <Select
              label="Compare per"
              value={basis}
              allowDeselect={false}
              onChange={(v) => v && setBasis(v as CompareBasis)}
              data={[
                { value: "per-100g", label: "Per 100 g" },
                { value: "per-serving", label: "Per serving (coming soon)", disabled: true },
                { value: "per-100kcal", label: "Per 100 kcal (coming soon)", disabled: true },
              ]}
            />
            <Select
              label="Show"
              value={filter}
              allowDeselect={false}
              onChange={(v) => v && setFilter(v as CompareFilter)}
              data={[
                { value: "all", label: "All" },
                { value: "differences", label: "Differences only" },
                { value: "higher-a", label: `Higher in ${foodA.name}` },
                { value: "higher-b", label: `Higher in ${foodB.name}` },
              ]}
            />
          </SimpleGrid>
          <Text fz="xs" c="dimmed">
            Showing {shown} of {total} properties. Rows with missing data have no bars and only appear under All.
            {illustrative && " Values are illustrative, not verified."}
          </Text>
          <Group gap="md" wrap="wrap">
            <Group gap={6}><ColorSwatch size={12} color="var(--mantine-color-green-6)" /><Text fz="xs" c="dimmed">Desirable nutrient</Text></Group>
            <Group gap={6}><ColorSwatch size={12} color="var(--mantine-color-red-6)" /><Text fz="xs" c="dimmed">Undesirable compound</Text></Group>
            <Group gap={6}><ColorSwatch size={12} color="var(--mantine-color-gray-6)" /><Text fz="xs" c="dimmed">Context-dependent</Text></Group>
          </Group>
          <Text fz="xs" c="dimmed">
            Bar color shows the type of nutrient, not which food is higher. The longer bar has more.
          </Text>
        </Stack>
      </Paper>

      {visible.length === 0 ? (
        <Paper withBorder radius="md" p="md">
          <Text fz="sm" c="dimmed">No properties match this filter.</Text>
        </Paper>
      ) : (
        <Stack gap="sm">
          {visible.map((s) => (
            <ComparisonSection key={s.id} section={s} nameA={foodA.name} nameB={foodB.name} />
          ))}
        </Stack>
      )}
    </Stack>
  );
}