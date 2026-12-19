"""Verify signed test-only standalone APK, then output hashes; no key access."""
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path
from zipfile import ZipFile

aapt,signer,apk,web,expected_pin=sys.argv[1:6]
p=Path(apk);w=Path(web)
app="cl.newen.survival.tresd.beta"
known={"b57500770866db1b4d0e901096693b00401b6a717c125167e929fd51e5c0762c","34149b5d9645a666270c9ad4bc9b3ded10d7ef551315dfee554b8325b426845e"}
assert re.fullmatch(r"[0-9a-f]{64}",expected_pin) and expected_pin not in known
run=lambda tool,*a:subprocess.check_output([tool,*a],text=True,stderr=subprocess.STDOUT)
cert=run(signer,"verify","--verbose","--print-certs",apk)
pins=set()
for line in cert.splitlines():
    m=re.fullmatch(r'\s*(?:Signer\s+(?:#\d+|\([^)\r\n]+\))\s+|V[1-4](?:\.\d+)?\s+Signer(?:\s+(?:#\d+|\([^)\r\n]+\)))?:\s*)certificate\s+SHA-256\s+digest:\s*([0-9a-f:]+)\s*',line,re.I)
    if m:pins.add(m[1].replace(':','').lower())
counts=re.findall(r'(?mi)^Number of signers:\s*(\d+)\s*$',cert)
assert pins=={expected_pin} and set(counts)<= {"1"},cert
assert re.search(r'(?mi)^.*?(?:\bv2\b|APK Signature Scheme v2).*?:\s*true\s*$',cert),cert
m=run(aapt,"dump","badging",apk)
assert re.search(r"(?m)^package: name='cl\.newen\.survival\.tresd\.beta' versionCode='606' versionName='0\.6\.6'",m)
assert "application-label:'Newen 3D Beta'" in m and "application-debuggable" not in m
manifest=run(aapt,"dump","xmltree",apk,"AndroidManifest.xml")
assert "sharedUserId" not in manifest
for key in ("allowBackup","usesCleartextTraffic"):
 assert re.search(r"A: android:"+key+r"\([^)]*\)=\(type 0x12\)0x0\b",manifest),key
assert "android:debuggable" not in manifest or re.search(r"A: android:debuggable\([^)]*\)=\(type 0x12\)0x0\b",manifest)
perms=run(aapt,"dump","permissions",apk)
actual=set(re.findall(r"(?m)^uses-permission: name='([^']+)'",perms))
allowed={"android.permission.INTERNET","android.permission.ACCESS_NETWORK_STATE",app+".DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION"}
assert "android.permission.INTERNET" in actual and actual<=allowed,actual
resources=run(aapt,"dump","resources",apk)
def resource(kind,name):
 m=re.search(r"(?m)^\s*resource (0x[0-9a-f]+)\s+[^\s:]+:"+kind+"/"+name+r":",resources,re.I)
 assert m, (kind,name)
 return m[1].lower()
def attr(xml,name):
 m=re.search(r"(?m)^\s*A: android:"+name+r"\([^)]*\)=@(0x[0-9a-f]+)",xml,re.I)
 assert m,name
 return m[1].lower()
assert attr(manifest,"icon")==resource("mipmap","newen_launcher")
assert attr(manifest,"roundIcon")==resource("mipmap","newen_launcher_round")
foreground=resource("mipmap","newen_launcher_foreground")
bg=resource("color","newen_icon_background")
with ZipFile(p) as z:
 names=set(z.namelist())
 expected={"assets/public/"+q.name:q.read_bytes() for q in w.iterdir()}
 listed={n for n in names if n.startswith("assets/public/") and not n.endswith("/")}
 for shim in ("assets/public/cordova.js","assets/public/cordova_plugins.js"):
  if shim in listed:
   assert z.read(shim)==b"",shim
   listed.remove(shim)
 assert listed==set(expected),sorted(listed^set(expected))
 assert all(z.read(k)==v for k,v in expected.items())
 assert any(k.endswith("index.pck") for k in expected)
 page=z.read("assets/public/index.html")
 assert not any(k in page for k in (b"NewenClassicUpgrade",b"newen-classic-378-exporter",b"nuevo-aviso-android",b"api.github.com"))
 assert b"cl.zulguin.newenaraucania" not in z.read("assets/capacitor.config.json")
 c=json.loads(z.read("assets/capacitor.config.json"))
 assert c["appId"]==app and c["appName"]=="Newen 3D Beta" and c["server"]=={"hostname":"localhost","androidScheme":"https"}
 assert not json.loads(z.read("assets/capacitor.plugins.json")),"No Capacitor plugins in standalone beta"
 for n in ("newen_launcher","newen_launcher_round"):
  xml=run(aapt,"dump","xmltree",apk,"res/mipmap-anydpi-v26/"+n+".xml")
  assert "E: adaptive-icon" in xml
  assert re.findall(r"A: android:drawable\([^)]*\)=@(0x[0-9a-f]+)",xml)==[bg,foreground]
 for density,d in (("mdpi",1),("hdpi",1.5),("xhdpi",2),("xxhdpi",3),("xxxhdpi",4)):
  for suff,dimension in (("",48),("_round",48),("_foreground",108)):
   r=re.compile(r"res/mipmap-"+density+r"(?:-v4)?/newen_launcher"+suff+r"\.png")
   matches=[n for n in names if r.fullmatch(n)]
   assert len(matches)==1,(density,suff)
   raw=z.read(matches[0]);n=int(d*dimension)
   assert raw[:8]==b"\x89PNG\r\n\x1a\n"
   assert tuple(int.from_bytes(raw[o:o+4],"big") for o in (16,20))==(n,n)
   print(f"GOLDEN_N_NATIVE {matches[0]} {n}x{n} {hashlib.sha256(raw).hexdigest()}")
 assert z.testzip() is None
assert 0<p.stat().st_size<=100_000_000
with p.open("rb") as f: apo=hashlib.file_digest(f,"sha256").hexdigest()
print("GOLDEN_N_MANIFEST_OK: legacy + round and exact adaptive foreground/background references.")
print("STANDALONE_OK package="+app+" label=Newen 3D Beta version=0.6.6 code=606 release-mode; no backup, cleartext, shared UID, classic bridge, native plugins or OTA.")
print("TEST_SIGNER_SHA256 "+expected_pin)
print(f"TEST_APK_SHA256 {apo} bytes={p.stat().st_size}")
print("Permission list:",", ".join(sorted(actual)))
