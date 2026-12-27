// Cómo busca la gente. El buscador (lib/search.ts) ya se arregla solo con los plurales, las tildes, las palabras pegadas
// ("proplan") y los errores de tipeo ("wiskas"). Acá va lo que no puede adivinar: las palabras que se usan en lugar de
// las que dicen los productos. Para sumar una, agregala a una fila o agregá otra fila. Van separadas por espacios, y da
// lo mismo si llevan tilde o están en plural.
//
// A la derecha van palabras de los nombres de los productos, primero las que mejor le van. Con @ se nombra una sección o
// una categoría entera (@gatos, @alimento-seco), y @promo son los productos en promo.

export type WordRow = [searched: string, found: string];

/** Lo mismo, dicho de otra forma. */
export const sameWords: WordRow[] = [
  // Mascotas
  ["perrito perrita dog pichicho", "@perros"],
  ["gata michi felino cat", "@gatos"],
  ["gatito", "kitten babycat @gatos"],

  // Edad y tamaño. Muchas marcas lo ponen en inglés.
  ["cachorro cachorrito", "puppy junior starter babydog kitten babycat gatito"],
  ["puppy", "cachorro junior starter babydog"],
  ["kitten", "gatito babycat"],
  ["bebé", "babycat babydog baby starter"],
  ["senior viejo viejito mayor anciano geriátrico", "7+ 8+ mature ageing 6+ 5+ años"],
  ["chico chiquito pequeño mini small toy", "pequeño mini small toy miniature chico s xs"],
  ["mediano medium", "mediano medium m"],
  ["grande gigante large maxi giant", "grande large maxi giant l xl"],

  // Razas
  ["salchicha", "dachshund"],
  ["caniche poodle", "caniche poodle"],
  ["york yorki yorkie", "yorkshire"],
  ["pastor", "ovejero"],
  ["siamés", "siamese"],
  ["persa", "persian"],

  // Alimentos
  ["alimento comida balanceado croqueta pienso ración", "@alimento-seco @alimento-humedo nutricentro mezcla alpiste mijo girasol maíz"],
  ["bolsa bolsón", "@alimento-seco"],
  ["lata latita", "lata @alimento-humedo"],
  ["sobre sobrecito pouch", "pouch @alimento-humedo"],
  ["paté mojado blando", "@alimento-humedo"],
  ["pollo poyo", "pollo chicken"],
  ["pescado", "salmón atún merluza sardina"],
  ["golosina premio", "@snacks"],
  ["dental diente sarro", "dentastix"],

  // Cuidados
  ["castrado esterilizado sterilised sterilized neutered", "castrado esterilizado sterilised sterilized neutered"],
  ["light dieta gordo gordito sobrepeso obeso obesidad adelgazar peso", "light weight satiety reduced reducido calorie"],
  ["urinario orina cistitis", "urinary urinario"],
  ["riñón", "renal"],
  ["hígado", "hepatic"],
  ["diabetes", "diabetic"],
  ["corazón", "cardiac"],
  ["articulación cadera", "mobility"],
  ["piel pelaje alergia alérgico dermatitis picazón", "skin derma dermacomfort hypoallergenic"],
  ["hipoalergénico", "hypoallergenic"],
  ["digestivo digestión estómago panza gastro", "gastrointestinal gi digestive digest sensible"],
  ["estrés ansiedad nervioso", "calm relax"],
  ["bola pelo", "hairball hair"],
  ["interior departamento", "indoor"],
  ["medicado medicinal", "renal urinary gastrointestinal gi hepatic cardiac diabetic satiety mobility hypoallergenic derma"],

  // Piedras, antiparasitarios y accesorios
  ["piedrita arena", "@sanitarios"],
  ["aglomerante", "aglutinante"],
  ["pulga garrapata antipulga parásito", "@antiparasitarios"],
  ["pastilla comprimido masticable", "gold simparica comp"],
  ["cama camita cucha cuchita moisés colchón almohadón almohada", "cama colchoneta dona"],
  ["ropa abrigo campera pulóver suéter chaleco capa saco", "capita buzo"],
  ["arneses pechera", "arnés pretal"],
  ["arnés", "pretal"],
  ["pretal", "arnés"],
  ["paseo", "correa pretal arnés collar"],
  ["cubreasiento asiento coche", "funda"],

  // Otras mascotas
  ["pájaro pajarito loro cotorra jilguero semilla", "@aves"],
  ["canario", "alpiste mijo"],
  ["viruta aserrín sustrato", "bedywood virupack"],
  ["pellet", "bedywood"],
  ["gallina gallo pollito", "@granja"],

  ["oferta promo promoción descuento rebaja", "@promo"],
  // Marcas que se escriben muy distinto de como suenan, o que tienen otras adentro
  ["chau chao show", "chow"],
  ["yukanuba iukanuba", "eukanuba"],
  ["cuatro", "4"],
  ["purina", "chow proplan excellent dogui gati"],
];

/**
 * No es lo mismo, pero es lo más parecido que hay: la página lo aclara. Por ejemplo, contra las pulgas el local tiene
 * masticables y no pipetas. Si un día hay pipetas y lo dice el nombre del producto, aparecen esas y sin aclaración.
 */
export const similarWords: WordRow[] = [
  ["pipeta nexgard bravecto simparica frontline", "@antiparasitarios"],
  ["galleta galletita hueso huesito bocadito", "@snacks"],
  ["hámster cobayo cuis chinchilla", "@conejos-y-roedores"],
  ["manta frazada", "colchoneta cama"],
  ["casa casita casilla", "cama colchoneta"],
  ["cadena", "correa collar"],
];

/**
 * Cosas de un pet shop que hoy no están en la página. Sirve para no tomarlas como un error de tipeo ("pileta" no es
 * "pipeta") y para no mostrar cualquier cosa: con "pelota para cachorro" es mejor ofrecer preguntar por WhatsApp que una
 * lista de alimentos. Si un producto nuevo las tiene en el nombre, aparece igual: no hace falta sacarlas de acá.
 */
export const notInShop =
  "juguete pelota mordillo rascador comedero bebedero plato fuente transportadora bolso jaula pecera acuario pez peces tortuga " +
  "shampoo champú jabón perfume cepillo peine alicate cortauñas pileta bandeja arenero palita bozal chapita vitamina " +
  "remedio antibiótico vacuna";

/** Palabras que no ayudan a encontrar un producto: "precio de la bolsa para mi perro" busca "bolsa perro". */
export const emptyWords =
  "a al algo algún animal buenas busco buscar barato bueno comprar con cuánto cuesta de del desde e el económico en es favor " +
  "gracias hasta hay hola la las lo los marca más mascota me mejor mi mis n necesito nro número o para por precio producto que " +
  "quiero recomendás recomiendan sale se su talla talle tamaño tenés tienen tipo todo tu u un una unas unos valor vende venden x y " +
  "g gr gramos grs kg kgs kilo kilos";
