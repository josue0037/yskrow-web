// Datos del sitio. Fuente: CV de Yael (PDF) y decisiones tomadas con él.
// Reglas: nada inventado, sin nombre de clientes sin permiso, sin teléfono ni correo personal.
import type { Lang } from "../i18n/ui";

type Localized = Record<Lang, string>;

export const contactEmail = "contacto@yskrow.com";

export const links = {
  linkedin: "https://www.linkedin.com/in/josue-yael-serrano-cano-13089b2a0",
  githubPersonal: "https://github.com/josue0037",
  githubBrand: "https://github.com/yskrow",
  instagram: "https://instagram.com/yskrow",
  youtube: "https://youtube.com/@yskrow",
  tiktok: "https://tiktok.com/@yskrow",
  x: "https://x.com/yskrow_",
} as const;

/** Slugs de Simple Icons para la marquesina. Si un slug no existe en la versión instalada, se muestra solo el nombre. */
export const tech = [
  { slug: "linux", name: "Linux" },
  { slug: "docker", name: "Docker" },
  { slug: "git", name: "Git" },
  { slug: "postgresql", name: "PostgreSQL" },
  { slug: "mysql", name: "MySQL" },
  { slug: "nodedotjs", name: "Node.js" },
  { slug: "react", name: "React" },
  { slug: "angular", name: "Angular" },
  { slug: "php", name: "PHP" },
  { slug: "astro", name: "Astro" },
  { slug: "firebase", name: "Firebase" },
  { slug: "cloudflare", name: "Cloudflare" },
  { slug: "rust", name: "Rust" },
  { slug: "tauri", name: "Tauri" },
  { slug: "kotlin", name: "Kotlin" },
  { slug: "unity", name: "Unity" },
  { slug: "arduino", name: "Arduino" },
] as const;

export interface Project {
  id: string;
  name: string;
  /** Color de fondo del póster. */
  color: string;
  /** "dark" = texto blanco sobre el color, "light" = texto oscuro. */
  tone: "dark" | "light";
  /** Ocupa dos columnas en el bento de escritorio. */
  wide: boolean;
  kind: Localized;
  status: Localized;
  description: Localized;
  /** Texto libre o por idioma. */
  stack: string | Localized;
  /** Ruta a una captura real en /public. Sin captura se dibuja una pantalla genérica. */
  shot?: string;
  /** A dónde lleva el póster: una URL pública (repo, demo) o un post del blog ("/blog/..."). */
  href?: string;
}

export const projects: Project[] = [
  {
    id: "ventas",
    name: "Sistema de ventas",
    color: "#2747d8",
    tone: "dark",
    wide: true,
    kind: { es: "Sistema empresarial", en: "Business system" },
    status: { es: "En uso", en: "In use" },
    description: {
      es: "Colaboré en los módulos de ventas, inventario, proveedores, clientes y tickets con código de barras para una empresa comercial. Entregado y en uso diario.",
      en: "I helped build the sales, inventory, suppliers, customers and barcode ticket modules for a retail company. Delivered and in daily use.",
    },
    stack: "Java · Swing · MySQL · iText",
    shot: "/img/proyectos/ventas.webp",
    href: "/blog/sistema-ventas/",
  },
  {
    id: "possys",
    name: "POSSYS",
    color: "#ff5a36",
    tone: "dark",
    wide: false,
    kind: { es: "INNOVATECNM 2026", en: "INNOVATECNM 2026" },
    status: { es: "Etapa regional", en: "Regional stage" },
    description: {
      es: "Visión por computadora e inteligencia artificial para analizar el entrenamiento.",
      en: "Computer vision and AI to analyze training sessions.",
    },
    stack: { es: "Visión por computadora · IA", en: "Computer vision · AI" },
    shot: "/img/proyectos/possys.webp",
    href: "https://github.com/josue0037/possys_v1",
  },
  {
    id: "systecad",
    name: "systecad",
    color: "#0f8b8d",
    tone: "dark",
    wide: true,
    kind: { es: "Residencia profesional", en: "Professional internship" },
    status: { es: "En curso · termina en febrero", en: "Ongoing · ends in February" },
    description: {
      es: "Gestión de infraestructura de red: catálogo de equipos en seis capas, topología y mapa, con una app para técnicos que funciona sin conexión.",
      en: "Network infrastructure management: a six-layer equipment catalog, topology and map, plus an offline-first app for field technicians.",
    },
    stack: "React Native · NestJS · PostgreSQL + PostGIS · MapLibre",
    shot: "/img/proyectos/systecad.webp",
    href: "https://systecad.pages.dev",
  },
  {
    id: "yskshop",
    name: "yskshop",
    color: "#3ddc97",
    tone: "light",
    wide: false,
    kind: { es: "Marketplace", en: "Marketplace" },
    status: { es: "En producción", en: "Live" },
    description: {
      es: "Tiendas locales vendiendo en línea: catálogo, pedidos y un panel para cada tienda.",
      en: "Local stores selling online: catalog, orders and a dashboard for each store.",
    },
    stack: "TypeScript · PostgreSQL · Prisma · Docker",
    shot: "/img/proyectos/yskshop.webp",
    href: "https://shop.yskrow.com/",
  },
  {
    id: "servidor",
    name: "Servidor de virtualización",
    color: "#e9e4d8",
    tone: "light",
    wide: true,
    kind: { es: "Proyecto académico en equipo", en: "Team academic project" },
    status: { es: "Configuración y pruebas", en: "Setup and testing" },
    description: {
      es: "Ubuntu Server con KVM, QEMU y libvirt: máquinas virtuales con almacenamiento persistente en un SSD externo, acceso remoto con Remmina (VNC/RDP) y un NAS accesible por web con Apache2. Yo hice la configuración y las pruebas.",
      en: "Ubuntu Server with KVM, QEMU and libvirt: virtual machines with persistent storage on an external SSD, remote access through Remmina (VNC/RDP) and a web-accessible NAS with Apache2. I handled the setup and testing.",
    },
    stack: "Ubuntu Server · KVM · QEMU · libvirt · Apache2",
  },
];

export interface Service {
  /** Nombre corto que se usa en el comando de la terminal. */
  cmd: string;
  glyph: string;
  title: Localized;
  description: Localized;
  includes: Record<Lang, string[]>;
  audience: Localized;
}

export const services: Service[] = [
  {
    cmd: "sistemas",
    glyph: "{ }",
    title: { es: "Sistemas a la medida", en: "Custom systems" },
    description: {
      es: "Punto de venta, inventario o tienda en línea hecho para cómo trabaja tu negocio.",
      en: "Point of sale, inventory or online store built around how your business works.",
    },
    includes: {
      es: ["Análisis de tu operación", "Base de datos y panel web", "Capacitación y soporte"],
      en: ["Review of how you operate", "Database and web dashboard", "Training and support"],
    },
    audience: { es: "tiendas, talleres y negocios en crecimiento", en: "shops, workshops and growing businesses" },
  },
  {
    cmd: "web",
    glyph: "</>",
    title: { es: "Sitios web y landings", en: "Websites and landing pages" },
    description: {
      es: "Páginas rápidas e interactivas que explican lo que haces y convierten visitas en contactos.",
      en: "Fast, interactive pages that explain what you do and turn visits into inquiries.",
    },
    includes: {
      es: ["Diseño y desarrollo", "Animación e interacción", "Publicación y dominio"],
      en: ["Design and development", "Animation and interaction", "Hosting and domain setup"],
    },
    audience: { es: "marcas personales, pymes y lanzamientos", en: "personal brands, small businesses and launches" },
  },
  {
    cmd: "apps",
    glyph: "[=]",
    title: { es: "Apps con IA", en: "AI-assisted apps" },
    description: {
      es: "Apps para el teléfono, la computadora o ambos, desarrolladas con apoyo de IA para entregarte antes.",
      en: "Apps for phones, computers or both, built with the help of AI so you get them sooner.",
    },
    includes: {
      es: ["Apps móviles", "Apps de escritorio", "Multiplataforma: un solo código para varios sistemas"],
      en: ["Mobile apps", "Desktop apps", "Cross-platform: one codebase for several systems"],
    },
    audience: { es: "negocios que necesitan una herramienta propia", en: "businesses that need a tool of their own" },
  },
  {
    cmd: "soporte",
    glyph: "#_",
    title: { es: "Soporte e infraestructura", en: "Support and infrastructure" },
    description: {
      es: "Mantenimiento de equipos, redes y respaldos para que tu operación no se detenga.",
      en: "Hardware maintenance, networks and backups so your operation keeps running.",
    },
    includes: {
      es: ["Mantenimiento preventivo y correctivo", "Instalación y documentación de red", "Respaldos y seguridad básica"],
      en: ["Preventive and corrective maintenance", "Network installation and documentation", "Backups and basic security"],
    },
    audience: { es: "oficinas, escuelas y comercios", en: "offices, schools and stores" },
  },
];

export const steps: { title: Localized; text: Localized }[] = [
  {
    title: { es: "Diagnóstico", en: "Discovery" },
    text: { es: "Una llamada para entender qué necesitas y qué ya tienes.", en: "A call to understand what you need and what you already have." },
  },
  {
    title: { es: "Propuesta", en: "Proposal" },
    text: { es: "Alcance, tiempos y costo por escrito antes de empezar.", en: "Scope, timeline and cost in writing before we start." },
  },
  {
    title: { es: "Entregas cortas", en: "Short iterations" },
    text: {
      es: "Avances cada semana que puedes probar. Uso IA como Claude para ir más rápido y reviso todo yo.",
      en: "Weekly progress you can try out. I use AI such as Claude to move faster, and I review everything myself.",
    },
  },
  {
    title: { es: "Soporte", en: "Support" },
    text: { es: "Capacitación, documentación y ajustes después de entregar.", en: "Training, documentation and adjustments after delivery." },
  },
];

export const education: { title: Localized; detail: Localized }[] = [
  {
    title: { es: "Ingeniería en Sistemas Computacionales", en: "B.Eng. in Computer Systems Engineering" },
    detail: {
      es: "TES de Villa Guerrero · 9.º semestre · egreso estimado julio 2027",
      en: "TES Villa Guerrero · 9th semester · expected graduation July 2027",
    },
  },
  {
    title: {
      es: "Técnico en Soporte y Mantenimiento de Equipo de Cómputo",
      en: "Technical diploma in Computer Support and Maintenance",
    },
    detail: {
      es: "CECyTEM · formación dual",
      en: "CECyTEM · dual (work-study) program",
    },
  },
];

export const languages: Localized = {
  es: "Español nativo · inglés intermedio",
  en: "Spanish (native) · English (intermediate)",
};

const same = (items: string[]): Record<Lang, string[]> => ({ es: items, en: items });

export const skillGroups: { label: Localized; items: Record<Lang, string[]> }[] = [
  { label: { es: "Desarrollo", en: "Development" }, items: same(["JavaScript", "TypeScript", "Node.js", "NestJS", "React", "React Native", "Angular", "PHP", "Java", "HTML", "CSS"]) },
  { label: { es: "Bases de datos", en: "Databases" }, items: same(["PostgreSQL", "PostGIS", "MySQL", "MariaDB", "SQL Server", "Prisma"]) },
  { label: { es: "Herramientas", en: "Tools" }, items: same(["Git / GitHub", "Docker", "Linux", "SSH", "Firebase", "Cloudflare", "VirtualBox", "KVM / QEMU"]) },
  {
    label: { es: "Infraestructura", en: "Infrastructure" },
    items: {
      es: ["Redes", "Soporte técnico", "Mantenimiento de equipo"],
      en: ["Networking", "Tech support", "Hardware maintenance"],
    },
  },
  {
    label: { es: "Seguridad", en: "Security" },
    items: {
      es: ["Seguridad en aplicaciones y bases de datos (inyección SQL, 2FA, hash de contraseñas)", "Informática forense y legal (cadena de custodia)"],
      en: ["Application and database security (SQL injection, 2FA, password hashing)", "Digital forensics and legal aspects (chain of custody)"],
    },
  },
];

export const softSkills: Record<Lang, string[]> = {
  es: ["Responsabilidad y ética", "Orientación al cliente", "Trabajo en equipo", "Adaptabilidad", "Organización", "Comunicación"],
  en: ["Responsibility and ethics", "Customer focus", "Teamwork", "Adaptability", "Organization", "Communication"],
};

/** Chips cortos del perfil en la página de inicio. */
export const profileChips: Record<Lang, string[]> = {
  es: ["Bases de datos", "Redes", "Seguridad", "Soporte técnico", "Desarrollo web", "Apps multiplataforma", "Sistemas a la medida"],
  en: ["Databases", "Networking", "Security", "Tech support", "Web development", "Cross-platform apps", "Custom systems"],
};

/** Devuelve el texto en el idioma pedido, sea texto libre o por idioma. */
export function pick(value: string | Localized, lang: Lang): string {
  return typeof value === "string" ? value : value[lang];
}
