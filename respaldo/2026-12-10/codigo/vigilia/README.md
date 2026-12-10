# Vigilia y Umbral del Biobío: reglas con pruebas

Módulo de reglas aislado para conectar a la recuperación de la Vigilia. La victoria abre una hora para todo el bando ganador. Cada personaje que entra combate nueve jefes en orden y su botín queda ligado al personaje. Una incursión ya iniciada puede terminar después del cierre, pero el jefe final no entrega montura si la hora expiró. Cuando se gana a tiempo, el puma o el corcel sigue disponible para su dueño; no se puede comerciar. Se comprueban los dos bandos contra los 18 IDs de equipo respaldados.

Desde esta carpeta: `node --test vigilia-acceso.test.mjs`. Son pruebas de reglas, no combates jugables ni conexión en Internet.

**Antes de utilizar en un servidor:** guardar la ronda y la incursión en la base de datos del servidor; aplicar cada victoria en una transacción con verificación del siguiente jefe y un identificador único de intento/encuentro, y otorgar los premios en esa misma transacción. Identidad, bando, hora y victoria tienen que proceder del servidor, nunca del cliente. La prueba de orden no es protección contra el reenvío de un estado viejo. IDs finales de jefes y sprites requieren conectarse a los mapas reales. Este respaldo no despliega ni cambia la beta.
