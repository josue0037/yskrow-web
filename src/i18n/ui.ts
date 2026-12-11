// Textos de interfaz en los dos idiomas. Español es el idioma por defecto (ruta "/"), inglés vive en "/en/".
export const LANGS = ["es", "en"] as const;
export type Lang = (typeof LANGS)[number];

export const ui = {
  es: {
    meta: {
      homeTitle: "Yael Serrano · Sistemas, sitios web e infraestructura",
      homeDescription:
        "Estudiante de 9.º semestre de Ingeniería en Sistemas Computacionales y técnico en soporte. Desarrollo software a la medida, sitios web e infraestructura de red.",
      cvTitle: "CV · Yael Serrano",
      cvDescription: "Currículum de Josué Yael Serrano Cano: formación, proyectos y habilidades.",
    },
    nav: { projects: "Proyectos", services: "Servicios", process: "Proceso", cv: "CV", blog: "Blog", contact: "Contacto", home: "Inicio" },
    a11y: {
      openMenu: "Abrir menú",
      closeMenu: "Cerrar menú",
      mainNav: "Navegación principal",
      language: "Idioma",
      heroCanvas: "Animación interactiva: nube de caracteres",
      tech: "Tecnologías",
    },
    hero: {
      primary: "Cotizar un proyecto",
      secondary: "Ver mi CV",
      // Un mensaje por figura de la animación; "intro" es el de inicio (sin figura) y presenta a yskrow.
      scenes: {
        intro: {
          seg: "",
          title: "*Construyo sistemas* que tu negocio usa desde el primer día.",
          lead: "Soy Yael y yskrow es mi marca: desarrollo software a la medida, sitios web e infraestructura de red. Estudio 9.º semestre de Ingeniería en Sistemas Computacionales y hoy hago mi residencia profesional.",
        },
        container: {
          seg: "/proyectos",
          title: "*Proyectos que ya* están funcionando.",
          lead: "Un sistema de ventas en uso, una tienda en línea en producción, visión por computadora en INNOVATECNM 2026 y la plataforma de red de mi residencia.",
        },
        server: {
          seg: "/servicios",
          title: "*Sistemas, sitios web* y soporte para tu negocio.",
          lead: "Punto de venta, inventario, tiendas en línea, landings interactivas y mantenimiento de equipos y redes. El alcance y el precio se acuerdan antes de empezar.",
        },
        pc: {
          seg: "/contacto",
          title: "*¿Tienes un proyecto* en mente? Hablemos.",
          lead: "Escríbeme a contacto@yskrow.com y cuéntame qué necesitas: un sistema, un sitio, soporte o un lugar en tu equipo.",
        },
        folder: {
          seg: "/cv",
          title: "*Formación y experiencia* en un solo lugar.",
          lead: "Ingeniería en Sistemas Computacionales (9.º semestre), técnico en soporte y mantenimiento de equipo de cómputo, y residencia profesional en curso hasta febrero.",
        },
      },
    },
    work: {
      title: "*Proyectos que ya* están funcionando",
      lead: "Cada caso dice qué resolví, con qué y en qué estado está.",
      nextTitle: "*El siguiente* puede ser el tuyo.",
      nextText: "Sistemas, sitios o soporte para tu negocio. Platiquemos qué necesitas.",
      nextCta: "Cotizar un proyecto",
      shot: "Captura pendiente",
    },
    services: {
      title: "*Qué puedo hacer* por tu negocio",
      lead: "Cuatro formas de trabajar juntos. El precio depende del alcance y se acuerda antes de empezar.",
      forLabel: "Para",
      cta: "Cotizar",
      ctaLong: "Cotizar este servicio",
      includesLabel: "incluye",
      forKey: "ideal para",
      choose: "Elige un servicio",
      terminal: "Detalle del servicio",
    },
    process: { title: "*Así* trabajo" },
    blog: {
      metaTitle: "Blog · Yael Serrano",
      metaDescription: "Trabajos, avances y cosas en las que estoy trabajando: sistemas, sitios web, el juego y más.",
      title: "*En qué* estoy trabajando",
      lead: "Avances, trabajos terminados y notas de lo que voy construyendo.",
      homeTitle: "*Lo último* del blog",
      seeAll: "Ver todo el blog",
      feed: "Feed",
      gallery: "Galería",
      view: "Vista",
      all: "Todo",
      filter: "Filtrar por proyecto",
      handle: "@yskrow",
      read: "Leer",
      openPost: "Abrir post",
      copyLink: "Copiar enlace",
      copied: "Enlace copiado",
      share: "Compartir",
      madeWith: "Con apoyo de",
      otherLangNote: "Post en inglés",
      back: "Volver al blog",
      related: "Más posts",
      prev: "Imagen anterior",
      next: "Imagen siguiente",
      slide: "Imagen",
      of: "de",
      zoom: "Ver imagen en grande",
      close: "Cerrar",
      empty: "Aún no hay posts de este proyecto.",
      pinned: "Fijado",
      sort: "Ordenar",
      newest: "Más recientes",
      oldest: "Más antiguos",
    },
    profile: {
      title: "*De la placa* al servidor.",
      photoAlt: "Fotografía de Yael Serrano",
      bio:
        "Estudiante de 9.º semestre de Ingeniería en Sistemas Computacionales en el TES de Villa Guerrero, con formación previa como técnico en soporte y mantenimiento de equipo de cómputo. Actualmente hago mi residencia profesional (termino en febrero) y busco proyectos donde construir sistemas completos: base de datos, backend, interfaz y despliegue.",
      fullCv: "Ver CV completo",
    },
    contact: {
      title: "*¿Tienes un proyecto* o una vacante?",
      lead: "Cuéntame qué necesitas: un sistema, un sitio, soporte o un puesto en tu equipo.",
      write: "Escribir un correo",
      subject: "Contacto desde yskrow.com",
    },
    cv: {
      kicker: "Currículum",
      summaryTitle: "Resumen",
      summary:
        "Estudiante de Ingeniería en Sistemas Computacionales (9.º semestre) y técnico en soporte y mantenimiento de equipo de cómputo. Desarrollo sistemas a la medida de punta a punta (bases de datos, backend, web y despliegue con Docker y Linux) y doy soporte a equipos e infraestructura de red. Mis fortalezas son las bases de datos, la seguridad informática, el soporte y mantenimiento, la informática forense y legal, Git, Docker y Linux. Colaboré en un sistema de ventas e inventario que hoy está en uso, llevé un proyecto de visión por computadora a la etapa regional de INNOVATECNM 2026 y hago mi residencia en gestión de infraestructura de red.",
      seeking: "Ahora",
      seekingText: "En residencia profesional hasta febrero. Abierto a proyectos de desarrollo o infraestructura.",
      languagesLabel: "Idiomas",
      education: "Formación",
      experience: "Proyectos y experiencia",
      skills: "Habilidades técnicas",
      soft: "Habilidades blandas",
      links: "Enlaces",
      back: "Volver al inicio",
      print: "Descargar CV (PDF)",
    },
    footer: { rights: "yskrow", personal: "Personal", brand: "yskrow" },
  },
  en: {
    meta: {
      homeTitle: "Yael Serrano · Systems, websites and infrastructure",
      homeDescription:
        "9th-semester Computer Systems Engineering student with a technical diploma in computer support. I build custom software, websites and network infrastructure.",
      cvTitle: "Résumé · Yael Serrano",
      cvDescription: "Résumé of Josué Yael Serrano Cano: education, projects and skills.",
    },
    nav: { projects: "Projects", services: "Services", process: "Process", cv: "Résumé", blog: "Blog", contact: "Contact", home: "Home" },
    a11y: {
      openMenu: "Open menu",
      closeMenu: "Close menu",
      mainNav: "Main navigation",
      language: "Language",
      heroCanvas: "Interactive animation: character cloud",
      tech: "Technologies",
    },
    hero: {
      primary: "Get a quote",
      secondary: "See my résumé",
      scenes: {
        intro: {
          seg: "",
          title: "*I build systems* your business can use from day one.",
          lead: "I'm Yael, and yskrow is my brand: custom software, websites and network infrastructure. I'm a 9th-semester Computer Systems Engineering student, currently doing my professional internship.",
        },
        container: {
          seg: "/projects",
          title: "*Projects* that are already running.",
          lead: "A sales system in daily use, an online store in production, computer vision at INNOVATECNM 2026, and the network platform from my internship.",
        },
        server: {
          seg: "/services",
          title: "*Systems, websites* and support for your business.",
          lead: "Point of sale, inventory, online stores, interactive landing pages, and maintenance for computers and networks. Scope and price are agreed before we start.",
        },
        pc: {
          seg: "/contact",
          title: "*Have a project* in mind? Let's talk.",
          lead: "Write to contacto@yskrow.com and tell me what you need: a system, a website, support, or a spot on your team.",
        },
        folder: {
          seg: "/resume",
          title: "*Education and experience* in one place.",
          lead: "Computer Systems Engineering (9th semester), a technical diploma in computer support and maintenance, and an ongoing professional internship through February.",
        },
      },
    },
    work: {
      title: "*Projects* already in use",
      lead: "Each case says what I solved, with which tools, and where it stands.",
      nextTitle: "*The next one* could be yours.",
      nextText: "Systems, websites or support for your business. Let's talk about what you need.",
      nextCta: "Get a quote",
      shot: "Screenshot coming",
    },
    services: {
      title: "*What I can do* for your business",
      lead: "Four ways to work together. Pricing depends on scope and is agreed before we start.",
      forLabel: "For",
      cta: "Get a quote",
      ctaLong: "Quote this service",
      includesLabel: "includes",
      forKey: "best for",
      choose: "Choose a service",
      terminal: "Service details",
    },
    process: { title: "*How* I work" },
    blog: {
      metaTitle: "Blog · Yael Serrano",
      metaDescription: "Work, progress and things I am building: systems, websites, the game and more.",
      title: "*What* I'm working on",
      lead: "Progress updates, finished work and notes on what I'm building.",
      homeTitle: "*Latest* from the blog",
      seeAll: "See the whole blog",
      feed: "Feed",
      gallery: "Gallery",
      view: "View",
      all: "All",
      filter: "Filter by project",
      handle: "@yskrow",
      read: "Read",
      openPost: "Open post",
      copyLink: "Copy link",
      copied: "Link copied",
      share: "Share",
      madeWith: "Built with help from",
      otherLangNote: "Post in Spanish",
      back: "Back to the blog",
      related: "More posts",
      prev: "Previous image",
      next: "Next image",
      slide: "Image",
      of: "of",
      zoom: "View image larger",
      close: "Close",
      empty: "No posts for this project yet.",
      pinned: "Pinned",
      sort: "Sort",
      newest: "Newest",
      oldest: "Oldest",
    },
    profile: {
      title: "*From the motherboard* to the server.",
      photoAlt: "Photo of Yael Serrano",
      bio:
        "9th-semester Computer Systems Engineering student at TES Villa Guerrero, with a prior technical diploma in computer support and maintenance. I'm currently doing my professional internship (residencia, ending in February) and looking for projects where I can build complete systems: database, backend, interface and deployment.",
      fullCv: "See full résumé",
    },
    contact: {
      title: "*Have a project* or an opening?",
      lead: "Tell me what you need: a system, a website, support, or a role on your team.",
      write: "Send an email",
      subject: "Contact from yskrow.com",
    },
    cv: {
      kicker: "Résumé",
      summaryTitle: "Summary",
      summary:
        "Computer Systems Engineering student (9th semester) with a technical diploma in computer support and maintenance. I build custom systems end to end (databases, backend, web and deployment with Docker and Linux) and support hardware and network infrastructure. My strengths are databases, information security, support and maintenance, digital forensics and legal aspects, Git, Docker and Linux. I helped build a sales and inventory system that is in daily use, took a computer vision project to the regional stage of INNOVATECNM 2026, and I'm doing my internship on network infrastructure management.",
      seeking: "Now",
      seekingText: "Doing my professional internship until February. Open to development or infrastructure projects.",
      languagesLabel: "Languages",
      education: "Education",
      experience: "Projects and experience",
      skills: "Technical skills",
      soft: "Soft skills",
      links: "Links",
      back: "Back to home",
      print: "Download résumé (PDF)",
    },
    footer: { rights: "yskrow", personal: "Personal", brand: "yskrow" },
  },
} as const;

export type UI = (typeof ui)[Lang];

export function t(lang: Lang): UI {
  return ui[lang];
}

/** Ruta equivalente en el otro idioma. `path` es la ruta sin prefijo de idioma, p. ej. "/" o "/cv/". */
export function localePath(lang: Lang, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return lang === "es" ? clean : `/en${clean === "/" ? "/" : clean}`;
}
