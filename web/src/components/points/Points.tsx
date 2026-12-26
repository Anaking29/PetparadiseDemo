"use client";

import { createContext, use, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Bone, Check, Gift, LoaderCircle, MapPin, Package, Percent, Sparkles, Ticket, Truck } from "lucide-react";
import { useStore } from "@/components/layout/StoreProvider";
import { SectionHeading } from "@/components/ui/Section";
import { cn, formatNumber, formatPoints } from "@/lib/format";
import { parseDni, type PointsAnswer, type PointsProgram } from "@/lib/puntos";
import { whatsappLink } from "@/lib/whatsapp";

type Found = { dni: string; answer: PointsAnswer };

const PointsContext = createContext<{
  program: PointsProgram | null;
  found: Found | null;
  setFound: (found: Found | null) => void;
}>({ program: null, found: null, setFound: () => {} });

/** Une el formulario del DNI con los premios: al consultar, cada premio dice si alcanza o cuánto falta. */
export function PointsProvider({ program, children }: { program: PointsProgram | null; children: ReactNode }) {
  const [found, setFound] = useState<Found | null>(null);
  // Los premios que llegan con la consulta son los de este momento. Los de la página pueden tener unos minutos.
  return <PointsContext value={{ program: found?.answer ?? program, found, setFound }}>{children}</PointsContext>;
}

/** El recuadro donde se pone el DNI y aparecen los puntos. */
export function PointsCheck() {
  const { found, setFound } = use(PointsContext);
  const [again, setAgain] = useState(false);
  return (
    <div className="rounded-3xl bg-white p-6 text-ink shadow-xl shadow-brand-950/20 sm:p-8">
      {found ? (
        <Balance
          found={found}
          onAgain={() => {
            setAgain(true);
            setFound(null);
          }}
        />
      ) : (
        <DniForm autoFocus={again} onFound={setFound} />
      )}
    </div>
  );
}

const problems = {
  dni: "Fijate el DNI: tienen que ser 7 u 8 números.",
  tooMany: "Hiciste muchas consultas seguidas. Probá de nuevo en unos minutos.",
  failed: "No pudimos ver tus puntos. Probá de nuevo en un rato.",
};

function DniForm({ autoFocus, onFound }: { autoFocus: boolean; onFound: (found: Found) => void }) {
  const [problem, setProblem] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function search(event: FormEvent) {
    event.preventDefault();
    if (searching) return;
    const dni = parseDni(input.current?.value);
    if (!dni) {
      setProblem(problems.dni);
      input.current?.focus();
      return;
    }
    setProblem(null);
    setSearching(true);
    try {
      const response = await fetch("/api/puntos", { method: "POST", body: JSON.stringify({ dni }) });
      if (response.ok) return onFound({ dni, answer: (await response.json()) as PointsAnswer });
      setProblem(response.status === 429 ? problems.tooMany : problems.failed);
    } catch {
      setProblem(problems.failed);
    }
    setSearching(false);
  }

  return (
    <form onSubmit={search} noValidate>
      <label htmlFor="dni" className="block font-display text-2xl font-semibold">
        Poné tu DNI
      </label>
      <p id="dni-ayuda" className="mt-1 text-sm text-gray-600">
        Solo los números. No hace falta contraseña.
      </p>
      {/* Sin name: si aprietan Enter antes de que cargue la página, el navegador pondría el DNI en la dirección. */}
      <input
        ref={input}
        id="dni"
        type="text"
        inputMode="numeric"
        autoComplete="off"
        maxLength={12}
        autoFocus={autoFocus}
        placeholder="Ej.: 12345678"
        aria-invalid={problem === problems.dni}
        aria-describedby={problem ? "dni-problema" : "dni-ayuda"}
        className="mt-4 w-full rounded-2xl bg-cream px-4 py-3.5 text-lg font-bold ring-1 ring-black/10 outline-none placeholder:font-normal placeholder:text-gray-500 focus:ring-2 focus:ring-brand-500"
      />
      <p id="dni-problema" role="alert" className={cn("text-sm font-bold text-coral-600", problem && "mt-2")}>
        {problem}
      </p>
      <button
        type="submit"
        aria-disabled={searching}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 py-3.5 text-lg font-extrabold text-white transition hover:bg-brand-700 aria-disabled:bg-brand-600/70"
      >
        {searching && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
        {searching ? "Buscando…" : "Ver mis puntos"}
      </button>
      <a href="#tus-datos" className="mt-3 block text-center text-sm font-bold text-brand-700 underline-offset-4 hover:underline">
        Qué hacemos con tu DNI
      </a>
    </form>
  );
}

function Balance({ found: { dni, answer }, onAgain }: { found: Found; onAgain: () => void }) {
  const store = useStore();
  const heading = useRef<HTMLHeadingElement>(null);
  // Reemplaza al formulario: con el foco acá, los lectores de pantalla leen el resultado.
  // En el celular, al cerrarse el teclado podía quedar tapado por el encabezado.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "nearest" });
  }, []);

  const { points, rewards } = answer;
  const byPoints = [...rewards].sort((a, b) => a.points - b.points);
  const reached = byPoints.filter((reward) => reward.points <= points).reverse();
  const next = byPoints.find((reward) => reward.points > points);

  return (
    <>
      <p className="text-sm font-bold text-gray-600">DNI {formatNumber(Number(dni))}</p>
      {points === 0 ? (
        <>
          <h2 ref={heading} tabIndex={-1} className="mt-1 scroll-mt-44 text-2xl font-semibold outline-none">
            Este DNI todavía no tiene puntos
          </h2>
          <p className="mt-2 text-gray-600">
            Decinos tu DNI cuando compres en el local y empezás a sumar. Si ya lo hiciste, fijate que esté bien escrito o{" "}
            <a
              href={whatsappLink(store.whatsapp, `¡Hola ${store.name}! Compré en el local y no veo mis puntos en la página.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-brand-700 underline"
            >
              escribinos por WhatsApp
            </a>
            .
          </p>
        </>
      ) : (
        <>
          <h2 ref={heading} tabIndex={-1} className="mt-1 flex scroll-mt-44 items-baseline gap-2 font-display text-6xl font-semibold text-brand-700 outline-none">
            {formatNumber(points)} <span className="text-2xl text-ink">{points === 1 ? "punto" : "puntos"}</span>
          </h2>
          {reached.length > 0 ? (
            <>
              <p className="mt-4 font-extrabold">{reached.length === 1 ? "Ya te alcanza para:" : "Ya te alcanza para uno de estos:"}</p>
              <ul className="mt-2 space-y-1.5">
                {reached.slice(0, 4).map((reward) => (
                  <li key={reward.id} className="flex gap-2 font-semibold">
                    <Check className="mt-0.5 size-5 shrink-0 text-brand-600" aria-hidden="true" /> {reward.name}
                  </li>
                ))}
              </ul>
              <p className="mt-4 flex gap-2 rounded-2xl bg-brand-50 px-4 py-3 text-sm font-bold text-brand-800">
                <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>Para canjear, vení al local con tu DNI: {store.contact.address}.</span>
              </p>
            </>
          ) : (
            next && (
              <p className="mt-3 text-gray-700">
                Te faltan <strong>{formatPoints(next.points - points)}</strong> para: {next.name}.
              </p>
            )
          )}
        </>
      )}
      <button type="button" onClick={onAgain} className="mt-5 text-sm font-extrabold text-brand-700 underline-offset-4 hover:underline">
        Consultar otro DNI
      </button>
    </>
  );
}

const rewardIcons = { bone: Bone, truck: Truck, ticket: Ticket, gift: Gift, percent: Percent, package: Package };

export function Rewards() {
  const { program, found } = use(PointsContext);
  if (!program?.rewards.length) return null;
  const points = found?.answer.points;
  return (
    <section className="container-page mt-14">
      <SectionHeading title="Premios para canjear" subtitle="Elegí el tuyo y canjealo en el local, con tu DNI." />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {program.rewards.map((reward) => {
          const Icon = rewardIcons[reward.icon];
          return (
            <li key={reward.id} className="flex flex-col rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-14 place-items-center rounded-2xl bg-mango-100 text-mango-700">
                  <Icon className="size-7" aria-hidden="true" />
                </span>
                <span className="flex items-center gap-1 whitespace-nowrap rounded-full bg-brand-50 px-3 py-1 text-sm font-extrabold text-brand-700">
                  <Sparkles className="size-3.5" aria-hidden="true" /> {formatPoints(reward.points)}
                </span>
              </div>
              <h3 className="mt-4 text-xl font-semibold">{reward.name}</h3>
              <p className="mt-1 flex-1 text-sm text-gray-600">{reward.description}</p>
              {points !== undefined && <Progress points={points} needed={reward.points} />}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Progress({ points, needed }: { points: number; needed: number }) {
  if (points >= needed) {
    return (
      <p className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 py-2.5 text-sm font-extrabold text-white">
        <Check className="size-4" aria-hidden="true" /> Ya lo podés canjear
      </p>
    );
  }
  return (
    <div className="mt-4">
      <div className="h-2 overflow-hidden rounded-full bg-brand-50">
        <div className="h-full rounded-full bg-brand-400" style={{ width: `${(points / needed) * 100}%` }} />
      </div>
      <p className="mt-1.5 text-xs font-bold text-gray-600">Te faltan {formatPoints(needed - points)}</p>
    </div>
  );
}
