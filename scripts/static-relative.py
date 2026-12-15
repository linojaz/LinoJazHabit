#!/usr/bin/env python3
"""Convierte ./out (export estático de Next) en un sitio con rutas relativas,
para verlo dentro del visor de artefactos o en cualquier subcarpeta.
Uso: python3 scripts/static-relative.py out destino/"""
import os, re, shutil, sys

src, dst = sys.argv[1], sys.argv[2]
shutil.rmtree(dst, ignore_errors=True)
shutil.copytree(src, dst)
for root, dirs, files in os.walk(dst):
    for f in files:
        if f.endswith(".txt") and f != "llms.txt":
            os.remove(os.path.join(root, f))
for d in ("_not-found", "404"):
    shutil.rmtree(os.path.join(dst, d), ignore_errors=True)
for p in os.listdir(os.path.join(dst, "_next")):
    if p not in ("static",):
        shutil.rmtree(os.path.join(dst, "_next", p), ignore_errors=True)
for p in os.listdir(os.path.join(dst, "_next", "static")):
    if p not in ("chunks", "media"):
        shutil.rmtree(os.path.join(dst, "_next", "static", p), ignore_errors=True)
os.rename(os.path.join(dst, "_next"), os.path.join(dst, "nx"))
for root, _, files in os.walk(os.path.join(dst, "nx")):
    for f in files:
        if f.endswith((".js", ".css")):
            fp = os.path.join(root, f)
            s = open(fp, encoding="utf-8").read().replace("/_next/", "/nx/")
            open(fp, "w", encoding="utf-8").write(s)

NAV = """<script>(function(){var R=new URL(%s,location.href);
window.__ljRoot=R.href;window.TURBOPACK_CHUNK_BASE_PATH=%s+"nx/";
function rel(p){var m=p.match(/^\\/([^?#]*)(\\?[^#]*)?(#.*)?$/);if(!m)return p;
var path=m[1];if(path&&!path.endsWith("/"))path+="/";return new URL(path+"index.html"+(m[2]||"")+(m[3]||""),R).href}
window.__ljGo=function(p){location.href=rel(p)};
addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a)return;
var h=a.getAttribute("data-lj")||a.getAttribute("href")||"";if(h[0]!=="/"||h[1]==="/")return;if(!h)return;if(e.metaKey||e.ctrlKey||e.shiftKey)return;
e.preventDefault();e.stopPropagation();location.href=rel(h)},true);})()</script>"""

for root, _, files in os.walk(dst):
    for f in files:
        if not f.endswith(".html"):
            continue
        fp = os.path.join(root, f)
        depth = os.path.relpath(root, dst).count(os.sep) + (0 if root == dst else 1)
        pre = "../" * depth or "./"
        s = open(fp, encoding="utf-8").read()
        s = s.replace("/_next/", "/nx/")
        # el payload RSC (self.__next_f) se deja intacto: cambiarle el largo rompe la hidratación
        parts = re.split(r'(<script>self\.__next_f\.push.*?</script>)', s, flags=re.S)
        for i in range(len(parts)):
            if i % 2:
                parts[i] = parts[i].replace('\\"/nx/', '\\"' + pre + "nx/").replace('\\"/fotos/', '\\"' + pre + "fotos/")
            else:
                parts[i] = parts[i].replace('"/nx/', '"' + pre + "nx/").replace('"/fotos/', '"' + pre + "fotos/")
        s = "".join(parts)
        # enlaces internos: guardamos la ruta original en data-lj y ponemos una relativa en href
        def fix(m):
            h = m.group(1)
            if "favicon" in h:
                return 'href="%sfavicon.ico"' % pre
            if h.startswith(("//", "/nx/")):
                return m.group(0)
            mm = re.match(r"^/([^?#]*)(\?[^#]*)?(#.*)?$", h)
            path = mm.group(1)
            if path and not path.endswith("/"):
                path += "/"
            return 'href="%s%sindex.html%s%s" data-lj="%s"' % (pre, path, mm.group(2) or "", mm.group(3) or "", h)
        parts = re.split(r'(<script>self\.__next_f\.push.*?</script>)', s, flags=re.S)
        for i in range(0, len(parts), 2):
            parts[i] = re.sub(r'href="(/[^"]*)"', fix, parts[i])
        s = "".join(parts)
        s = s.replace("<head>", "<head>" + NAV % ((('"%s"' % pre),) * 2), 1)
        if root == dst and f == "index.html":
            s = s.replace("</title>", '</title><meta name="claude:search" content="Prototipo de la tienda online de Lino Jaz con su línea de aromas HABIT. Se recorre el test de aromas, la elección de envase, los refills, el carrito y un checkout de prueba sin cobro. Tonos lino y oliva, tipografía simple, con las fotos reales de sus productos.">', 1)
        open(fp, "w", encoding="utf-8").write(s)
print("listo:", dst)
