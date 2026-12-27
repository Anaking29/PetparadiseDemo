// El buscador. Compara lo que escribió el cliente con el nombre, la marca, la categoría y la mascota de cada producto:
// - no le importan las tildes, los plurales ni el género ("collares" encuentra "Collar", "adulta" encuentra "Adulto");
// - entiende otras formas de decir lo mismo ("comida para gatitos" encuentra "Kitten"): están en data/search-words.ts;
// - entiende los pesos ("15kg", "500 g") y los códigos ("PER-0097");
// - si una palabra no está en ningún producto, prueba con la que más se le parece ("wiskas" → "Whiskas").
// Los productos tienen que tener todas las palabras. Si no hay ninguno, muestra lo más parecido, y la página lo aclara.
import { emptyWords, notInShop, sameWords, similarWords, type WordRow } from "@/data/search-words";
import { normalizeText } from "./format";
import { getCategoryName, isOnSale } from "./product";
import { speciesLabels } from "./species";
import type { Product } from "./types";

export type SearchResult = {
  products: Product[];
  /** Si tenía errores de tipeo, la búsqueda ya corregida. */
  corrected?: string;
  /** Lo que no hay, aunque sí algo parecido, que es lo que se muestra. */
  similar: string[];
  /** Las palabras que no están en ningún producto: se muestran los que tienen las otras. */
  missing: string[];
  /**
   * Ningún producto tiene todo lo que buscó, así que son los que más se acercan. "weight": tienen todo menos el peso.
   * "words": les falta alguna palabra.
   */
  partial?: "weight" | "words";
};

/** Cuánto suma cada palabra según dónde está, o si está dicha de otra forma. Lo que coincide mejor va primero. */
const SCORE = { brand: 11, name: 10, section: 5, synonym: 5, description: 2 };
/** Una palabra a medio escribir ("euka") vale un poco menos que entera. */
const PREFIX = 0.8;

const MAX_QUERY = 120;
const MAX_WORDS = 10;
/** Las palabras de la búsqueda como las escribió el cliente, con sus tildes. */
const TYPED_WORDS = /\p{L}+\d*|\d+/gu;

const SAME = dictionary(sameWords);
const SIMILAR = dictionary(similarWords);
const NOT_IN_SHOP = new Set(roots(notInShop));
const EMPTY = new Set(roots(emptyWords));
/** Las palabras de las listas, enteras: un error de tipeo también puede ser de una de estas ("piedirtas"). */
const LISTED = [...[...sameWords, ...similarWords].map(([searched]) => searched), notInShop].join(" ").split(/\s+/);

/** Las que dicen para qué mascota es. Si pidió algo para gatos, nunca se le muestra algo que es solo para perros. */
const PETS = new Set(
  roots("perro gato otra ave conejo roedor granja @perros @gatos @otras-mascotas @aves @conejos-y-roedores @granja"),
);
/** Palabras que solas no alcanzan: si lo demás no está, no sirve mostrar todo lo que hay para perros. */
const BROAD = new Set([...PETS, ...roots("alimento seco @alimento-seco")]);

type Entry = {
  product: Product;
  /** Las palabras del producto (sus raíces) y cuánto suma cada una. */
  words: Map<string, number>;
  /** Lo que pesa, en kilos: lo que dice el nombre o la columna Peso. */
  weights: number[];
  /** Los que son para un peso del animal ("perros de 5 a 10 kg"): los dos extremos. */
  range?: [number, number];
};

/** Una palabra de la búsqueda, su raíz y las que cuentan como lo mismo, primero las que mejor le van. */
type Term = { word: string; root: string; synonyms: string[] };

export function search(products: Product[], rawQuery: string): SearchResult {
  const typed = rawQuery.slice(0, MAX_QUERY);
  const query = normalizeText(typed);
  const result: SearchResult = { products: [], similar: [], missing: [] };

  // El código que muestra la ficha de cada producto, con o sin el guion.
  const code = onlyLetters(query);
  const byCode = code ? products.filter((product) => onlyLetters(normalizeText(product.sku)) === code) : [];
  if (byCode.length > 0) return { ...result, products: byCode };

  const { words, weights } = readQuery(query);
  if (words.length === 0 && weights.length === 0) return result;

  const entries = products.map(indexProduct);
  const isKnown = (term: Term) => entries.some((entry) => score(entry, term) > 0);
  const asTyped = (word: string) => typed.match(TYPED_WORDS)?.find((part) => normalizeText(part) === word) ?? word;
  const terms: Term[] = [];

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const term = termFor(word);
    if (isKnown(term)) {
      terms.push(term);
      continue;
    }
    // "bull dog", "denta stix": separadas no dicen nada, juntas sí.
    const joined = i + 1 < words.length ? termFor(word + words[i + 1]) : null;
    if (joined && isKnown(joined)) {
      terms.push(joined);
      i++;
      continue;
    }
    // Si no es algo que se sabe que no hay, puede haber algo parecido o ser un error de tipeo.
    let meant = { term, text: asTyped(word) };
    if (!NOT_IN_SHOP.has(term.root) && !SIMILAR.has(term.root)) {
      const guess = closestWord(word, entries);
      if (!guess) {
        result.missing.push(meant.text);
        continue;
      }
      meant = { term: termFor(guess.word), text: guess.text };
      // Si suena igual ("pedigri", "wiskas") es la misma palabra: no hace falta aclararlo.
      if (guess.distance > 0) {
        result.corrected = (result.corrected ?? typed)
          .replace(TYPED_WORDS, (part) => (normalizeText(part) === word ? guess.text : part))
          .toLowerCase();
      }
      if (isKnown(meant.term)) {
        terms.push(meant.term);
        continue;
      }
    }
    const similar = { ...meant.term, synonyms: SIMILAR.get(meant.term.root) ?? [] };
    if (!isKnown(similar)) return result;
    terms.push(similar);
    result.similar.push(meant.text);
  }

  if (result.missing.length > 0 && terms.every(isBroad)) return result;

  // Con "perro y gato", los de cualquiera de los dos.
  const pets = terms.filter(isPet);
  const others = terms.filter((term) => !isPet(term));
  const forThatPet = entries.filter((entry) => pets.length === 0 || pets.some((term) => score(entry, term) > 0));
  const matches = rank(forThatPet.filter((entry) => others.every((term) => score(entry, term) > 0)), terms);
  // "7 kg" solo es el tamaño de la bolsa. "Pulgas perro 7 kg", el peso del perro.
  const canBePetWeight = !terms.every(isBroad);
  let found = matches.filter(
    (entry) => weights.length === 0 || weights.some((weight) => hasWeight(entry, weight, canBePetWeight)),
  );
  if (found.length === 0 && matches.length > 0) {
    found = closestWeights(matches, weights, terms.length > 0);
    result.partial = "weight";
  } else if (found.length === 0) {
    // "Raza" es una marca, pero en "raza caniche" no.
    if (/\braza\b/.test(query) && words.length > 1) return search(products, typed.replace(/\braza\b/gi, " "));
    found = rank(closestEntries(forThatPet, terms.filter((term) => !isBroad(term))), terms);
    result.partial = "words";
  }
  return { ...result, products: found.map(({ product }) => product) };
}

/** De mayor a menor coincidencia. Entre los que empatan, primero los más vendidos y después en el orden de la planilla. */
function rank(entries: Entry[], terms: Term[]) {
  // Que el nombre diga "Perro" no hace que un alimento para perros sea mejor que otro.
  const useful = terms.filter((term) => !isBroad(term));
  return entries
    .map((entry) => ({
      entry,
      points: useful.reduce((total, term) => total + score(entry, term), entry.product.bestSeller ? 0.001 : 0),
    }))
    .sort((a, b) => b.points - a.points)
    .map(({ entry }) => entry);
}

/** Los que tienen más palabras de las buscadas y, entre esos, los que tienen la primera ("cama" en "cama de madera"). */
function closestEntries(entries: Entry[], terms: Term[]) {
  const rated = entries.map((entry) => {
    const found = terms.filter((term) => score(entry, term) > 0);
    return { entry, points: found.length * 2 + (found.includes(terms[0]) ? 1 : 0) };
  });
  const best = Math.max(0, ...rated.map(({ points }) => points));
  return best === 0 ? [] : rated.filter(({ points }) => points === best).map(({ entry }) => entry);
}

/** El peso que pidió no está: primero los tamaños más cercanos. Si no pidió nada más que el peso, solo esos. */
function closestWeights(entries: Entry[], wanted: number[], keepAll: boolean) {
  const rated = entries.map((entry) => ({
    entry,
    // La diferencia en proporción: de 1 a 2 kg hay más que de 20 a 22.
    distance: Math.min(...entry.weights.flatMap((weight) => wanted.map((other) => Math.abs(Math.log(weight / other)))), Infinity),
  }));
  const closest = Math.min(...rated.map(({ distance }) => distance));
  return rated
    .filter(({ distance }) => keepAll || distance <= closest + 0.001)
    .sort((a, b) => (a.distance === b.distance ? 0 : a.distance - b.distance))
    .map(({ entry }) => entry);
}

function score({ words }: Entry, { word, root: wanted, synonyms }: Term) {
  let best = words.get(wanted) ?? 0;
  // Las que están en las listas ya son palabras enteras: "premio" no es el principio de "Premium".
  if (best === 0 && synonyms.length === 0 && word.length >= 3 && !/\d/.test(word)) {
    for (const [known, value] of words) if (known.startsWith(word)) best = Math.max(best, value * PREFIX);
  }
  // El orden de la lista desempata: con "cachorro", los "Puppy" van antes que los "Kitten".
  const synonym = synonyms.findIndex((other) => words.has(other));
  return synonym < 0 ? best : Math.max(best, SCORE.synonym - synonym * 0.01);
}

function isBroad({ root: word, synonyms }: Term) {
  return BROAD.has(word) || (synonyms.length > 0 && BROAD.has(synonyms[0]));
}

function isPet({ root: word, synonyms }: Term) {
  return PETS.has(word) || synonyms.some((synonym) => PETS.has(synonym));
}

function hasWeight({ weights, range }: Entry, wanted: number, canBePetWeight: boolean) {
  if (range) return canBePetWeight && range[0] <= wanted && wanted <= range[1];
  return weights.some((weight) => Math.abs(weight - wanted) < 0.001);
}

function indexProduct(product: Product): Entry {
  const words = new Map<string, number>();
  const set = (word: string, value: number) => words.set(word, Math.max(value, words.get(word) ?? 0));
  const add = (text: string, value: number) => splitWords(text).forEach((word) => set(root(word), value));

  add(product.name, SCORE.name);
  // "Adult 7+" también se encuentra con "7".
  for (const [, age] of product.name.matchAll(/(\d+)\+/g)) set(age, SCORE.name);
  if (product.brand) {
    add(product.brand.name, SCORE.brand);
    // La marca toda junta: "proplan", "royalcanin".
    set(root(splitWords(product.brand.name).join("")), SCORE.brand);
  }
  add(getCategoryName(product.category), SCORE.section);
  set(`@${product.category}`, SCORE.section);
  for (const species of product.species) {
    add(speciesLabels[species], SCORE.section);
    set(`@${species}`, SCORE.section);
  }
  if (isOnSale(product)) set("@promo", SCORE.section);
  add(product.description, SCORE.description);

  const name = withDots(normalizeText(product.name));
  const range = name.match(/\bde (\d+(?:\.\d+)?) a (\d+(?:\.\d+)?) kg\b/);
  return {
    product,
    words,
    weights: range ? [] : [...(product.weightKg ? [product.weightKg] : []), ...takeWeights(name).weights],
    range: range ? [Number(range[1]), Number(range[2])] : undefined,
  };
}

function readQuery(query: string) {
  const { weights, rest } = takeWeights(withDots(query));
  const text = rest
    // La edad: "perro de 8 años" busca los de perros mayores.
    .replace(/\b(\d+)\s*anos?\b/g, (_, years) => (Number(years) >= 7 ? " senior " : " adulto "))
    .replace(/\b\d+\s*(?:mes|meses)\b/g, " cachorro ")
    // En "razas pequeñas", "razas" no es la marca Raza.
    .replace(/\brazas?\s+(?=chic|pequen|mini|toy|small|median|medium|grand|gigant|large|maxi)/g, " ");
  const words = splitWords(text).filter((word) => !EMPTY.has(root(word)));
  return { words: words.slice(0, MAX_WORDS), weights };
}

/** Saca los pesos de un texto: "excellent 15kg" → [15] y "excellent". Los de "20 + 2 kg" son dos: 20 y 22. */
function takeWeights(text: string) {
  const weights: number[] = [];
  const rest = text.replace(
    /(\d+(?:\.\d+)?)(?:(?:\s+\+\s*|\+)(\d+(?:\.\d+)?))?\s*(kgs?|kilos?|k|grs?|gramos?|g)\b/g,
    (_, amount, extra, unit) => {
      const kilos = Number(amount) / (unit.startsWith("k") ? 1 : 1000);
      weights.push(kilos, ...(extra ? [kilos + Number(extra)] : []));
      return " ";
    },
  );
  return { weights, rest };
}

/** "7,5" → "7.5" */
function withDots(text: string) {
  return text.replace(/(\d),(\d)/g, "$1.$2");
}

function splitWords(text: string) {
  const words = withDots(normalizeText(text))
    .replace(/\bs\/o\b/g, "so") // Urinary S/O
    .replace(/\bx[- ]?small\b/g, "xsmall small")
    .match(/[a-z]+\d*|\d+(?:\.\d+)?\+?/g);
  // "2,0" y "2" son lo mismo.
  return (words ?? []).map((word) => (/^\d+\.\d+$/.test(word) ? String(Number(word)) : word));
}

function onlyLetters(text: string) {
  return text.replace(/[^a-z0-9]/g, "");
}

/** Lo que tienen en común el singular y el plural, el masculino y el femenino: "perros" y "perra" → "perr". */
function root(word: string) {
  // "canino" quedaría igual que "Canin", de Royal Canin, y "large", igual que "largo".
  if (/^canin[oa]s?$/.test(word)) return "perr";
  if (word.length < 4 || word === "large" || /[\d@]/.test(word)) return word;
  const singular = word.replace(/s$/, "");
  return singular.length > 4 ? singular.replace(/[aeo]$/, "") : singular;
}

function roots(words: string) {
  // Las que empiezan con @ son categorías y secciones: van tal cual.
  return words.split(/\s+/).map((word) => (word.startsWith("@") ? word : root(normalizeText(word))));
}

/** De cada palabra de la izquierda, las de la derecha. */
function dictionary(rows: WordRow[]) {
  const found = new Map<string, string[]>();
  for (const [searched, synonyms] of rows) {
    for (const word of roots(searched)) {
      const known = found.get(word) ?? [];
      found.set(word, [...known, ...roots(synonyms).filter((synonym) => synonym !== word && !known.includes(synonym))]);
    }
  }
  return found;
}

function termFor(word: string): Term {
  // Un número solo también puede ser un talle: "collar 3" encuentra "Collar Nato N3" y "capita 3", "Capita T3".
  const synonyms = /^\d+$/.test(word) ? [`n${word}`, `t${word}`] : (SAME.get(root(word)) ?? []);
  return { word, root: root(word), synonyms };
}

/**
 * La palabra que más se le parece a una que no está en ningún producto, o null si ninguna se parece lo suficiente.
 * Tiene que empezar igual y diferir en una letra, o dos si es larga. Las cortas, en ninguna: "talco" no es "talla".
 */
function closestWord(word: string, entries: Entry[]) {
  if (/\d/.test(word) || word.length < 4) return null;
  const known = new Map<string, { text: string; uses: number }>();
  const add = (text: string, key = normalizeText(text)) => known.set(key, { text, uses: 0, ...known.get(key) }).get(key)!.uses++;
  LISTED.forEach((text) => add(text));
  for (const { product } of entries) {
    const brand = product.brand?.name ?? "";
    const texts = [product.name, brand, getCategoryName(product.category)].join(" ");
    for (const text of texts.match(/\p{L}+/gu) ?? []) add(text);
    if (brand) add(brand, splitWords(brand).join(""));
  }

  const wanted = root(sound(word));
  let best: { word: string; text: string; distance: number; uses: number } | null = null;
  for (const [other, { text, uses }] of known) {
    if (other.length < 4 || /\d/.test(other)) continue;
    const heard = root(sound(other));
    const length = Math.max(wanted.length, heard.length);
    const distance = heard[0] === wanted[0] ? editDistance(wanted, heard) : Infinity;
    if (distance > (length < 5 ? 0 : length < 9 ? 1 : 2)) continue;
    if (!best || distance < best.distance || (distance === best.distance && uses > best.uses)) {
      best = { word: other, text, distance, uses };
    }
  }
  return best;
}

/** Cómo suena una palabra, para los errores más comunes: b/v, c/k/qu, s/z, la h, i/y y las letras dobles. */
function sound(word: string) {
  return word
    .replace(/ee/g, "i")
    .replace(/ch/g, "+")
    .replace(/h/g, "")
    .replace(/^(?:gu|w)(?=[aei])/, "u")
    .replace(/qu(?=[ei])/g, "k")
    .replace(/gu(?=[ei])/g, "g")
    .replace(/xc(?=[ei])/g, "x")
    .replace(/c(?=[eiy])/g, "s")
    .replace(/[cq]/g, "k")
    .replace(/z/g, "s")
    .replace(/v/g, "b")
    .replace(/y/g, "i")
    .replace(/(.)\1+/g, "$1");
}

/** Cuántas letras hay que cambiar, sacar, agregar o dar vuelta para pasar de una palabra a la otra. */
function editDistance(a: string, b: string) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) rows[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const change = a[i - 1] === b[j - 1] ? 0 : 1;
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + change);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
      }
    }
  }
  return rows[a.length][b.length];
}
