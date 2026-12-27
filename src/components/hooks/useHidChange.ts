import { startTransition, useCallback, useEffect, useState } from "react";

export type HidChange = "None" | "NotSupported" | "Connected" | "Disconnected";

export function useHidChange(onChange: (change: HidChange) => void): HidChange {
  const [hidChange, setHidChange] = useState<HidChange>("None");

  const change = useCallback(
    (change: HidChange) => {
      onChange(change);
      setHidChange(change);
    },
    [onChange]
  );

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = (next: HidChange) => {
      if (timer !== undefined) {
        clearTimeout(timer);
      }
      timer = setTimeout(() => {
        timer = undefined;
        change(next);
      }, 150);
    };
    const onConnect = () => schedule("Connected");
    const onDisconnect = () => schedule("Disconnected");

    if (navigator.hid === undefined) {
      startTransition(() => change("NotSupported"));
      return;
    }

    navigator.hid.addEventListener("connect", onConnect);
    navigator.hid.addEventListener("disconnect", onDisconnect);

    return () => {
      if (timer !== undefined) {
        clearTimeout(timer);
      }
      navigator.hid.removeEventListener("connect", onConnect);
      navigator.hid.removeEventListener("disconnect", onDisconnect);
    };
  }, [change]);

  return hidChange;
}
