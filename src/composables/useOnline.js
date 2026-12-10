import { ref, onMounted, onUnmounted } from "vue";

/** Whether the browser has network, kept in sync with the online/offline events. */
export function useOnline() {
  const online = ref(navigator.onLine);
  const sync = () => (online.value = navigator.onLine);
  onMounted(() => { addEventListener("online", sync); addEventListener("offline", sync); });
  onUnmounted(() => { removeEventListener("online", sync); removeEventListener("offline", sync); });
  return online;
}
