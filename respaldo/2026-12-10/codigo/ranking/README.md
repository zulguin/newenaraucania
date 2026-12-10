# Ranking mundial de Newen, 2.5D

Integración: importar `patch.py`; llamar `apply(source)` antes de compilar el módulo principal, y `apply_html(html)` después del parche HTML de PvP. No requiere una entrada nueva en el grafo del compilador.

- Accesible desde inicio y Mapas. Consulta la colección original `enviosDiarios` de Newen, con corte 06:00 de Chile continental, máximo 30 posiciones y nombres como texto.
- Primero intenta leer con la sesión existente o sin sesión. El servidor real contestó 401 a una consulta anónima sin token; permite CORS desde la web oficial. El usuario puede pulsar «Conectar para ver · sesión anónima» si no hay sesión. Se usa el ID público del cliente Firebase original; DNS, contraseña y servidor no se modificaron.
- Si no hay conexión, indica si está mostrando una consulta anterior de la jornada o datos locales del clásico. No confunde caché con datos en vivo.
- La base de datos recibe solo GET. No se publica ningún puntaje de partidas locales, bots ni PVP. El ranking clásico es de progreso diario provisional, no un ranking PvP. Restaurar escrituras requiere decidir una regla de puntuación comparable y validar la fuente de los resultados aparte.
- Prueba reproducible: `node .newen-parity/ranking/verify.cjs`; APIs interceptadas, no se creó ninguna cuenta ni se usaron datos de jugadores de producción en QA.
