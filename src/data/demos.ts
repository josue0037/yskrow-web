// Textos y datos de muestra de los ejemplos interactivos de Servicios. Nada de esto es de un cliente real.
import type { Lang } from "../i18n/ui";

type Localized = Record<Lang, string>;

export interface DemoProduct {
  id: string;
  name: Localized;
  price: number;
  stock: number;
}

export const demoProducts: DemoProduct[] = [
  { id: "cafe", name: { es: "Café molido", en: "Ground coffee" }, price: 95, stock: 12 },
  { id: "pan", name: { es: "Pan de caja", en: "Sliced bread" }, price: 48, stock: 8 },
  { id: "leche", name: { es: "Leche 1 L", en: "Milk 1 L" }, price: 28, stock: 20 },
  { id: "arroz", name: { es: "Arroz 1 kg", en: "Rice 1 kg" }, price: 36, stock: 15 },
  { id: "jabon", name: { es: "Jabón", en: "Soap" }, price: 22, stock: 5 },
  { id: "cuaderno", name: { es: "Cuaderno", en: "Notebook" }, price: 42, stock: 10 },
];

export const demoTasks: { text: Localized; done: boolean }[] = [
  { text: { es: "Confirmar pedido", en: "Confirm order" }, done: true },
  { text: { es: "Preparar entrega", en: "Prepare delivery" }, done: false },
  { text: { es: "Avisar al cliente", en: "Notify customer" }, done: false },
];

export const siteColors: { id: string; value: string; name: Localized }[] = [
  { id: "naranja", value: "#c8401f", name: { es: "Naranja", en: "Orange" } },
  { id: "azul", value: "#2747d8", name: { es: "Azul", en: "Blue" } },
  { id: "verde", value: "#0b7348", name: { es: "Verde", en: "Green" } },
  { id: "tinta", value: "#1c1c1c", name: { es: "Tinta", en: "Ink" } },
];

export const demoText = {
  es: {
    sample: "Ejemplo interactivo",
    system: {
      window: "Mi Tienda · Punto de venta",
      sell: "Vender",
      stock: "Inventario",
      today: "Ventas de hoy",
      ticket: "Ticket",
      empty: "Toca un producto para agregarlo.",
      total: "Total",
      pay: "Cobrar",
      paid: "Venta registrada. El inventario ya se actualizó.",
      remove: "Quitar uno de",
      left: "disponibles",
      low: "Por agotarse",
      restock: "Surtir",
    },
    web: {
      editor: "Pruébalo con tu nombre",
      nameLabel: "Nombre de tu negocio",
      namePlaceholder: "Tu negocio",
      color: "Color",
      mode: "Tipo de sitio",
      landing: "Landing",
      portfolio: "Portafolio",
      hello: "Hola, soy",
      portfolioNote: "Tu trabajo, tu historia y tu contacto en un solo lugar.",
      offerTitle: "¿Te interesa un portafolio virtual?",
      offer: "Podemos hacerte uno como el que estás usando ahora: yskrow.com.",
      offerCta: "Ver ejemplo",
    },
    app: {
      name: "Pendientes",
      hint: "Marca o agrega un pendiente: cambia en los dos equipos.",
      add: "Agregar pendiente",
      placeholder: "Nuevo pendiente",
      phone: "App en el teléfono",
      desktop: "App en la computadora",
      done: "listos",
    },
  },
  en: {
    sample: "Interactive example",
    system: {
      window: "My Store · Point of sale",
      sell: "Sell",
      stock: "Inventory",
      today: "Today's sales",
      ticket: "Receipt",
      empty: "Tap a product to add it.",
      total: "Total",
      pay: "Charge",
      paid: "Sale recorded. Inventory is already up to date.",
      remove: "Remove one",
      left: "left",
      low: "Running low",
      restock: "Restock",
    },
    web: {
      editor: "Try it with your name",
      nameLabel: "Your business name",
      namePlaceholder: "Your business",
      color: "Color",
      mode: "Type of site",
      landing: "Landing",
      portfolio: "Portfolio",
      hello: "Hi, I'm",
      portfolioNote: "Your work, your story and your contact details in one place.",
      offerTitle: "Want an online portfolio?",
      offer: "We can build you one like the site you're using right now: yskrow.com.",
      offerCta: "See example",
    },
    app: {
      name: "To-dos",
      hint: "Check or add a to-do: it changes on both devices.",
      add: "Add to-do",
      placeholder: "New to-do",
      phone: "App on the phone",
      desktop: "App on the computer",
      done: "done",
    },
  },
} as const;
