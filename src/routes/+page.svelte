<script lang="ts">
  import { onMount } from "svelte";
  import { Shimmer } from "$lib/components/shimmer/index.js";

  // Reactive state (Svelte: auto-reactive, no .value)
  let loading = $state(true);
  let user: {
    name: string;
    bio: string;
    avatar: string;
    tags: string[];
  } | null = $state(null);

  // Fetch function (simulasi data dinamis)
  const fetchData = () => {
    loading = true;

    const names = ["Ubaidillah Rahman", "Budi Santoso", "Siti Aminah"];
    const randomName = names[Math.floor(Math.random() * names.length)];

    // Simulasi async delay
    setTimeout(() => {
      user = {
        name: randomName,
        bio: "Fullstack Developer & Svelte Enthusiast.",
        avatar: "https://placehold.co/100x100/e2e8f0/475569?text=UR",
        tags: [
          "Svelte",
          "TypeScript",
          "UI/UX",
          "Frontend",
          "Backend",
          "DevOps",
        ],
      };
      loading = false;
    }, 5000);
  };

  // Fetch on mount (equivalent to onMounted)
  onMount(() => {
    fetchData();
  });
</script>

<div class="playground-container">
  <!-- Controls -->
  <div class="controls">
    <button onclick={fetchData} disabled={loading} class="btn primary">
      {loading ? "Loading..." : "Refresh Data"}
    </button>
  </div>

  <!-- Shimmer Component -->
  <!-- svelte-ignore a11y_missing_content -->
  <Shimmer
    {loading}
    cacheKey="user-profile"
    border="1px solid #e5e7eb"
    borderRadius="12px"
    boxShadow="0 4px 12px rgba(0,0,0,0.05)"
    bgColor="#ffffff"
    padding="1.5rem"
  >
    <!-- Default Slot: Real Content -->
    <div class="flex-col-center">
      {#if user?.avatar}
        <img src={user.avatar} alt={user.name} class="avatar" />
      {/if}

      <h2 class="title">{user?.name || "Loading Name..."}</h2>
      <p class="bio">{user?.bio || "Loading bio..."}</p>

      <!-- Tags with flex wrap -->
      {#if user?.tags}
        <div class="tags">
          {#each user.tags as tag (tag)}
            <span class="tag">{tag}</span>
          {/each}
        </div>
      {/if}

      <!-- Navigation Button (SvelteKit: use <a> or goto) -->
      <button class="btn action">
        <a href="/profile" style="color: white; text-decoration: none;">
          View Profile
        </a>
      </button>
    </div>

    <!-- Named Slot: Skeleton Blueprint (Svelte 5 syntax) -->
    {#snippet skeleton()}
      <div class="flex-col-center">
        <div class="avatar-placeholder"></div>
        <h2 class="title-placeholder"></h2>
        <p class="bio-placeholder"></p>

        <div class="tags">
          <span class="tag-placeholder"></span>
          <span class="tag-placeholder"></span>
          <span class="tag-placeholder"></span>
          <span class="tag-placeholder"></span>
          <span class="tag-placeholder"></span>
          <span class="tag-placeholder"></span>
        </div>

        <button class="btn action">View Profile</button>
      </div>
    {/snippet}
  </Shimmer>
</div>

<style>
  /* Container Playground Responsif */
  .playground-container {
    padding: 2rem;
    margin: 0 auto;
    font-family:
      system-ui,
      -apple-system,
      sans-serif;
  }

  .controls {
    margin-bottom: 1.5rem;
    text-align: center;
  }

  .btn {
    padding: 0.6rem 1.2rem;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    font-size: 0.875rem;
    transition: opacity 0.2s;
  }

  .btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .primary {
    background: #2563eb;
    color: white;
  }

  .action {
    background: #4f46e5;
    color: white;
    margin-top: 0.5rem;
  }

  /* Wrapper Utama */
  .flex-col-center {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    width: 100%;
  }

  /* Konten Asli */
  .avatar {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    margin-bottom: 1rem;
    object-fit: cover;
  }

  .title {
    font-size: 1.5rem;
    font-weight: 700;
    color: #111827;
    margin-bottom: 0.5rem;
    width: 100%;
  }

  .bio {
    color: #4b5563;
    line-height: 1.5;
    margin-bottom: 1rem;
    width: 100%;
  }

  /* Tags Container - Flex Wrap */
  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-bottom: 1rem;
    justify-content: center;
    width: 100%;
  }

  .tag {
    background: #eef2ff;
    color: #3730a3;
    padding: 0.25rem 0.75rem;
    border-radius: 999px;
    font-size: 0.875rem;
    font-weight: 500;
    white-space: nowrap;
  }

  /* Skeleton Placeholders */
  .avatar-placeholder {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: #e5e7eb;
    margin-bottom: 1rem;
  }

  .title-placeholder {
    width: 60%;
    height: 24px;
    background: #e5e7eb;
    border-radius: 4px;
    margin-bottom: 0.5rem;
  }

  .bio-placeholder {
    width: 100%;
    height: 16px;
    background: #e5e7eb;
    border-radius: 4px;
    margin-bottom: 1rem;
  }

  .tag-placeholder {
    display: inline-block;
    width: 60px;
    height: 24px;
    background: #e5e7eb;
    border-radius: 999px;
  }
</style>
