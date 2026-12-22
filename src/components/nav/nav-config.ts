/**
 * The one place that lists where people can go. To add a route (for example /diets),
 * add a line here; the desktop menu, the Explore page and the active-tab logic follow.
 */

export interface NavLink {
  label: string;
  href: string;
  description: string;
}

/** Library routes: shown under "Explore" (desktop menu and the /explore page). */
export const LIBRARY_LINKS: NavLink[] = [
  { label: "Foods", href: "/foods", description: "Nutrient profiles for whole foods" },
  { label: "Diets", href: "/diets", description: "What each diet says to eat and avoid, and what is known" },
  { label: "Items", href: "/items", description: "Cookware, clothing, sun gear and more" },
  { label: "Activities", href: "/activities", description: "Habits and practices, with how to start" },
];

export const TOOL_LINKS: NavLink[] = [
  {
    label: "Vitamin D sun calculator",
    href: "/tools/vitamin-d-sun-calculator",
    description: "Minutes of sun for your location, time and skin type",
  },
];

/** Paths that count as "inside Explore" for the active tab. Add new library routes here. */
export const EXPLORE_PREFIXES = ["/explore", "/foods", "/items", "/activities", "/tools", "/compare", "/diets"];
export const GOALS_PREFIX = "/goals";

export function isActive(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((p) => pathname === p || pathname.startsWith(p + "/"));
}