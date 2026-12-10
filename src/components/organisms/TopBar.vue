<script setup>
import NotificationBell from "./NotificationBell.vue";
import SyncMenu from "./SyncMenu.vue";
import OfflineBadge from "../atoms/OfflineBadge.vue";
import { useOnline } from "../../composables/useOnline.js";
import { t } from "../../i18n/index.js";

const online = useOnline();
</script>

<template>
  <header class="flex items-center justify-between gap-4 border-b border-gray-200 px-4 py-3 dark:border-gray-800">
    <div class="min-w-0">
      <h1 class="text-lg font-semibold">{{ t("app-title") }}</h1>
      <p class="text-xs text-gray-500">{{ t("app-subtitle") }}</p>
    </div>
    <div class="flex shrink-0 items-center gap-2">
      <OfflineBadge v-if="!online" />
      <SyncMenu />
      <NotificationBell />
    </div>
  </header>
</template>
