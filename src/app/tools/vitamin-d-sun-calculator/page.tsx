import type { Metadata } from "next";
import VitaminDCalculator from "@/components/tools/vitd/VitaminDCalculator";

export const metadata: Metadata = {
  title: "Vitamin D Sun Calculator | Ancestral",
  description:
    "Estimate how many minutes of sun you need for vitamin D, based on your location, time of day and skin type, with a modelled burn limit.",
};

export default function VitaminDSunCalculatorPage() {
  // Later: render the "Sources" and "Assumptions & limits" sections below the calculator.
  return <VitaminDCalculator />;
}