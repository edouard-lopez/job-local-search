<script setup>
import { ref } from "vue";
import { t } from "../../i18n/index.js";

/** Shows « #id »; a click copies the id to the clipboard and the tooltip confirms it. */
const props = defineProps({ id: { type: [Number, String], required: true } });
const copied = ref(false);

async function copy() {
  await navigator.clipboard.writeText(String(props.id));
  copied.value = true;
  setTimeout(() => (copied.value = false), 2000);
}
</script>

<template>
  <button type="button" class="ico w-auto px-2 font-mono text-xs" :title="copied ? t('action-copy-id-done') : t('action-copy-id', id)"
    :aria-label="t('action-copy-id', id)" @click.stop="copy">#{{ id }}</button>
</template>
