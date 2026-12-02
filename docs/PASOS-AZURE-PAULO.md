# Pasos de Paulo en Azure y DNS (Asesor-SI-Web, asesor-si.tech)

About 20 minutes of your time. Do them in this order. Paste nothing secret in chat: Azure and GitHub exchange the deployment token by themselves.

**Before you start:** the repo `org-tutor-ia/Asesor-SI-Web` must exist with the site in `main` (the CoS creates it and tells you).

**1. Create the DNS zone** (Azure portal → Create a resource → "DNS zone")
- Resource group: use your existing one for emprendhec.com, or create `rg-asesor-si`.
- Name: `asesor-si.tech`.
- On the **DNS Zone Editor** tab ("Copy your DNS zone here"): leave it empty. That box is only for importing an existing zone file. Click **Review + create**.
- Open the new zone and copy the **four name servers** (they look like `ns1-0X.azure-dns.com`, `ns2-0X.azure-dns.net`, `ns3-0X.azure-dns.org`, `ns4-0X.azure-dns.info`).

**2. Point Namecheap to Azure** (Domain List → **Manage**)
- **Nameservers**: choose **Custom DNS**. Paste the four Azure nameservers, one per line, **without a trailing dot**. Save with the green check.
- **Advanced DNS** tab: turn **DNSSEC** off if it is on.
- Propagation takes minutes to a few hours. Check with `nslookup -type=NS asesor-si.tech`.

**3. Create the Static Web App** (Create a resource → "Static Web App")
- Plan type: **Free**. Name: `swa-asesor-si`. Same resource group as step 1. Region: any (West US 2 is fine).
- Deployment source: **GitHub** → authorize → Organization `org-tutor-ia`, Repository `Asesor-SI-Web`, Branch `main`.
- The first time, the Azure GitHub App may need approval from an **org-tutor-ia admin** (you). If the organization list is empty or GitHub shows a request pending, approve the app under GitHub → Organization `org-tutor-ia` → Settings → GitHub Apps (or the approval email), then try the authorization again.
- Build preset: **Custom**.
  - App location: `/site`
  - Api location: leave empty
  - Output location: leave empty
- Review + create. Azure adds a workflow file to `main` and the `AZURE_STATIC_WEB_APPS_API_TOKEN` secret by itself. Wait for the first GitHub Action (about 1-2 min).
- Open the Static Web App's URL (`https://<random-name>.azurestaticapps.net`). The site should already be live there. Send that URL to the CoS.

**4. Add the custom domains** (Static Web App → Custom domains → Add)

If you pointed the registrar to Azure DNS (steps 1–2):
- Choose **Custom domain on Azure DNS** → pick zone `asesor-si.tech` → domain `asesor-si.tech` (apex) → Add. Azure creates the alias record and validates it.
- Repeat with `www.asesor-si.tech` (Azure creates the CNAME to the default hostname).

If DNS stays at the registrar (you do not change the nameservers to Azure):
- Do **not** use an Azure Alias A record; that only works inside an Azure DNS zone.
- Choose **Custom domain on other DNS**. At the registrar, add the **TXT** record Azure shows, to prove you own the domain.
- For the apex (`asesor-si.tech`), create an **ALIAS**, **ANAME**, or **CNAME-flattening** record pointing to `<random-name>.azurestaticapps.net`. A plain CNAME on the apex is not valid, and a plain A record is not enough because the Static Web App address can change.
- For `www.asesor-si.tech`, a **CNAME** to `<random-name>.azurestaticapps.net`.

**5. Make the apex the default**
- In Custom domains, select `asesor-si.tech` → **Set default**. Then `www.asesor-si.tech` redirects to `asesor-si.tech`. The free HTTPS certificate is issued automatically (a few minutes).

**6. Tell the CoS "domain ready"**
- The CoS then checks: HTTPS on both names, redirect, 404 page, sitemap/robots, OG image if one is published, links, mobile render, and reports back.

If any step shows an error, send the exact error text (never keys or tokens) and the CoS will adjust.
