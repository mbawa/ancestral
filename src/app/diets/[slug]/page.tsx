import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Box, Container, Group, Paper, Skeleton, Stack, Text, Title } from "@mantine/core";
import DietImage from "@/components/diet/DietImage";
import DietLists from "@/components/diet/DietLists";
import DietSources from "@/components/diet/DietSources";
import FindingsBlocks from "@/components/diet/FindingsBlocks";
import FitBadge from "@/components/diet/FitBadge";
import Overview from "@/components/shared/Overview";
import PageBreadcrumbs from "@/components/shared/PageBreadcrumbs";
import { getAllDiets, getDietBySlug } from "@/lib/diets";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  const diets = await getAllDiets();
  return diets.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const diet = await getDietBySlug(slug);
  if (!diet) return { title: "Diet not found | Ancestral" };
  return {
    title: `${diet.name} | Ancestral`,
    description: diet.tagline ?? diet.overview,
  };
}

// `params` is read inside <Suspense> (Cache Components + Partial Prefetching).
export default function DietPage({ params }: { params: Params }) {
  return (
    <Container size="md" py="md">
      <Suspense fallback={<DietPageFallback />}>
        <DietPageContent params={params} />
      </Suspense>
    </Container>
  );
}

function DietPageFallback() {
  return (
    <Stack gap="md">
      <Skeleton h={18} w="50%" />
      <Skeleton h={34} w="60%" />
      <Skeleton h={180} radius="md" />
      <Skeleton h={90} radius="md" />
    </Stack>
  );
}

async function DietPageContent({ params }: { params: Params }) {
  const { slug } = await params;
  const diet = await getDietBySlug(slug);
  if (!diet) notFound();

  return (
    <Stack gap="md">
      <PageBreadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Diets", href: "/diets" },
          { label: diet.name },
        ]}
      />

      <Box>
        <Title order={1} fz={{ base: 26, sm: 32 }} lh={1.2}>{diet.name}</Title>
        {diet.tagline && <Text c="dimmed" fz="sm" mt={4}>{diet.tagline}</Text>}
      </Box>

      <Box style={{ aspectRatio: "16 / 9", maxHeight: 320, borderRadius: "var(--mantine-radius-md)" }}>
        <DietImage slug={diet.slug} name={diet.name} sizes="(min-width: 62em) 900px, 100vw" priority />
      </Box>

      <Group gap="sm" align="flex-start">
        <FitBadge fit={diet.fit} />
        {diet.fitNote && <Text fz="sm" c="dimmed" style={{ flex: 1, minWidth: 220 }}>{diet.fitNote}</Text>}
      </Group>

      <Overview overview={diet.overview} overviewMore={diet.overviewMore} safetyNote={diet.caution} />
      {diet.origin && <Text fz="sm" c="dimmed"><b>Origin:</b> {diet.origin}</Text>}

      <DietLists entries={diet.entries} />

      <FindingsBlocks findings={diet.findings} />

      {diet.related.length > 0 && (
        <Paper withBorder radius="md" p="md">
          <Title order={2} fz="lg" mb="xs">How it differs</Title>
          <Stack gap="xs">
            {diet.related.map((r) => (
              <Text key={r.slug} fz="sm">
                <Link href={`/diets/${r.slug}`}><b>{r.name}</b></Link>
                {r.note ? `: ${r.note}` : ""}
              </Text>
            ))}
          </Stack>
        </Paper>
      )}

      <DietSources diet={diet} />
    </Stack>
  );
}