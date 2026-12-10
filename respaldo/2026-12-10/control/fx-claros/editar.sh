#!/bin/bash
set -eu
for actor in cacu inglesa; do
 if [ "$actor" = cacu ]; then name='Cacu · bastón a la vista'; else name='Inglesa · arma a la vista'; fi
 ffmpeg -v error -y -framerate 10 -start_number 7 -i "antes/$actor-%03d.jpg" -framerate 10 -start_number 7 -i "final/$actor-%03d.jpg" -filter_complex "[0:v]crop=450:315:256:124,scale=450:316,drawtext=text=Antes:fontsize=25:fontcolor=white:x=14:y=14:box=1:boxcolor=black@0.7:boxborderw=6[a];[1:v]crop=450:315:256:124,scale=450:316,drawtext=text=Prueba:fontsize=25:fontcolor=white:x=14:y=14:box=1:boxcolor=black@0.7:boxborderw=6[b];[a][b]hstack,drawtext=text='$name':fontsize=24:fontcolor=white:x=(w-tw)/2:y=h-th-13:box=1:boxcolor=black@0.75:boxborderw=6[out]" -map '[out]' -frames:v 27 -c:v libx264 -crf 18 -pix_fmt yuv420p "$actor.mp4" || exit
done
printf "file 'cacu.mp4'\nfile 'inglesa.mp4'\n" > lista.txt
ffmpeg -v error -y -f concat -safe 0 -i lista.txt -c copy -movflags +faststart Newen_Manos_Visibles_En_Combate.mp4
ffprobe -v error -show_entries format=duration,size -of json Newen_Manos_Visibles_En_Combate.mp4
