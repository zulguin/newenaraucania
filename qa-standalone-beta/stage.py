"""Stage standalone beta; never opens or copies the classic APK project."""
import argparse
import ast
import json
import re
import shutil
from pathlib import Path

APP="cl.newen.survival.tresd.beta"
LABEL="Newen 3D Beta"
VERSION="0.6.6"
CODE=606
CAP="8.7.1"
p=argparse.ArgumentParser()
g=p.add_subparsers(dest="stage",required=True)
init=g.add_parser("init")
init.add_argument("site",type=Path)
init.add_argument("project",type=Path)
init.add_argument("lock",type=Path)
native=g.add_parser("native")
native.add_argument("project",type=Path)
native.add_argument("heritage",type=Path)
cfg=g.parse_args()
project=cfg.project.resolve()

def once(s, regex, value):
    result,n=re.subn(regex,value,s,count=1,flags=re.M)
    if n!=1:raise ValueError("Unexpected template: "+regex)
    return result

if cfg.stage=="init":
    project.mkdir(exist_ok=False)
    web=project/"web"
    web.mkdir()
    site=cfg.site.resolve()
    expected={"index.html","index.js","index.pck","index.wasm"}
    files={q.name for q in site.iterdir()}
    assert expected.issubset(files)
    assert all(q.is_file() and not q.is_symlink() and re.fullmatch(r'index\.[A-Za-z0-9_.-]+',q.name) for q in site.iterdir())
    page=(site/"index.html").read_text()
    assert re.search(r'const\s+GODOT_THREADS_ENABLED\s*=\s*false\b',page)
    assert not re.search(r'<script[^>]+src=["\'](?:https?:)?//',page)
    assert not any(name in page for name in ("NewenClassicUpgrade","nuevo-aviso-android","newen-classic-378-exporter"))
    for q in site.iterdir():shutil.copyfile(q,web/q.name)
    lock=json.loads(cfg.lock.read_text())
    minimal=lock["packages"][""]["dependencies"]
    assert minimal=={f"@capacitor/{k}":CAP for k in ("android","cli","core")}
    assert lock["packages"]["node_modules/@capacitor/android"]["integrity"]=="sha512-SAEjhi2IbjTKpGKi/D2NPJViJnqtPsdo23kTotOHH4kLbxlrt5tyDyaItmsvodhLbbWScrx6dvIRHsIl7rpvwA=="
    (project/"package.json").write_text(json.dumps({"name":lock["name"],"version":VERSION,"private":True,"dependencies":minimal}))
    (project/"package-lock.json").write_text(cfg.lock.read_text())
    (project/"capacitor.config.json").write_text(json.dumps({"appId":APP,"appName":LABEL,"webDir":"web","server":{"hostname":"localhost","androidScheme":"https"}}))
    print("Clean standalone beta Capacitor project staged. No classic native shell, profile, migration bridge or update code.")
else:
    manifest=project/"android/app/src/main/AndroidManifest.xml"
    text=manifest.read_text()
    assert "sharedUserId" not in text and APP in (project/"android/app/build.gradle").read_text()
    def set_attr(m):
        t=m[0]
        for key,value in (("allowBackup","false"),("usesCleartextTraffic","false")):
            regex=r'android:'+key+r'\s*=\s*"[^"]*"'
            attr='android:'+key+'="'+value+'"'
            t=re.sub(regex,attr,t) if re.search(regex,t) else t[:-1]+" "+attr+">"
        return t
    manifest.write_text(once(text,r"<application\b[^>]*>",set_attr))
    gradle=project/"android/app/build.gradle"
    s=gradle.read_text()
    s=once(s,r'^([ \t]*versionCode\s+(?:=\s*)?)\d+[ \t]*$',lambda m:m[1]+str(CODE))
    s=once(s,r'^([ \t]*versionName\s+(?:=\s*)?)"[^"]+"[ \t]*$',lambda m:m[1]+'"'+VERSION+'"')
    gradle.write_text(s)
    # Reuse only the already pinned native icon function, not its classic
    # Android setup, version manipulations, signing configs or shell.
    tree=ast.parse(cfg.heritage.read_text())
    item=next(x for x in tree.body if isinstance(x,ast.FunctionDef) and x.name=="apply_android_icons")
    code=ast.Module([item],type_ignores=[])
    import os
    os.chdir(project)
    scope={"Path":Path,"re":re,"shutil":shutil}
    exec(compile(code,"official-icon-function-only","exec"),scope)
    scope["apply_android_icons"]()
    print("Native beta identity and manifest opt-out for backup/cleartext set; installed historical Golden N density/adaptive layers.")
