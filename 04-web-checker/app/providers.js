"use client";

import { useEffect } from "react";
import { initPosthog } from "@/lib/analytics";
import { captureAttribution } from "@/lib/attribution";

// Inicializa analítica + captura el origen (first-touch). Se monta una vez desde el layout.
export function Analytics() {
  useEffect(() => {
    initPosthog();
    captureAttribution();
  }, []);
  return null;
}
