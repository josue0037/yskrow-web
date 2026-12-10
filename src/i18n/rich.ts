/**
 * Títulos con una parte en serif: el texto entre asteriscos (`*así*`) se muestra con <em>.
 * Ej.: "*Proyectos que ya* están funcionando" → [{ text: "Proyectos que ya", em: true }, { text: " están funcionando", em: false }]
 */
export interface RichPart {
  text: string;
  em: boolean;
}

export function richParts(text: string): RichPart[] {
  return text
    .split("*")
    .map((chunk, i) => ({ text: chunk, em: i % 2 === 1 }))
    .filter((part) => part.text.length > 0);
}

/** El mismo texto sin las marcas, para atributos y metadatos. */
export function plainText(text: string): string {
  return text.replaceAll("*", "");
}
