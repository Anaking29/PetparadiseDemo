"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/format";
import type { Banner } from "@/lib/types";

/** slides: los banners de la planilla (pestaña Banners), en orden. */
export function HeroCarousel({ slides }: { slides: Banner[] }) {
  const [selected, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  // Si la planilla pasa a tener menos banners mientras la página está abierta, se vuelve al primero.
  const index = selected < slides.length ? selected : 0;
  const several = slides.length > 1;

  useEffect(() => {
    if (paused || !several) return;
    const id = window.setInterval(() => setIndex((current) => (current + 1) % slides.length), 6500);
    return () => window.clearInterval(id);
  }, [paused, several, slides.length]);

  const go = (next: number) => setIndex((next + slides.length) % slides.length);

  return (
    <section className="container-page pt-5 sm:pt-6" aria-roledescription="carrusel" aria-label="Destacados">
      <div
        className="relative h-[580px] overflow-hidden rounded-[2rem] bg-brand-900 sm:h-[500px]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        {slides.map((slide, i) => {
          const active = i === index;
          return (
            <div
              key={i}
              className={cn("absolute inset-0 transition-opacity duration-700", active ? "opacity-100" : "pointer-events-none opacity-0")}
              aria-hidden={!active}
              role="group"
              aria-roledescription="diapositiva"
              aria-label={`${i + 1} de ${slides.length}`}
            >
              {/* En celular la foto va arriba y el texto abajo, para que no le tape la cara al animal. */}
              <div className="absolute inset-x-0 top-0 h-[52%] overflow-hidden sm:inset-0 sm:h-full">
                <Image
                  src={slide.image}
                  alt=""
                  fill
                  preload={i === 0}
                  sizes="(min-width: 1280px) 1232px, 100vw"
                  className={cn("object-cover transition-transform duration-[7000ms] ease-out", active && "scale-105")}
                  style={{ objectPosition: slide.imagePosition ?? "center" }}
                />
                <div className="absolute inset-0 bg-linear-to-t from-brand-900 via-brand-900/0 via-45% to-transparent sm:bg-linear-to-r sm:from-brand-950/90 sm:via-brand-950/45 sm:via-50% sm:to-transparent" />
              </div>
              <div className="relative flex h-full max-w-xl flex-col justify-end px-6 pb-16 text-white sm:justify-center sm:px-12 sm:pb-0">
                {slide.eyebrow && (
                  <span className="mb-4 w-fit rounded-full bg-mango-400 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-ink">
                    {slide.eyebrow}
                  </span>
                )}
                <h2 className="text-[2.5rem] font-semibold leading-[1.02] text-balance sm:text-6xl">{slide.title}</h2>
                {slide.text && <p className="mt-4 max-w-md text-base text-white/90 sm:text-lg">{slide.text}</p>}
                {slide.cta && (
                  <Link
                    href={slide.cta.href}
                    tabIndex={active ? 0 : -1}
                    className="mt-7 w-fit rounded-2xl bg-white px-6 py-3.5 font-extrabold text-brand-800 shadow-lg transition hover:bg-mango-200"
                  >
                    {slide.cta.label} →
                  </Link>
                )}
              </div>
            </div>
          );
        })}

        {several && (
          <>
            <div className="absolute bottom-6 left-6 flex gap-2 sm:left-12">
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Ver diapositiva ${i + 1}`}
                  aria-current={i === index}
                  className={cn("h-2.5 rounded-full transition-all", i === index ? "w-8 bg-mango-400" : "w-2.5 bg-white/60 hover:bg-white")}
                />
              ))}
            </div>
            <div className="absolute bottom-4 right-4 hidden gap-2 sm:flex">
              <button type="button" onClick={() => go(index - 1)} className="grid size-11 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white hover:text-brand-800" aria-label="Anterior">
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => go(index + 1)} className="grid size-11 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white hover:text-brand-800" aria-label="Siguiente">
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
