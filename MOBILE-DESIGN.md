# Rodilla: de la lesión a la vuelta · diseño móvil (v61)

App web de un solo archivo (HTML + three.js). Aspecto: se conserva (fondo oscuro, ámbar, Spectral + IBM Plex).

## Nav Read
plataformas: web móvil (primera), web escritorio (igual que antes)
pestañas (5): Hoy · Antes · Operación · Curación · Aprende
  Hoy        portada del día
  Antes      Tus imágenes (#rm) · 2024 vs 2026 (#comparacion) · Forma del menisco (#meniscos) · Informe en 3D (#caso) · Antes de operar (#analisis)
  Operación  #operacion → reproductor (operación, curación en 3D, menisco al doblar)
  Curación   #curacion
  Aprende    #simulador
enlaces: uno por vista, sin cambios respecto a la v60
atrás: el reproductor tiene su botón «Salir»; cambiar de vista no añade entradas al historial

## Reglas de la capa móvil (≤ 860 px)
- Fila de vistas pegada arriba; barra de secciones abajo.
- 3D a 46svh y pegado (44svh con el reproductor); en «Hoy», 210 px sin pegar.
- Bloques plegables por título (`mobileFolds`, `foldBy`, `mkFold`); se abre solo el primero (`foldFirst`).
- Listas largas recortadas a 400 px con «Ver todo» (`.clamp`).
- Zonas táctiles ≥ 44 px; letra ≥ 12 px salvo rótulos sobre imágenes.
- Tokens en `:root` (líneas 11–32 de la fuente).

## Pendiente
F02 filas de controles en Resonancia · F07 explicación sobre el modelo en Aprende · F08 restos de letra pequeña · F11 CSS de base escritorio · F12 velocidad
