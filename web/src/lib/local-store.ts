// Pequeño "store" guardado en el navegador (localStorage), para usar con useSyncExternalStore.
// Lo usan el carrito y la cuenta de prueba. Cuando haya backend, la cuenta pasa al servidor.
import { useSyncExternalStore } from "react";

type Listener = () => void;

const noopSubscribe = () => () => {};

/**
 * true solo en el navegador. Sirve para no mostrar un instante "carrito vacío" o el
 * formulario de ingreso antes de leer lo guardado en localStorage.
 */
export function useHydrated() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

export function createLocalStore<T>(key: string, fallback: T) {
  const listeners = new Set<Listener>();
  let cachedRaw: string | null | undefined;
  let cachedValue: T = fallback;

  function read(): T {
    if (typeof window === "undefined") return fallback;
    const raw = window.localStorage.getItem(key);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      try {
        cachedValue = raw === null ? fallback : (JSON.parse(raw) as T);
      } catch {
        cachedValue = fallback;
      }
    }
    return cachedValue;
  }

  function write(value: T) {
    window.localStorage.setItem(key, JSON.stringify(value));
    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: Listener) {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (event.key === key) listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  return { read, write, subscribe, getServerSnapshot: () => fallback };
}

/** Estado simple en memoria (no se guarda), por ejemplo si el carrito lateral está abierto. */
export function createMemoryStore<T>(initial: T) {
  const listeners = new Set<Listener>();
  let value = initial;
  return {
    get: () => value,
    set(next: T) {
      value = next;
      listeners.forEach((listener) => listener());
    },
    subscribe(listener: Listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getServerSnapshot: () => initial,
  };
}
