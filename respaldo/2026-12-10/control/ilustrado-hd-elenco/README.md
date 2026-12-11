# Newen: acabado ilustrado 01 en 2.5D

Candidato reversible. Usar sobre el candidato de lectura de sprites .371 (arte + arenas HD + cadenas): SHA-256 de entrada `302e7bbc1fda47e61f8f177c033f1d3503c07347606a1c3484e8275e3b7806fc`. Nunca aplicar sobre producción sin las verificaciones del canal. `bash aplicar.sh lectura.html candidato.html` deja intacto el original. Los cinco parches verifican sus anclas; no agregan rutas de descarga, texturas de archivo ni 3D. La base y el candidato referencian los mismos 425 recursos multimedia. Match: casas/terreno, contenido y guardado no editados.

- Elenco jugable: perfiles de luz y Material dependientes de cada familia. 22 × 5 poses emparejadas con vida, agarres y número de mapas iguales. Sobre el alfa compuesto, 94/110 parejas idénticas y 16 mantienen el contorno con un máximo de 8 píxeles cambiando de lado del umbral 45, por composición con muestreo; no se editaron mapas alfa fuente. La anticipación/impacto/salida ilustrada usa el reloj visual existente, sin cambiar el del daño ni el del montaje.
- Equipo: capas, armaduras por rango, armas, escudos y espaldas registradas; respeta pivotes y armaduras a medida. Dos personajes de muestra verificados en mapa y 18 comparaciones de texturas/poses con alfa igual.
- NPC, fauna y jefes: acabado sobre el material existente, con muestras del aliado del Subsuelo, fauna y Conejo Lunar. Sin reemplazar atlas ni añadir habilidades.
- Monturas y mascota visible: acabado selectivo en el material existente. Seis monturas y Cérbero compañero de muestra, probados montaje/desmontaje, poses y eventos de poder. El inventario de mascotas no se rediseña.
- FX: trazo fino y pulso animado de contacto dentro de los pools ya existentes; FPS en Android físico no medido. No se tocaron avisos de ataque, daño ni físicas.

El acabado del juego no usa los 24 recortes provisionales de la comparación 01/10/13: esos no cubren todas las poses, equipos ni direcciones y se conservan separados. Los personajes existentes no se redibujaron cuadro por cuadro. Falta revisar cada recompensa individual y todos los jefes, medir un Android real y auditar los builds antes de usar este candidato para publicar.
