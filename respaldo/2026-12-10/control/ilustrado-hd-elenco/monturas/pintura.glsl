   if(nCriaturaPaint>.5 && videoColor.a>.84){
     vec3 albedo=videoColor.rgb;
     float l=dot(albedo,vec3(.2126,.7152,.0722));
     float chroma=max(max(albedo.r,albedo.g),albedo.b)-min(min(albedo.r,albedo.g),albedo.b);
     float dark=smoothstep(.024,.125,l)*(1.-smoothstep(.26,.68,l));
     float lit=smoothstep(.19,.63,l)*(1.-smoothstep(.82,1.,l));
     float neutral=1.-smoothstep(.035,.205,chroma);
     vec3 weights;
     if(nCriaturaPaint<1.5){ // warm fur/leather, cool metal hardware
      weights=mix(vec3(.78,.91,1.17),vec3(1.20,1.035,.79),1.-neutral*.73);
     }else if(nCriaturaPaint<2.5){ // cooler fins/leather, gold details unaltered
      float blue=smoothstep(-.035,.17,albedo.b-albedo.r);
      weights=mix(vec3(1.08,1.03,.965),vec3(.80,1.08,1.16),blue);
     }else if(nCriaturaPaint<3.5){ // layered wings, pale edges without clipping
      weights=mix(vec3(.84,.98,1.17),vec3(1.13,1.06,.89),smoothstep(.24,.66,l));
     }else{ // preserve warm/cold identity of every elemental/reward mount
      float warm=smoothstep(-.16,.18,albedo.r-albedo.b);
      weights=mix(vec3(.78,1.05,1.18),vec3(1.19,.96,.78),warm);
     }
     float cover=smoothstep(.84,.99,videoColor.a);
     vec3 glaze=albedo*mix(vec3(1.),weights,dark*.76+lit*.53);
     glaze+=vec3(.054,.054,.052)*(lit*.63-dark*.33);
     // Lift small edges already present in the ink; depth is static, no flicker.
     if(nCriaturaRich>.5){
      vec4 hA=texture2D(map,clamp(cuv+vec2(nTexel.x*1.82,0.),nAtlasLo,nAtlasHi));
      vec4 vA=texture2D(map,clamp(cuv+vec2(0.,nTexel.y*1.82),nAtlasLo,nAtlasHi));
      float guard=smoothstep(.83,.99,min(hA.a,vA.a));
      float sampleLight=dot(hA.rgb*.37+vA.rgb*.63,vec3(.2126,.7152,.0722));
      float ridge=clamp(l-sampleLight,-.102,.102)*guard;
      glaze+=ridge*vec3(.60,.54,.47)*(lit*.37+.60);
     }
     videoColor.rgb=mix(albedo,clamp(glaze,0.,1.),cover);
   }
