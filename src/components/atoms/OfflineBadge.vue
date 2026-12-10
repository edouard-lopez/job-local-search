<script setup>
import { t } from "../../i18n/index.js";

/** Shown while the browser has no network: the offers come from the local copy. */
</script>

<template>
  <span role="status" :title="t('pwa-offline-title')"
    class="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900 dark:bg-amber-900 dark:text-amber-100">{{ t("pwa-offline") }}</span>
</template>
