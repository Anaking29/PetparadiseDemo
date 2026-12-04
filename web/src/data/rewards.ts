import type { Reward } from "@/lib/types";

// Premios de ejemplo de la tienda de puntos. Los reales se cargan en la pestaña "Premios" de la planilla;
// estos se muestran si la planilla no tiene esa pestaña o no tiene ningún premio para publicar.
export const defaultRewards: Reward[] = [
  {
    id: "snack",
    name: "Snack de regalo",
    description: "Un snack para perro o gato a elección, de hasta $3.000.",
    points: 1500,
    icon: "bone",
  },
  {
    id: "envio",
    name: "Envío gratis",
    description: "Envío sin cargo en tu próxima compra online.",
    points: 2000,
    icon: "truck",
  },
  {
    id: "descuento-5000",
    name: "$5.000 de descuento",
    description: "Cupón para usar en compras desde $30.000.",
    points: 2500,
    icon: "ticket",
  },
  {
    id: "juguete",
    name: "Juguete sorpresa",
    description: "Un juguete elegido por nuestro equipo según tu mascota.",
    points: 3500,
    icon: "gift",
  },
  {
    id: "descuento-alimento",
    name: "15% off en alimento",
    description: "15% de descuento en una bolsa de alimento seco.",
    points: 4000,
    icon: "percent",
  },
  {
    id: "bolsa-3kg",
    name: "Bolsa de alimento de 3 kg",
    description: "Elegí una bolsa de 3 kg de las marcas adheridas.",
    points: 15000,
    icon: "package",
  },
];
