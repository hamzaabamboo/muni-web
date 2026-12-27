import { useSyncExternalStore } from "react";

const subscribe = () => () => undefined;

// False on the server and in the first render over its markup, true afterwards. Text that
// depends on the visitor's clock must match the built page until then, or React rebuilds it.
export const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
