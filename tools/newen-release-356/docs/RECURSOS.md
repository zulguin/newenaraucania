# Newen 2.5D: recursos revisados
- [Kenney Particle Pack](https://kenney.nl/assets/particle-pack): máscaras de partículas CC0; candidato para sabores visuales adicionales.
- [Pixor / Frakassets, catálogo en chino](https://pixor.art/zh/library/elements/): efectos CC0 (salpicaduras, nubes, cascadas y lava). Revisado como referencia; no incluido en este ZIP.
- [51GameArt, catálogo en chino](https://51gameart.com/freecc): agregador, las condiciones varían por recurso. No incorporar sin verificar la ficha del autor.
- Este piloto conserva los sprites del proyecto y usa shaders y partículas originales en el código. No incorpora otros personajes ni descargas externas de runtime.
- [Grab3D · naturaleza isométrica CC0](https://grab3d.com/sprites/cozy-isometric-nature/): referencia de vegetación y rocas.
- [Pixor · puente de piedra CC0](https://pixor.art/es/library/village/bridge-stone/): referencia europea para muros y cruces; no se importa el GLB.
- El paisaje del piloto diferencia el Chile inspirado en su bosque nativo y sus senderos de tierra de las calzadas y villas de Europa. La geometría del cruce se genera localmente con texturas ya aprobadas.

- [Pixor, criaturas animadas](https://pixor.art/es/library/creatures/): revisadas como referencia CC0 para patas, zancadas y criaturas.
- [51GameArt, bases 2D](https://51gameart.com/pixel-character/Micro-Character-Bases.html): revisada como referencia de animación. No reemplaza el elenco de Newen.
- Solo se reutilizan láminas artísticas locales verificadas; no se descargan assets durante el juego.

## Bestiario de esta prueba
Los enemigos y jefes recuperados emplean las láminas de la beta de Newen 18.355. Cada entrada
de `bestiary-art.js` conserva el nombre del archivo original que se reutiliza. No se bajaron
modelos ni se añadieron paquetes comerciales. Los atlas se ajustaron para el visor 2.5D.
Las ubicaciones se conectan con la red de caminos del piloto; los parámetros de vida y daño
son para esta prueba, no una copia de la progresión de la beta.

## Apariciones, rutas y botín de eventos
Referencias de la beta Newen 18.355: newen301_misiones_libres.js,
newen297_hidden_mounts_guardians.js, newen303_lakes_pincoya_cipactli.js,
newen314_santuarios.js, newen319_ecosistemas.js, newen320_mareas.js,
newen18172_marine.js, newen18257_campeones.js, newen18257_rivales.js,
newen18257_dragones.js, newen18260_rio.js, newen18260_extra_sites.js,
newen18313_survival.js, newen348_colonial_mounts.js y newen18218_europe_story.js.

Si un hito coincide con un pueblo u otro acceso, el ramal termina cerca para no bloquearlo.
Las apariciones dinámicas conservan sectores, no coordenadas fijas para cada criatura.
El perfil de nivel y capítulo simula avance; no importa partidas de Android.
El botín y las monturas se habilitan en esta prueba y no alteran la beta pública.

## HUD y efectos (referencias, no dependencias del ZIP)
- RPG UI de Kenney (CC0): https://kenney.nl/assets/ui-pack-rpg-expansion
- Game-icons.net (ver créditos y excepciones CC0 en https://github.com/game-icons/icons/blob/master/license.txt).
- Catálogo japonés de Effekseer, distinguir los paquetes CC0 de su sección antigua: https://effekseer.github.io/jp/contribute.html
- Ejemplos de partículas de Cocos Creator (referencia técnica, no se incluyeron assets): https://github.com/cocos-creator/example-particle

Los pictogramas de esta prueba y la fauna fueron dibujados para Newen. No añaden un motor ni carga de red.
