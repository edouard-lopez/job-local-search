<script setup>
import TopBar from "./components/organisms/TopBar.vue";
import AppFooter from "./components/organisms/AppFooter.vue";
import UpdateBanner from "./components/molecules/UpdateBanner.vue";
import { useAppUpdate } from "./composables/useAppUpdate.js";

const { needRefresh, reload, dismiss } = useAppUpdate();
</script>

<template>
  <div class="flex min-h-screen flex-col md:h-screen">
    <UpdateBanner v-if="needRefresh" @reload="reload" @dismiss="dismiss" />
    <TopBar />
    <main class="min-h-0 flex-1">
      <RouterView />
    </main>
    <AppFooter />
  </div>
</template>
