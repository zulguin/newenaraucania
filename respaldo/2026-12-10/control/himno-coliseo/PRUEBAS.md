# Ruge, Coliseo — música 2.5D en candidato
Composición y síntesis originales. Requiere NumPy, SciPy y FFmpeg con LAME.
```sh
python componer.py
ffmpeg -v error -y -i Ruge_Coliseo_48k-pre.wav -ar 48000 -codec:a libmp3lame -b:a 128k -id3v2_version 3 -metadata title="Ruge, Coliseo" -metadata artist="Newen Survival" Ruge_Coliseo_Newen.mp3
python parche.py BASE_SONIDO INDEX_SALIDA Ruge_Coliseo_Newen.mp3
```
Pista original verificada: 63,048 s; 48 kHz; 2 canales; -1,30 dBTP; motivo nuevo, voces cantadas sintéticas en español. Se mantienen el ajuste de volumen y el silencio de arena. La marcha estéreo previa se usa al elegir Colonos; al elegir Originarios vuelve su música anterior. Ajuste exclusivamente de audio sin cambios en partidas, economía ni combates. Prueba automatizada en Chromium: ambos selectores y las tres colas de arena, silencio y retorno a pista de puerto. No publicado.
2f1d6514b36aaf52fbeb835b3c4487648f6bd065276b64ff827b3248d3f6ef3e  index.html
587afc98ca80fa256174030e377ee255c42245d0048a0e091609cb92ec962f07  ../newen-coliseo-music/Ruge_Coliseo_Newen.mp3
