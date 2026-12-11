# Lectura de personajes 2D · comparación interna

Este parche modifica los pintores existentes para probar materiales sin cambiar estilo por un pack externo. Guerrero femenino Mapuche: faja y separación tela/plata; Español: paño burdeos y metal más frío. Las pruebas conservan las fuentes de arte, de equipo, siluetas, pies, manos y cámara 2.5D. No añade PNG/3D al paquete ni acceso externo. Sigue como muestra, hasta elegir dirección artística.

```sh
python3 parche.py base-371.html qa.html --qa
NEWEN_WEB=/ruta/al/zip-web NEWEN_CHROME=/ruta/a/chromium node probar.cjs
python3 lamina.py
```

Omitir `--qa` en un candidato normal. `?arte-anterior` desactiva la muestra para comparación. Se hicieron 20 capturas emparejadas en Chromium, a 870×460, controlando posición, vida, cantidad de llamadas de dibujo y anclas reportadas. Alfa idéntico pixel a pixel en las 10 parejas de textura de prueba. Los cambios alcanzaron alrededor de 18% de píxeles visibles en la base del Español y 21% en la base de la Guerrera (umbral 5 unidades en algún canal); no es un benchmark de FPS. Las capturas comprueban ambos perfiles y poses, no garantizan que el juego ya tenga ocho direcciones por cada acción. Cambios sin publicar.
