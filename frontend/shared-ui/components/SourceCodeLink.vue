<template>
  <a
    v-if="sourceURL"
    :href="sourceURL"
    class="shrink-0 rounded-sm text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
    target="_blank"
    rel="noopener noreferrer"
  >
    {{ $t('globals.terms.sourceCode') }}
  </a>
</template>

<script setup>
const sourceURL = import.meta.env.VITE_LIBREDESK_SOURCE_URL
</script>
