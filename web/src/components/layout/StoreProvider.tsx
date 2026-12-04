"use client";

import { createContext, use, type ReactNode } from "react";
import { storeDefaults } from "@/config/store";
import type { StoreSettings } from "@/lib/types";

const StoreContext = createContext<StoreSettings>(storeDefaults);

/** Pasa los datos del local (de la planilla) a los componentes que corren en el navegador. Va en layout.tsx. */
export function StoreProvider({ store, children }: { store: StoreSettings; children: ReactNode }) {
  return <StoreContext value={store}>{children}</StoreContext>;
}

/** Datos del local, para componentes "use client". En el servidor se usa getStore() de lib/catalog. */
export function useStore() {
  return use(StoreContext);
}
