// Fotos de animales: Unsplash (licencia libre, se pueden usar gratis en una tienda).
// https://unsplash.com/license

/** focus: punto de la foto original que tiene que quedar a la vista al recortar (0 a 1). */
export function unsplash(id: string, width = 1600, height?: number, focus?: { x: number; y: number }) {
  const size = height ? `&w=${width}&h=${height}` : `&w=${width}`;
  const crop = focus ? `&crop=focalpoint&fp-x=${focus.x}&fp-y=${focus.y}` : "";
  return `https://images.unsplash.com/${id}?auto=format&fit=crop${crop}${size}&q=75`;
}

export const photos = {
  heroPromo: unsplash("photo-1596492784531-6e6eb5ea9993", 1800, 1000, { x: 0.6, y: 0.3 }),
  heroCat: unsplash("photo-1736604749191-266e9bdbb2ad", 1800, 1100),
  heroPoints: unsplash("photo-1558788353-f76d92427f16", 1800, 1100),

  dogTile: unsplash("photo-1693615775129-f2004d6e3e0b", 1000, 1000),
  catTile: unsplash("photo-1782091767003-531e678d7a72", 1000, 1000),
  menuDog: unsplash("photo-1561037404-61cd46aa615b", 600, 760),
  menuCat: unsplash("photo-1597838816882-4435b1977fbe", 600, 760),
  // Otras mascotas: un conejo blanco (la misma foto, recortada para cada lugar). En la foto grande va
  // espejada (flip=h), así el conejo queda a la derecha y el título no lo tapa.
  otherPetsHero: `${unsplash("photo-1591561582301-7ce6588cc286", 1800, 1100)}&flip=h`,
  otherPetsTile: unsplash("photo-1591561582301-7ce6588cc286", 1000, 1000, { x: 0.42, y: 0.6 }),
  menuOtherPets: unsplash("photo-1591561582301-7ce6588cc286", 600, 760, { x: 0.42, y: 0.6 }),

  dogAndCat: unsplash("photo-1450778869180-41d0601e046e", 1400, 1000),
  shopWindow: unsplash("photo-1780859037342-45befe40367a", 1400, 1000),
  promoBanner: unsplash("photo-1773710982462-c48b93f4525c", 1800, 700),
  brandsBanner: unsplash("photo-1548199973-03cce0bbc87b", 1800, 700),
  contactBanner: unsplash("photo-1765382119933-77efd0ee2921", 1800, 700),
  accountCat: unsplash("photo-1647806422508-0322f33e270b", 1000, 1000),
  notFoundDog: unsplash("photo-1583337130417-3346a1be7dee", 1000, 1000),

  catDogFood: unsplash("photo-1714068691210-073dc52c6c1d", 1600, 1000),
  catCatFood: unsplash("photo-1764576504536-dbdfa4cb1d9a", 1600, 1000),
  catDogWet: unsplash("photo-1591946559594-8c6d3b7391eb", 1600, 1000),
  catCatWet: unsplash("photo-1558993457-4bc6ec2c3734", 1600, 1000),
  catDogSnacks: unsplash("photo-1568640347023-a616a30bc3bd", 1600, 1000),
  catCatSnacks: unsplash("photo-1781187109836-36956dace181", 1600, 1000),
  catDogToys: unsplash("photo-1535294435445-d7249524ef2e", 1600, 1000),
  catCatToys: unsplash("photo-1638826595775-e2eae86cda8e", 1600, 1000),
  catDogAccessories: unsplash("photo-1708062270853-ee7c66b69f07", 1600, 1000),
  catCatAccessories: unsplash("photo-1545249390-6bdfa286032f", 1600, 1000),
  catLitter: unsplash("photo-1727510153658-643787acb16a", 1600, 1000),
};
