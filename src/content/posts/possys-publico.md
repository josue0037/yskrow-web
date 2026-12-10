---
date: 2026-12-10T10:00:00-06:00
author: yael
project: possys
tags: ["MediaPipe", "WebSocket", "INNOVATECNM"]
media:
  - src: /posts/possys-publico/entrenador-alerta-en-vivo.webp
    alt: "Panel del entrenador en el momento en que llega una alerta en vivo de un usuario de prueba"
  - src: /posts/possys-publico/entrenador-alertas.webp
    alt: "Lista de alertas en tiempo real: rodillas hacia dentro y tronco o cadera, con usuario y hora"
  - src: /posts/possys-publico/usuario-inicio.webp
    alt: "App del usuario en el teléfono: comenzar entrenamiento, sesiones, score y alertas de la semana"
  - src: /posts/possys-publico/usuario-progreso.webp
    alt: "Progreso del usuario: promedio de score, técnica en las últimas sesiones e historial"
links:
  - label: "Repositorio en GitHub"
    href: "https://github.com/josue0037/possys_v1"
---

Hice público el repositorio de POSSYS, el sistema de monitoreo de técnica para entrenamiento de fuerza con el que mi equipo llegó a la etapa regional de INNOVATECNM 2026.

Mi parte fue el envío de alertas en tiempo real: cuando el motor detecta valgo de rodilla o mala postura de espalda, la alerta viaja por WebSocket desde la estación o el teléfono hasta el panel del entrenador.

Las capturas son de una instalación local con datos de prueba (personas ficticias).
