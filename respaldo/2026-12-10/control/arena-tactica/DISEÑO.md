# Newen · El escenario cambia el duelo

## Referencias y decisión
- [World of Warcraft: posicionamiento y pilares de Nagrand](https://worldofwarcraft.blizzard.com/en-us/news/21464977/opening-moves-preparing-the-front): cubrirse corta la línea de visión; moverse a otro ángulo debe cambiar el resultado.
- [Injustice 2: guía oficial](https://dcgamessupport.wbgames.com/hc/en-us/articles/360001922507-Injustice-2-Beginner-Guide): el objeto se usa desde cerca y no todo se reduce a hacer daño.
- [PlayStation: uso del entorno de Mortal Kombat X](https://blog.playstation.com/archive/2014/06/20/5-things-we-learned-about-mortal-kombat-x-at-e3-2014/): el elemento del escenario también permite reposicionarse.

Newen usa esas ideas, no los mapas ni el arte de otros juegos. No se cambia la cámara fija. Los pilares son sólidos y bloquean un ataque si el tramo entre atacante y defensor cruza el pilar; salen al flanco y el golpe conserva su daño normal. No se añaden invulnerabilidad ni bonificación de daño.

| Vista | Aplicación |
| --- | --- |
| Piedra del Duelo, 1v1 | Dos pilares a ambos lados de la línea central: cubrirse y rodear para recuperar el ángulo. Se conserva el letrero. |
| Cripta del Espejo, 1v1 | Cobertura escalonada y paso lateral activable, disponible desde ambos lados, sin dañar al contrario y con recarga compartida de 15 segundos. |
| Foso de las Brasas, 1v1 | Dos pilares en diagonal; el brasero y su aviso de suelo siguen funcionando. |
| 3v3 | Pasillos laterales y cruces distintos, dos pilares por mapa y centro transitable. |
| 5v5 | Cuatro coberturas por mapa dejando espacio para que los equipos no tengan que pasar todos por un solo punto. |

## Qué comprobar
`probar.cjs`: tres 1v1, mismo poder y distancia con y sin cobertura, colisión contra el pilar y el paso del espejo sin daño con recarga. La regresión de nueve arenas comprueba carga, composición de equipos, mecanismo y cierre en 2:00. La cobertura y la reubicación se deciden en el anfitrión; queda validarlas con jugadores reales, latencia y móviles de gama baja antes de publicar. No modifica la APK .369.
