# Newen Survival 18.288 — entrega experimental

Base web 18.264 con parches 18.285 (sprites), adaptación 18.286 (VFX de monturas y Kyma) y 18.287 (terrenos).

## Archivos preparados localmente (NO adjuntados aún a GitHub Releases)

- `Newen_Survival_18288.zip` — 516696815 bytes; SHA-256 `4996588f51debf99c5e0be52af3cc4deb8929ddbf5876a513416e5af19c4c167`.
- `Newen_18.288_Parche_Acumulativo_desde_18.264.zip` — 90406915 bytes; SHA-256 `45859150f9cbf77e94c5da539a2fb8fdd37caca8c6e583a5d7291f82234d12e3`.

ZIP completo: 2583 archivos. ZIP acumulativo: 666. CRC verificado, 253 referencias de scripts presentes y tres módulos modificados pasan node --check. No se ha confirmado arranque ni jugabilidad.

## Publicación

1. Probar el ZIP completo extraído en un servidor HTTP local con una partida nueva, sin sobrescribir la instalación estable.
2. Revisar y fusionar el cambio del publicador tras validar sus pruebas. Conserva el runtime incluido en la versión completa.
3. Crear release con etiqueta exacta `v317.18.288` y adjuntar el ZIP **completo** como `Newen_Survival_18288.zip`. No renombrar el parche acumulativo como `Newen_18288_parche.zip`: requiere base 18.264, no la base 18.68 del publicador.
4. Mantener el release como borrador hasta verificar el arranque. Al publicarlo se activa el flujo de Pages; comprobar su resultado y `juego/version.json`.

Pruebas pendientes: ciudad, jefe, equipo base y skins independientes, mascotas, monturas, rendimiento y PvP. No afirmar publicación efectiva hasta que termine el despliegue.
