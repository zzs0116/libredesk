<template>
  <div class="h-screen overflow-y-auto overscroll-contain bg-secondary">
    <div class="flex min-h-full flex-col">
      <main class="flex flex-1 items-start justify-center px-4 pb-10 pt-[15vh] sm:px-6">
        <div class="auth-content w-full max-w-sm origin-top animate-swing-in">
          <slot />
        </div>
      </main>
      <footer class="flex justify-center gap-3 px-4 pb-6">
        <PoweredBy />
        <SourceCodeLink />
      </footer>
    </div>
  </div>
</template>

<script setup>
import PoweredBy from '@shared-ui/components/PoweredBy.vue'
import SourceCodeLink from '@shared-ui/components/SourceCodeLink.vue'
</script>

<style scoped>
.auth-content > :deep(*) {
  border-radius: calc(var(--radius) + 0.25rem);
}
</style>
