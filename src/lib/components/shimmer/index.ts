// src/lib/components/shimmer/index.ts
import Shimmer from "./Shimmer.svelte";

// Re-export komponen + type-nya
export { Shimmer };
export type ShimmerProps = {
  loading?: boolean;
  cacheKey?: string;
  border?: string;
  borderRadius?: string;
  boxShadow?: string;
  bgColor?: string;
  padding?: string;
};

// Optional: helper untuk lazy import (jika butuh)
export const createShimmer = () => Shimmer;

export default Shimmer;