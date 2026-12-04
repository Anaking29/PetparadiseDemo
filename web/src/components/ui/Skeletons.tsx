// Esqueletos de carga: se muestran al instante al navegar mientras llega el contenido.
import { cn } from "@/lib/format";

function Bone({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-black/[0.06]", className)} />;
}

function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-card bg-white ring-1 ring-black/5">
      <Bone className="aspect-square rounded-none" />
      <div className="space-y-2 p-4">
        <Bone className="h-3 w-16" />
        <Bone className="h-4 w-full" />
        <Bone className="h-4 w-2/3" />
        <Bone className="mt-3 h-7 w-24" />
        <Bone className="mt-3 h-10 w-full" />
      </div>
    </div>
  );
}

/** Para categorías y marcas: encabezado, filtros y grilla de productos. */
export function CatalogSkeleton() {
  return (
    <div className="container-page pt-6" aria-busy="true" aria-label="Cargando productos">
      <Bone className="h-4 w-48" />
      <Bone className="mt-4 h-48 rounded-3xl sm:h-56" />
      <div className="mt-6 flex gap-2 overflow-hidden">
        {Array.from({ length: 6 }, (_, i) => (
          <Bone key={i} className="h-9 w-28 shrink-0 rounded-full" />
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[240px_1fr]">
        <Bone className="hidden h-96 rounded-3xl lg:block" />
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Para la ficha de producto. */
export function ProductSkeleton() {
  return (
    <div className="container-page pt-6" aria-busy="true" aria-label="Cargando producto">
      <Bone className="h-4 w-64" />
      <div className="mt-6 grid gap-8 md:grid-cols-2 lg:gap-12">
        <Bone className="aspect-square rounded-[2rem]" />
        <div className="space-y-4">
          <Bone className="h-4 w-24" />
          <Bone className="h-10 w-full" />
          <Bone className="h-10 w-3/4" />
          <Bone className="h-4 w-32" />
          <Bone className="mt-6 h-28 w-full rounded-3xl" />
          <Bone className="h-12 w-full rounded-2xl" />
          <Bone className="h-12 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
