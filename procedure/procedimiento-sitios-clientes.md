# Procedure: customer website, from request to live ("Sitio Express")

Version 1.0 · 2026-12-02 · Internal (EmprendHEC). Derived from the Asesor-SI website experiment (customer zero) and framed by the Agentic AI SW Factory model (phases 0-7, Offers A/B, tiers). Prices and costs live only in the factory proposal; never on a customer site.

## 0. What this is
A one-page informative site (hero, what it is, who it serves, how it works, differentiator, privacy/confidence, CTA, 404) built as plain HTML/CSS with no JavaScript and no build step, hosted on Azure Static Web Apps (Free). It is the lightest delivery in the factory ladder: stage 1 "Sitio web comercial", the lower bound of tier Esencial. Anything beyond it (forms, CRM, blog, analytics, more than 5 pages) is a different tier and a new quote. The factory proposal's 3-4 weeks for Esencial assumes that fuller scope; Express targets one working day when inputs are complete. To be confirmed with the second customer.

Guiding rule: the fewer inputs we ask the customer for, the better. We propose defaults; the customer corrects only what is wrong.

## 1. Roles
| Role | Who | Does |
|------|-----|------|
| Customer | Named responsible with approval authority | Gives inputs (see `insumos-cliente.md`), approves the preview once, does the domain/hosting steps listed for them |
| CoS (Paulo César IA) | Orchestrates | Intake, plan, build, repo, go-live checks, quota report |
| Beauty Designer | Specialist bot | One design QA round: brand, hierarchy, contrast, logo untouched, mobile |
| Website PM | Specialist bot | One content/risk review: language, claims, links, privacy, accessibility basics; approves the PR |
| Paulo | Owner/administrator | Azure, DNS, secrets, GitHub org, payments, anything irreversible |

Factory golden rules apply: no agent deploys to production alone or touches secrets outside an authorized flow; every change enters through a task with acceptance criteria and is versioned; a step that fails twice without useful progress stops and is reported.

## 2. Offers
- **Offer A (customer brings tools):** repo and Azure in the customer's organization; EmprendHEC works via delegated, revocable access. The customer does the Azure/DNS steps (or delegates them).
- **Offer B (EmprendHEC hosts):** repo in an EmprendHEC-managed org, SWA in EmprendHEC's subscription; the customer only points the domain to us (we give them the two DNS records).
Choose one at the proposal stage; it changes who owns the repo, who pays infrastructure and the exit procedure.

## 3. Steps (intake to live)
Target elapsed time with complete inputs: one working day. Each step has an owner and an exit gate.

1. **Intake (customer + CoS, 15 min).** Send `insumos-cliente.md` (short version: section A). Confirm Offer A or B. Gate: responsible named, logo and source material received, domain known.
2. **Qualify and plan (CoS, 30 min).** Read the source material; decide which public claims are verifiable; write the executive plan from `plan-ejecutivo.md` (change only bracketed items) and open the task. Gate: executive plan sent; customer "OK" or silence for 24 business hours counts as consent only for what we proposed as defaults (not for legal text or claims).
3. **Design frame (CoS, 20 min).** Palette from the logo, system fonts, logo shown whole, text wordmark in header. Copy the site template (`site/`) and replace content. Gate: copy sheet with every public claim mapped to a source.
4. **Build and check (CoS, 1 h).** Edit `site/index.html`, run `python3 scripts/check.py` (language, links, anchors, alt, h1, no prices/emojis/old names/tuteo, size). Render one desktop and one mobile screenshot (two screenshots, not more). Gate: check OK.
5. **Repo (CoS).** Create the repo (`<client>-Web`), push to `main` with README. Gate: repo URL.
6. **Review, one round, in parallel.** Beauty Designer (screenshots) and Website PM (PR/content). Findings are fixed by the CoS directly; no second round unless a blocking item remains. Gate: both PASS.
7. **Customer preview (customer, once).** Send the executive summary plus the preview (screenshots; or the SWA default URL once step 8a is done). The customer lists specific deviations. Preference changes after approval are change requests (section 5).
8. **Hosting and domain.**
   a. Create the Static Web App (Free) from the repo: preset Custom, app location `/site`, API and output empty. Live on `*.azurestaticapps.net` within minutes.
   b. Azure DNS zone, nameservers at the registrar, custom domains (apex + www), apex as default. The exact click-path is `docs/PASOS-AZURE-PAULO.md`; replace names for each client.
      - Creating the zone: leave the **DNS Zone Editor** tab ("Copy your DNS zone here") empty — it is only for importing a zone file — and click Review + create.
      - If the registrar is Namecheap: Domain List → Manage → Nameservers → Custom DNS. Paste the four Azure nameservers, one per line, without a trailing dot; save with the green check. Advanced DNS tab: DNSSEC off. Propagation takes minutes to hours; check with `nslookup -type=NS <domain>`.
   Gate: site on the default URL, then on the domain over HTTPS.
9. **Go-live check (CoS).** 200 on `/`, `/robots.txt`, `/sitemap.xml`; the 404 page returns 404; certificate valid; `www` redirects to apex; OG image loads; external links 200; mobile render. Report to the customer with the URL.
10. **Close (CoS).** Quota report (start vs close reading), lessons into this procedure, handover note: how to ask for changes, who answers, response time target (factory: Esencial 2 business days).

## 4. Quality gates (automatic where possible)
- `scripts/check.py` in CI on every pull request.
- Visual QA by Beauty Designer once per design change.
- Content/claims review by Website PM; every public claim has a source; no invented clients, numbers, testimonials, certifications or controls.
- Security headers and a strict CSP live in `staticwebapp.config.json`; no cookies, no third-party scripts by default.
- No secrets in the repo, ever.

## 5. Customer change requests (after launch)
1. The customer writes to the agreed address with: what to change, where, and the new text or image (we reply with a one-line confirmation of understanding).
2. CoS classifies: **defect** (does not match what was approved: free), **preference change** (new request), **out of scope** (new tier: quote).
3. Small text/image changes: done in a branch, PR, check script, Website PM approval, merged in the next publication window, and the customer receives before/after.
4. Design changes: add one Beauty Designer round.
5. Everything is versioned; rollback is reverting the commit (SWA redeploys in about 2 minutes).
Capacity and turnaround follow the contracted tier (factory section 4.1).

## 6. Quota discipline (the experiment's rule)
- Take a usage reading at start and at close; one task at a time so the difference is attributable.
- Budget: no Copilot for Express builds; one design QA round; one content review; at most 6 screenshots; no rebuild loops. A step that fails twice stops.

## 7. Known limits and open questions
- Express is one page, es-MX, no analytics. A form that stores or sends data needs consent and storage design (factory 11.3) and is a higher tier. **No-backend alternative (used on Asesor-SI, section 8, CR#2):** a guided flow in vanilla JS from a same-origin file (CSP `script-src 'self'`), output in the browser, sending through the visitor's own mail client (`mailto:` plus copy button), with a consent checkbox and the plain statement that the site stores and sends nothing. Zero infrastructure, no secrets, no subscriptions.
- Offer B requires contract terms for export, suspension and exit (factory section 3.2).
- www/apex redirect depends on SWA "Set default" in the portal (cannot be set from the repo).
- The OG image is generated once with the logo scaled whole; if the customer's logo is not square, recompose without cropping.
- First commit is text-only: embed the logo (whole, uncropped) as a WebP data URI in CSS so the site is self-sufficient without binary uploads. Favicon is SVG only. Add `og:image` later from `binary-upload/` if no public image URL already exists. This is the default when the GitHub tool cannot push binaries.
- Domain verification time is outside our control.

## 8. Example: first customer update (Asesor-SI, 2026-12-02)

Customer (Paulo, t1108u) asked us to treat a new request as a first customer update: analyze https://noexcuses.get.tech/ and make the Asesor-SI site more attractive, with links to real-use news and the next event (Canacintra Zacatecas, 16 Dec 2026).

Steps actually followed (section 5, preference change — included this time as the experiment's first update):
1. Fetch the call (landing, official rules, apply) and write the internal note `plan/convocatoria-noexcuses.md`.
2. Verify facts: live EmprendHEC post https://www.emprendhec.com/insights/sprint-ia-cluster-alimentos-noviembre-2026; no other live post mentions Asesor-SI usage; no public page or extra details for the 16 Dec event in shared files or on emprendhec.com.
3. Edit the site (hero, «Resultados y uso real», «Próximos eventos»); keep only verifiable numbers and names already published; no fund mention on the public page.
4. Run `scripts/check.py`, one commit to `main`, wait for Site checks and the Azure SWA deploy, re-render 390 and 1280 screenshots, live-check https://asesor-si.tech.

Time: started 8:15 a.m. and closed about 8:22 a.m. America/Mexico_City on 2026-12-02 (~7 minutes). Commit 01f8fcb; Site checks and Azure SWA deploy both green; live on https://asesor-si.tech. No Copilot; no rebuild loops; one design-sensitive edit without a second Beauty Designer round (text and a simple stats/event block).

### CR#2 (Paulo, t1109u): make the product qualify for a startup call (2026-12-02)

Request: Paulo will apply to a .tech startup fund as EmprendHEC, with Asesor-SI as an EmprendHEC product. The fund requires a working product whose primary site is on the .tech domain; an informative page does not qualify. We added a small working flow, a venue for the Zacatecas event, true product-ownership wording, a name-fix PR on the EmprendHEC site, and an internal application draft.

What was done (all direct, no Copilot):
1. `/consulta/` guided consultation: 5 steps, in-browser summary labeled "orientación inicial" (rule-based), prefilled `mailto:` to asesor-si@emprendhec.com, copy fallback, required consent checkbox with the two privacy links, no storage or sending by the site, accessible (fieldset/legend, labels, focus, aria-live, error alerts), no-JS fallback with the email address.
2. Home: hero and call-to-action point to `/consulta/`; "Un producto de EmprendHEC"; the site says it is the product's primary home; the privacy bullet no longer says "no forms".
3. Event block: venue added, date unchanged, "Horario por confirmar" (no time invented).
4. `scripts/check.py`: scans all pages; allows same-origin scripts only (no inline, no external); bans storage/network APIs in JS; sitemap must list every page.
5. EmprendHEC: PR #467 (unmerged) replaces the old product name with «Asesor-SI» in the Nov Sprint post.
6. Internal draft application `plan/postulacion-noexcuses-borrador.md` (not public; checklist and risks).
7. Tested headless in Chrome over the DevTools protocol (no extra libraries): validation messages, focus, result, mailto, restart; screenshots re-rendered.

Time: started 8:31 a.m. and closed about 8:41 a.m. America/Mexico_City on 2026-12-02 (~10 minutes, including the EmprendHEC PR, the flow, its headless test on the live site, and the internal application draft). Commits 1c3f4c2 (site) and a docs/checks commit; Site checks and Azure SWA deploy green; the flow was run end to end on https://asesor-si.tech under the live CSP with no console errors. No Copilot, no Azure or DNS changes, no new secrets.

## 9. Direct versus GitHub Copilot: when to use which (from this experiment)

Evidence on 2026-12-02: the whole Asesor-SI site, two rounds of design and accessibility fixes, a customer update (CR#1, ~7 minutes) and a working flow (CR#2) were done directly through repository tools in minutes each, with automated checks and deploy in about 2 minutes. EmprendHEC changes through Copilot PRs plus the 3 a.m. merge window take hours to a night and have stalled before.

**Do it directly** when: the site is small (about 5 pages or fewer), plain HTML/CSS/JS with no build step; the change is text, CSS or one self-contained page; the whole change fits in one working session (under about an hour); a script can verify it (`check.py`, deploy status, live checks); the repo allows direct pushes or a quick PR.
**Use Copilot (or another coding agent)** when: the site is a framework app (Astro or similar) with many pages and shared components; changes cross many files or need a build, tests or type checks to repair; several independent backlog items can run in parallel; the work can run unattended overnight and the merge window is acceptable; a failing pipeline needs several iterations.
**Rule of thumb:** if you can describe the change in a paragraph and check it with a script, do it directly. If you would need to run, break and fix a build, hand it to Copilot.
Customer-facing consequence: with Express sites the customer can see a change the same day; with framework sites promise "next publication window".

## 10. Experiment outcomes (integrated)
1. **Working site:** live today on https://asesor-si.tech with a working consultation flow at /consulta/.
2. **Quota:** both customer updates and the build ran directly (no Copilot, no rebuild loops); Paulo tracks the readings per task.
3. **Documented procedure:** this file, `insumos-cliente.md` and the Azure/DNS steps.
4. **Customer inputs:** the customer's real requests arrive as change requests (a call to apply to, an event, a venue, a product-ownership statement). See `insumos-cliente.md`, section G.
