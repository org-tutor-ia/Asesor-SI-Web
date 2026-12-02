# Asesor-SI-Web

Sitio informativo de **Asesor-SI by EmprendHEC** (https://asesor-si.tech). HTML + CSS, sin JavaScript y sin paso de compilación.

## Estructura
- `site/`: el sitio completo (se despliega tal cual).
- `scripts/check.py`: controles automáticos (idioma, enlaces, anclas, alt, h1, sin precios/emojis/nombre antiguo/tuteo). Ejecute `python3 scripts/check.py`.
- `plan/plan-ejecutivo.md`: plan ejecutivo (plantilla para clientes).
- `docs/PASOS-AZURE-PAULO.md`: pasos de Azure y DNS.

## Probar local
    cd site && python3 -m http.server 8765   # abrir http://localhost:8765

## Despliegue (Azure Static Web Apps, plan Free)
1. Cree el Static Web App desde GitHub: org `org-tutor-ia`, repo `Asesor-SI-Web`, rama `main`.
2. Build preset **Custom**. App location `/site`. Api location y Output location vacíos.
3. Azure agrega solo el workflow y el secreto `AZURE_STATIC_WEB_APPS_API_TOKEN`. No suba tokens al repositorio.
4. Dominio: zona Azure DNS `asesor-si.tech`, nameservers en el registrador, dominios personalizados apex y `www` (apex por omisión).
Detalle paso a paso: `docs/PASOS-AZURE-PAULO.md`. Plantilla de respaldo del workflow: `docs/azure-static-web-apps.yml.example`.

## Reglas de contenido
Español de México, «usted»; el producto es solo «Asesor-SI» / «Asesor-SI by EmprendHEC»; sin precios; sin clientes, cifras ni testimonios inventados; sin cookies ni analítica; imágenes completas, sin recortar.

## Cambios
Rama + pull request; `scripts/check.py` debe pasar; revisión de contenido (Website PM) y, si cambia el diseño, de Beauty Designer.
