// CUENTA DE PRUEBA: guarda el usuario y sus puntos solo en este navegador.
// En la versión real, las cuentas y los puntos viven en el servidor (base de datos),
// y las compras del local también suman puntos.
import { useSyncExternalStore } from "react";
import { createLocalStore } from "./local-store";
import type { Reward } from "./types";

export type PointsEntry = { id: string; date: string; label: string; points: number };
export type Coupon = { code: string; rewardId: string; name: string; date: string };
export type DemoUser = {
  name: string;
  email: string;
  points: number;
  history: PointsEntry[];
  coupons: Coupon[];
};

const userStore = createLocalStore<DemoUser | null>("pp-demo-user", null);

export function useDemoUser() {
  return useSyncExternalStore(userStore.subscribe, userStore.read, userStore.getServerSnapshot);
}

// Movimientos de ejemplo para que la cuenta de prueba no arranque vacía.
function sampleHistory(welcomeBonus: number): PointsEntry[] {
  return [
    { id: "h1", date: "2026-09-02", label: "Bono de bienvenida", points: welcomeBonus },
    { id: "h2", date: "2026-09-15", label: "Compra en el local · Dogui Adulto 15 kg", points: 389 },
    { id: "h3", date: "2026-10-04", label: "Compra online · Pedigree Adulto 21 kg", points: 524 },
    { id: "h4", date: "2026-10-28", label: "Compra online · Nutrique Toy & Mini 3 kg", points: 315 },
    { id: "h5", date: "2026-11-19", label: "Compra en el local · Snacks y piedras sanitarias", points: 412 },
  ].filter((entry) => entry.points !== 0);
}

function randomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export const demoAuth = {
  /** welcomeBonus: store.points.welcomeBonus (puntos de regalo al crear la cuenta). */
  login(name: string, email: string, welcomeBonus: number) {
    const history = sampleHistory(welcomeBonus).reverse();
    const points = history.reduce((sum, entry) => sum + entry.points, 0);
    userStore.write({ name: name.trim(), email: email.trim(), points, history, coupons: [] });
  },
  logout() {
    userStore.write(null);
  },
  redeem(reward: Reward): Coupon | null {
    const user = userStore.read();
    if (!user || user.points < reward.points) return null;
    const now = new Date().toISOString().slice(0, 10);
    const coupon: Coupon = { code: `PP-${randomCode()}`, rewardId: reward.id, name: reward.name, date: now };
    userStore.write({
      ...user,
      points: user.points - reward.points,
      history: [
        { id: coupon.code, date: now, label: `Canje · ${reward.name}`, points: -reward.points },
        ...user.history,
      ],
      coupons: [coupon, ...user.coupons],
    });
    return coupon;
  },
};
