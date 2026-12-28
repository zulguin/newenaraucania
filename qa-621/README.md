# Newen 317.18.621 — punto de control de QA (no es una publicación)
27 de diciembre de 2026, Chile.

Se trabajaron **131 identidades de jefe en 169 encuentros canónicos**. Se consolidaron los cambios del motor Godot 4.8 desde los recursos base hasta la revisión de alas .621, con los nuevos modelos, poderes, materiales, terreno e introducciones. El ZIP integral está guardado en la Biblioteca privada de Erik como `Newen621_Integral_Privado.zip` (380565266 bytes, SHA-256 `06537eacc2b1efed177dc6fb8aa15ee2f2d966f68a0c8da3905334c7b3e667e9`). Esta rama contiene el manifiesto/rastreo y el informe de pruebas, no el ZIP de 380 MB, APK ni instalador Windows.

## Validación
- 746 rutas, 169/169 encuentros, 131 identidades; 159 directos +10 jefes nativos de oleadas.
- 57 objetivos de arte/combate nuevos, 65 relatos ×7 idiomas; 44/44 campos de dos guardados sintéticos conservados y runtime cargado desde el ZIP único.
- Runtime muestra 317.18.621. Actualizador usa versionCode 317018621 para comparación, canal oficial y N dorada intactos.
- La versión oficial sigue siendo .393. No se generó ni firmó APK .621, ni se hizo sobreinstalación física Android, ni medición FPS real. Este contenido no debe activar el workflow legado de publicación.
- Próximo gate obligatorio: exportación nativa Godot, firmar con certificado oficial sin cambiar paquete, validar actualizador/N y sobreinstalación física de la anterior conservando guardados, probar Android/Windows/Web y solo entonces publicar.

Ver [manifiesto](manifest.json), [auditoría runtime](QA.md) y [bitácora](../docs/BITACORA_3D.md).
