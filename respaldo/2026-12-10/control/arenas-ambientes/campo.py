from pathlib import Path
import sys
a,b=sys.argv[1:3]
s=Path(a).read_text()
def one(x,y):
 global s
 assert s.count(x)==1,(x,s.count(x))
 s=s.replace(x,y,1)
beg=s.index('  const x=a.x+dx,z=a.z+dz,y=yA(x,z),n=8, vertices=[]')
end=s.index('  a.cover.push({x,z,r,wall});',beg)+len('  a.cover.push({x,z,r,wall});')
assert s[beg:end].count('arenaMasonryTexture')==1
s=s[:beg]+'  a.cover.push({x:a.x+dx,z:a.z+dz,r});'+s[end:]
one(' for(const c of a.cover){c.wall.material.color.setHex(d[5]);}\n','')
one(' const dx=0,dz=cave?', (Path(__file__).parent/'huellas.js').read_text()+'\n const dx=0,dz=cave?')
one('a.patio={name,center,posts,mesh,triangles:pos.length/9,water:', 'a.patio={name,center,posts,mesh,scenarioBits,triangles:pos.length/9,water:')
if 'testPatio:(op)=>' in s:
 one('const {name,center,posts,mesh,triangles}=a.patio;', 'const {name,center,posts,mesh,triangles,scenarioBits}=a.patio;')
 one('return {name,center,posts,triangles,draws:', 'return {name,center,posts,triangles,scenarioBits,draws:')
Path(b).write_text(s)
