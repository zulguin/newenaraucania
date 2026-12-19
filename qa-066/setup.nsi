Unicode true
Name "Newen Survival 3D 0.6.6 (Prueba)"
OutFile "..\build\Newen_3D_0.6.6_Setup_QA.exe"
InstallDir "$LOCALAPPDATA\Programs\Newen 3D QA 066"
RequestExecutionLevel user
SetCompressor /SOLID lzma
Icon "..\result\newen-N-installer.ico"
UninstallIcon "..\result\newen-N-installer.ico"
VIProductVersion "0.6.6.0"
VIAddVersionKey "ProductName" "Newen Survival 3D"
VIAddVersionKey "FileDescription" "Instalador de prueba Newen Survival 3D 0.6.6"
VIAddVersionKey "CompanyName" "Newen"
VIAddVersionKey "FileVersion" "0.6.6"
VIAddVersionKey "LegalCopyright" "Newen - version de prueba"
Page directory
Page instfiles
UninstPage uninstConfirm
UninstPage instfiles
Section "Newen 3D"
 SetOutPath "$INSTDIR"
 File "..\build\Newen_3D_0.6.6_Windows_x64.exe"
 File "..\build\Godot-LICENSE.txt"
 File "..\build\Godot-COPYRIGHT.txt"
 File "..\build\CREDITOS_Inicio_CJK.txt"
 File "..\build\Licencia_CJK.txt"
 WriteUninstaller "$INSTDIR\Desinstalar_Newen_3D_QA.exe"
SectionEnd
Section "Uninstall"
 Delete "$INSTDIR\Newen_3D_0.6.6_Windows_x64.exe"
 Delete "$INSTDIR\Godot-LICENSE.txt"
 Delete "$INSTDIR\Godot-COPYRIGHT.txt"
 Delete "$INSTDIR\CREDITOS_Inicio_CJK.txt"
 Delete "$INSTDIR\Licencia_CJK.txt"
 Delete "$INSTDIR\Desinstalar_Newen_3D_QA.exe"
 RMDir "$INSTDIR"
SectionEnd
