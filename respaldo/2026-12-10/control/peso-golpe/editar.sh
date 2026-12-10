#!/bin/bash
set -eu
for actor in cacu inglesa; do
 if [ "$actor" = cacu ]; then name='Cacu · apoyo y lanzamiento'; else name='Inglesa · apoyo y retroceso'; fi
 ffmpeg -v error -y -framerate 12 -i "antes/$actor-%03d.jpg" -framerate 12 -i "final/$actor-%03d.jpg" -filter_complex "[0:v]crop=420:310:268:128,scale=420:310,drawtext=text=Antes:fontsize=24:fontcolor=white:x=14:y=14:box=1:boxcolor=black@0.7:boxborderw=6[a];[1:v]crop=420:310:268:128,scale=420:310,drawtext=text=Prueba:fontsize=24:fontcolor=white:x=14:y=14:box=1:boxcolor=black@0.7:boxborderw=6[b];[a][b]hstack,drawtext=text='$name':fontsize=24:fontcolor=white:x=(w-tw)/2:y=h-th-13:box=1:boxcolor=black@0.75:boxborderw=6[out]" -map '[out]' -c:v libx264 -crf 18 -pix_fmt yuv420p "$actor.mp4" || exit
done
printf "file 'cacu.mp4'\nfile 'inglesa.mp4'\n" > lista.txt
ffmpeg -v error -y -f concat -safe 0 -i lista.txt -c copy -movflags +faststart Newen_Peso_Del_Golpe.mp4
ffprobe -v error -show_entries format=duration,size -of json Newen_Peso_Del_Golpe.mp4
