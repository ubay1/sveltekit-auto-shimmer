<!-- src/lib/components/Shimmer.svelte -->
<script lang="ts">
  import { onMount, onDestroy } from "svelte";
  import type { Snippet } from "svelte";

  // SSR guard — cache hanya di client
  const shimmerCache: Map<string, any[]> =
    typeof window !== "undefined" ? new Map() : new Map();

  // Props
  interface Props {
    loading: boolean;
    cacheKey: string;
    border?: string;
    borderRadius?: string;
    boxShadow?: string;
    bgColor?: string;
    padding?: string;
    children: Snippet;
    skeleton: Snippet | undefined;
  }
  let {
    loading,
    cacheKey,
    border,
    borderRadius,
    boxShadow,
    bgColor,
    padding,
    children,
    skeleton,
  }: Props = $props();
  // export let cacheKey: string;
  // export let border: string = "1px solid #e5e7eb";
  // export let borderRadius: string = "8px";
  // export let boxShadow: string = "0 2px 8px rgba(0,0,0,0.05)";
  // export let bgColor: string = "#ffffff";
  // export let padding: string = "1.5rem";

  // Slots
  // export let children: Snippet;
  // export let skeleton: Snippet | undefined;

  // State
  let innerRef: HTMLElement | null = null;
  let blocks: any[] = $state([]);
  let hasLoadedOnce: boolean = $state(false);
  let measuring: boolean = $state(false);
  let resizeObserver: ResizeObserver | null = $state(null);

  // Keyframes injection (singleton)
  const KEYFRAME_ID = "svelte-auto-shimmer-keyframes";
  const ensureKeyframes = () => {
    if (typeof document === "undefined") return;
    if (document.getElementById(KEYFRAME_ID)) return;

    const style = document.createElement("style");
    style.id = KEYFRAME_ID;
    style.textContent = `@keyframes svelte-auto-shimmer-move{0%{background-position:200% 0}100%{background-position:-200% 0}}`;
    document.head.appendChild(style);
  };

  // Wait for browser paint (double rAF)
  const waitForPaint = (): Promise<void> =>
    new Promise((res) =>
      requestAnimationFrame(() => requestAnimationFrame(() => res())),
    );

  // Wait for fonts loaded
  const waitForFonts = async (): Promise<void> => {
    if (typeof document !== "undefined" && (document as any).fonts?.ready) {
      await (document as any).fonts.ready;
    }
  };

  // Measure elements inside innerRef
  const measureElements = async (skipDelays = false): Promise<any[]> => {
    if (!innerRef || typeof window === "undefined") return [];

    if (!skipDelays) {
      await Promise.resolve(); // nextTick equivalent
      await waitForFonts();
      await waitForPaint();
    }

    const containerRect = innerRef.getBoundingClientRect();
    if (containerRect.width < 1) return [];

    const selector =
      'img, h1, h2, h3, h4, h5, h6, p, span:not([data-shimmer-ignore]), button, a[role="button"], .tag, .badge, [class*="-placeholder"], [class*="placeholder"], div[class*="placeholder"]';

    const elements = Array.from(
      innerRef.querySelectorAll(selector),
    ) as HTMLElement[];

    const measured: any[] = [];
    for (const el of elements) {
      if (el.closest("[data-shimmer-skip]")) continue;

      const rect = el.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) continue;

      const style = getComputedStyle(el);
      const tag = el.tagName.toLowerCase();
      const textRects = el.getClientRects();

      let top = rect.top - containerRect.top;
      let left = rect.left - containerRect.left;
      let width = rect.width;
      let height = rect.height;

      // Adjust for text elements with multiple lines
      if (
        ["h1", "h2", "h3", "h4", "h5", "h6", "p", "span"].includes(tag) &&
        textRects.length > 0
      ) {
        const tRect = textRects[0];
        if (tRect.width < rect.width * 0.9) {
          width = tRect.width;
          left = tRect.left - containerRect.left;
        }
      }

      width = Math.min(width, containerRect.width - left);

      let radius = style.borderRadius || "0px";
      let color = "#e5e7eb";

      if (tag === "button" || el.classList.contains("btn")) {
        radius = "8px";
        const bg = style.backgroundColor;
        if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") {
          color = bg;
        }
      } else if (tag === "img") {
        radius = style.borderRadius || "50%";
        if (!el.getAttribute("src")) {
          color = "#e5e7eb";
        }
      }

      if (
        el.className &&
        typeof el.className === "string" &&
        el.className.includes("placeholder")
      ) {
        const bg = style.backgroundColor;
        if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") {
          color = bg;
        }
      }

      measured.push({
        id: `${tag}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        top: Math.round(top),
        left: Math.round(left),
        width: Math.round(width),
        height: Math.round(height),
        borderRadius: radius,
        background: color,
      });
    }
    return measured;
  };

  // Update shimmer blocks based on loading state
  const update = async () => {
    if (!innerRef || typeof window === "undefined") return;

    if (loading) {
      // Try to use cached blocks if available
      if (hasLoadedOnce && cacheKey && shimmerCache.has(cacheKey)) {
        blocks = shimmerCache.get(cacheKey)!;
        await Promise.resolve();
        await waitForPaint();

        if (loading && innerRef) {
          const fresh = await measureElements(true);
          if (fresh.length > 0) {
            blocks = fresh;
            if (cacheKey) shimmerCache.set(cacheKey, fresh);
          }
        }
        return;
      }

      if (skeleton) {
        blocks = await measureElements();
      }
      return;
    }

    // Content loaded — keep blocks for instant re-display on next load.
    // Template hides them via `loading && blocks.length > 0` condition.
    hasLoadedOnce = true;
    const real = await measureElements();

    if (real.length > 0) {
      blocks = real;
      if (cacheKey) shimmerCache.set(cacheKey, real);
    }
  };

  // Handle resize events — always update cache so blocks match current viewport
  const handleResize = async () => {
    if (!innerRef || measuring) return;
    measuring = true;

    try {
      if (loading && (skeleton || blocks.length > 0)) {
        const fresh = await measureElements(true);
        blocks = fresh;
        if (cacheKey && fresh.length > 0) {
          shimmerCache.set(cacheKey, fresh);
        }
      } else if (!loading && hasLoadedOnce) {
        // Not loading — still update cache + blocks with current viewport dimensions
        // so the next loading cycle uses correctly-sized shimmer blocks instantly
        const fresh = await measureElements(true);
        if (fresh.length > 0) {
          blocks = fresh;
          if (cacheKey) shimmerCache.set(cacheKey, fresh);
        }
      }
    } finally {
      measuring = false;
    }
  };

  // Lifecycle
  onMount(async () => {
    ensureKeyframes();
    await update();

    // Setup ResizeObserver
    if (innerRef && typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        handleResize();
      });
      resizeObserver.observe(innerRef);
    }
  });

  onDestroy(() => {
    if (resizeObserver) {
      resizeObserver.disconnect();
    }
  });

  // Reactive update when loading changes
  $effect(() => {
    if (innerRef) {
      update();
    }
  });
</script>

<!-- Template -->
<div
  class="outer"
  style="--border: {border}; --border-radius: {borderRadius}; --box-shadow: {boxShadow}; --bg-color: {bgColor}; --padding: {padding};"
>
  <div bind:this={innerRef} class="inner">
    <!-- SKELETON: Show on first load when loading -->
    {#if loading && skeleton && !hasLoadedOnce}
      <div class="layer">
        {@render skeleton?.()}
      </div>
    {:else}
      <!-- CONTENT: Show when not loading OR loading + already loaded once -->
      <div class="layer">
        {@render children()}
      </div>
    {/if}

    <!-- SHIMMER BLOCKS OVERLAY -->
    {#if loading && blocks.length > 0}
      {#each blocks as b (b.id)}
        <div
          class="shimmer-block"
          style="
            top: {b.top}px;
            left: {b.left}px;
            width: {b.width}px;
            height: {b.height}px;
            border-radius: {b.borderRadius};
            background: {b.background};
          "
        >
          <div class="wave"></div>
        </div>
      {/each}
    {/if}
  </div>
</div>

<!-- Styles -->
<style>
  .outer {
    width: 100%;
    border: var(--border, 1px solid #e5e7eb);
    border-radius: var(--border-radius, 8px);
    box-shadow: var(--box-shadow, 0 2px 8px rgba(0, 0, 0, 0.05));
    background-color: var(--bg-color, #ffffff);
    padding: var(--padding, 1.5rem);
    box-sizing: border-box;
    overflow: hidden;
    position: relative;
  }

  .inner {
    position: relative;
    width: 100%;
    min-height: 10px;
  }

  .layer {
    position: relative;
    z-index: 1;
  }

  .shimmer-block {
    position: absolute;
    z-index: 2;
    pointer-events: none;
    overflow: hidden;
    box-sizing: border-box;
  }

  .wave {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      90deg,
      transparent 25%,
      rgba(255, 255, 255, 0.8) 50%,
      transparent 75%
    );
    animation: svelte-auto-shimmer-move 1.2s infinite linear;
    background-size: 200% 100%;
  }

  @keyframes svelte-auto-shimmer-move {
    0% {
      background-position: 200% 0;
    }
    100% {
      background-position: -200% 0;
    }
  }
</style>
