#!/usr/bin/env python3
"""Controles automáticos del sitio (sin dependencias). Uso: python3 scripts/check.py"""
import re, sys, json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent / "site"
errs = []
pages = sorted(root.rglob("*.html"))
txt_all = ""
for p in pages:
    h = p.read_text(encoding="utf-8")
    txt_all += h
    # Scripts: solo archivos del mismo origen (CSP script-src 'self'); nada de scripts en línea ni externos.
    for tag in re.finditer(r"<script\b([^>]*)>(.*?)</script>", h, flags=re.S):
        if "application/ld+json" in tag.group(1): continue  # datos, no se ejecutan
        m = re.search(r'src="([^"]+)"', tag.group(1))
        if not m or not m.group(1).startswith("/") or m.group(1).startswith("//"):
            errs.append(f"{p.relative_to(root).as_posix()}: script externo o en línea no permitido")
        if tag.group(2).strip(): errs.append(f"{p.relative_to(root).as_posix()}: script en línea con contenido")
    if re.search(r"\son[a-z]+=\"", h): errs.append(f"{p.relative_to(root).as_posix()}: manejador de eventos en línea (rompe la CSP)")
    if '<html lang="es-MX"' not in h: errs.append(f"{p.relative_to(root).as_posix()}: falta lang es-MX")
    if "<title>" not in h: errs.append(f"{p.relative_to(root).as_posix()}: falta title")
    for m in re.finditer(r"<img\b[^>]*>", h):
        if "alt=" not in m.group(0): errs.append(f"{p.relative_to(root).as_posix()}: img sin alt")
        if "width=" not in m.group(0) or "height=" not in m.group(0): errs.append(f"{p.relative_to(root).as_posix()}: img sin width/height")
    for el in re.finditer(r'role="img"', h):
        # require an accessible name nearby in the same tag
        pass
    for tag in re.finditer(r'<[^>]*role="img"[^>]*>', h):
        if "aria-label=" not in tag.group(0):
            errs.append(f"{p.relative_to(root).as_posix()}: role=img sin aria-label")
    for ref in re.findall(r'(?:href|src)="(/[^"#?]*)', h):
        t = root / ref.lstrip("/")
        if ref != "/" and not t.exists():
            errs.append(f"{p.relative_to(root).as_posix()}: enlace/recurso roto {ref}")
    ids = set(re.findall(r'id="([^"]+)"', h))
    for a in re.findall(r'href="#([^"]+)"', h):
        if a not in ids: errs.append(f"{p.relative_to(root).as_posix()}: ancla rota #{a}")
    if len(re.findall(r"<h1\b", h)) != 1: errs.append(f"{p.relative_to(root).as_posix()}: debe tener un solo h1")
body = re.sub(r"<script.*?</script>|<style.*?</style>", "", txt_all, flags=re.S)
# La aportación de un evento (p. ej. el Sprint con CANACINTRA) es un dato del evento, no un precio de Asesor-SI: solo se exime lo marcado con class="event-fee".
body = re.sub(r'<span class="event-fee">.*?</span>', "", body, flags=re.S)
body = re.sub(r"<[^>]+>", " ", body)
for bad, why in [(r"MiPyME-SI|Asesor MiPyME", "nombre antiguo"), (r"\$\s?\d|USD|US\$|\bMXN\b|\bpesos\b", "precio/costo"),
                 (r"[\U0001F300-\U0001FAFF\u2600-\u27BF]", "emoji"), (r"\bTú\b|\btú\b|\bcontáctanos\b", "tuteo")]:
    if re.search(bad, body): errs.append(f"texto visible contiene {why}")
if "asesor-si@emprendhec.com" not in body: errs.append("falta correo CTA visible")
css = (root / "assets/styles.css").read_text(encoding="utf-8")
if "data:image/webp;base64," not in css and "data:image/webp;base64," not in txt_all:
    errs.append("falta el logotipo embebido (data URI webp) en CSS o HTML")
json.loads((root / "staticwebapp.config.json").read_text())
# JS permitido solo si no almacena ni envía datos (promesa pública de la página de consulta).
for js in root.rglob("*.js"):
    code = js.read_text(encoding="utf-8")
    for bad in ["localStorage", "sessionStorage", "document.cookie", "fetch(", "XMLHttpRequest", "sendBeacon", "WebSocket", "indexedDB", "eval(", "new Function", "http://", "https://"]:
        if bad in code: errs.append(f"{js.name}: uso no permitido de {bad}")
# Sitemap: toda página HTML (salvo 404) debe estar listada.
sm = (root / "sitemap.xml").read_text(encoding="utf-8")
for p in pages:
    rel = p.relative_to(root).as_posix()
    if rel == "404.html": continue
    url = "https://asesor-si.tech/" + ("" if rel == "index.html" else rel[:-len("index.html")] if rel.endswith("/index.html") else rel)
    if f"<loc>{url}</loc>" not in sm: errs.append(f"sitemap sin {url}")
for f in ["favicon.svg", "robots.txt", "sitemap.xml", "404.html", "assets/styles.css", "assets/consulta.js", "consulta/index.html", "staticwebapp.config.json"]:
    if not (root / f).exists(): errs.append(f"falta {f}")
# Binaries are an optional upgrade (og:image, smaller HTML); they must not be required.
size = sum(f.stat().st_size for f in root.rglob("*") if f.is_file())
print(f"páginas: {len(pages)} · peso total del sitio: {size/1024:.0f} KB")
if errs:
    print("FALLAS:"); [print(" -", e) for e in errs]; sys.exit(1)
print("OK: todos los controles pasaron")
