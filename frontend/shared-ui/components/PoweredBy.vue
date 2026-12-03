<template>
  <span
    data-testid="powered-by"
    class="rounded-sm text-center text-xs font-normal text-muted-foreground"
  >
    {{ $t('email.footer.poweredBy', { brand: brandName || 'OKAI' }) }}
  </span>
</template>

<script setup>
defineProps({
  brandName: {
    type: String,
    default: ''
  }
})
</script>
