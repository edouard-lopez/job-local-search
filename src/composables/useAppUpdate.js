import { useRegisterSW } from "virtual:pwa-register/vue";

/** Registers the service worker once, and exposes the « new version waiting » state. */
export function useAppUpdate() {
  const { needRefresh, updateServiceWorker } = useRegisterSW();
  return { needRefresh, reload: () => updateServiceWorker(), dismiss: () => (needRefresh.value = false) };
}
