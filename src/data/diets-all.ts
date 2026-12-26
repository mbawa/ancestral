import { DIET_RELATIONS as BASE_RELATIONS, DIET_SOURCES as BASE_SOURCES, DIETS as BASE_DIETS } from "./diets-seed";
import { MORE_DIET_RELATIONS, MORE_DIET_SOURCES, MORE_DIETS } from "./diets-seed-more";
import { PALEO_DIETS, PALEO_RELATIONS, PALEO_SOURCES } from "./diets-seed-paleo";

/** Merges the diet seed files so each batch of diets can live in its own file. */
export const DIET_SOURCES = [...BASE_SOURCES, ...MORE_DIET_SOURCES, ...PALEO_SOURCES];
export const DIETS = [...BASE_DIETS, ...MORE_DIETS, ...PALEO_DIETS];
export const DIET_RELATIONS = [...BASE_RELATIONS, ...MORE_DIET_RELATIONS, ...PALEO_RELATIONS];