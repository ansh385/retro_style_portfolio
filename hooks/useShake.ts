"use client";

import { useCallback, useState } from "react";

export function useShake(duration = 380) {
  const [shake, setShake] = useState(false);
  const trigger = useCallback(() => {
    setShake(true);
    setTimeout(() => setShake(false), duration);
  }, [duration]);
  return [shake, trigger] as const;
}
