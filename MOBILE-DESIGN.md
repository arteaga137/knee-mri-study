# Rodilla: de la lesión a la vuelta · diseño móvil (v69)

App web de un solo archivo (HTML + three.js). Aspecto: se conserva (fondo oscuro, ámbar, Spectral + IBM Plex).

## Nav Read
plataformas: web móvil (primera), web escritorio (igual que antes)
pestañas (5): Hoy · Antes · Operación · Curación · Aprende
  Hoy        portada del día
  Antes      Imágenes (#rm) · Comparación (#comparacion, y dentro #meniscos) · Informe (#caso, y dentro #analisis)
  Operación  #operacion → reproductor (operación, curación en 3D, menisco al doblar)
  Curación   Calendario (#curacion) · Músculos (#musculos) · Menisco (#cura-menisco); comparten el deslizador del día
  Aprende    #simulador
enlaces: uno por vista; los de versiones anteriores siguen funcionando
atrás: el reproductor tiene su botón «Salir»; cambiar de vista no añade entradas al historial

## Reglas de la capa móvil (≤ 860 px)
- Fila de vistas pegada arriba; barra de secciones abajo.
- 3D a 46svh; al leer se pega con 18svh escondidos y el lienzo se encoge con `transform` (sin cambiar la altura de la caja, para que el texto no salte). Reproductor a 44svh; en «Hoy», 210 px sin pegar.
- Un solo botón principal (ámbar) por pantalla.
- Textos en impersonal: nada de «mis medidas» ni «yo vi».
- Bloques plegables por título (`mobileFolds`, `foldBy`, `mkFold`); se abre solo el primero (`foldFirst`).
- Listas largas recortadas a 400 px con «Ver todo» (`.clamp`).
- Zonas táctiles ≥ 44 px; letra ≥ 12 px salvo rótulos sobre imágenes.
- Tokens en `:root` (líneas 11–32 de la fuente).

## Pendiente
F02 filas de controles en Resonancia · F07 explicación sobre el modelo en Aprende · F08 restos de letra pequeña · F11 CSS de base escritorio · F12 velocidad
