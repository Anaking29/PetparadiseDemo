"use client";

import Link from "next/link";
import { UserRound } from "lucide-react";
import { useDemoUser } from "@/lib/demo-auth";
import { formatNumber, formatPoints } from "@/lib/format";

export function AccountButton() {
  const user = useDemoUser();
  return (
    <Link
      href="/cuenta"
      className="flex items-center gap-2 rounded-full p-2 transition hover:bg-white/10 lg:pr-3"
      aria-label={user ? `Mi cuenta: ${formatPoints(user.points)}` : "Ingresar a mi cuenta"}
    >
      <UserRound className="size-6" aria-hidden="true" />
      <span className="hidden text-left leading-tight lg:block">
        {user ? (
          <>
            <span className="block text-xs opacity-80">Hola, {user.name.split(" ")[0]}</span>
            <span className="block text-sm font-extrabold text-mango-200">{formatNumber(user.points)} pts</span>
          </>
        ) : (
          <>
            <span className="block text-xs opacity-80">Mi cuenta</span>
            <span className="block text-sm font-extrabold">Ingresá</span>
          </>
        )}
      </span>
    </Link>
  );
}
