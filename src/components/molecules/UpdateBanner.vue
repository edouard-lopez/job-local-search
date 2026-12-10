<script setup>
import { t } from "../../i18n/index.js";

/** Tells the user a new version is ready; « Recharger » applies it, « Plus tard » hides the banner. */
defineEmits(["reload", "dismiss"]);
</script>

<template>
  <div role="alert" data-testid="update-banner"
    class="flex flex-wrap items-center justify-between gap-2 bg-emerald-700 px-4 py-2 text-white">
    <p>{{ t("pwa-update-ready") }}</p>
    <div class="flex gap-2">
      <button type="button" class="min-h-11 rounded bg-white px-3 font-medium text-emerald-800" @click="$emit('reload')">{{ t("pwa-update-reload") }}</button>
      <button type="button" class="min-h-11 rounded px-3 underline" @click="$emit('dismiss')">{{ t("pwa-update-later") }}</button>
    </div>
  </div>
</template>
