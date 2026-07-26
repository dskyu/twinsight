import type { Dataset } from "../types";
import { AI_AGENT } from "./ai-agent";
import { AI_CODING } from "./ai-coding";
import { EMBODIED_AI } from "./embodied-ai";
import { SPATIAL_COMPUTING } from "./spatial-computing";

export const DATASETS: readonly Dataset[] = [
  AI_AGENT,
  EMBODIED_AI,
  AI_CODING,
  SPATIAL_COMPUTING,
];

export const DEFAULT_DATASET = AI_AGENT;

/**
 * Resolves a free-text query to a demo dataset. Falls back to the default so
 * an unrecognised query still produces a complete, clearly-labelled run.
 */
export function resolveDataset(query: string): Dataset {
  const needle = query.trim().toLowerCase();

  if (!needle) return DEFAULT_DATASET;

  const exact = DATASETS.find(
    (dataset) =>
      dataset.query.toLowerCase() === needle ||
      dataset.queryEn.toLowerCase() === needle,
  );

  if (exact) return exact;

  const partial = DATASETS.find(
    (dataset) =>
      dataset.query.toLowerCase().includes(needle) ||
      needle.includes(dataset.query.toLowerCase()) ||
      dataset.queryEn.toLowerCase().includes(needle),
  );

  return partial ?? DEFAULT_DATASET;
}

/** True when the query matched a curated dataset rather than falling back. */
export function isCuratedQuery(query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;

  return DATASETS.some(
    (dataset) =>
      dataset.query.toLowerCase() === needle ||
      dataset.queryEn.toLowerCase() === needle ||
      dataset.query.toLowerCase().includes(needle) ||
      needle.includes(dataset.query.toLowerCase()) ||
      dataset.queryEn.toLowerCase().includes(needle),
  );
}
