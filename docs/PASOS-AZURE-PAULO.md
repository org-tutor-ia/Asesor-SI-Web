# Pasos de Paulo en Azure y DNS (Asesor-SI-Web, asesor-si.tech)

About 20 minutes of your time. Do them in this order. Paste nothing secret in chat: Azure and GitHub exchange the deployment token by themselves.

**Before you start:** the repo `org-tutor-ia/Asesor-SI-Web` must exist with the site in `main` (the CoS creates it and tells you).

**1. Create the DNS zone** (Azure portal → Create a resource → "DNS zone")
- Resource group: use your existing one for emprendhec.com, or create `rg-asesor-si`.
- Name: `asesor-si.tech`
- Create. Open the zone and copy the **four name servers** (look like `ns1-0X.azure-dns.com`, `ns2-0X.azure-dns.net`, `ns3-0X.azure-dns.org`, `ns4-0X.azure-dns.info`).

**2. Point the registrar to Azure**
- At the registrar where you bought asesor-si.tech: turn DNSSEC off if it is on, then replace the nameservers with the four from step 1. Save.
- Check later with `nslookup -type=NS asesor-si.tech` (minutes to a few hours).

**3. Create the Static Web App** (Create a resource → "Static Web App")
- Plan type: **Free**. Name: `swa-asesor-si`. Same resource group as step 1. Region: any (West US 2 is fine).
- Deployment source: **GitHub** → authorize → Organization `org-tutor-ia`, Repository `Asesor-SI-Web`, Branch `main`.
- Build preset: **Custom**.
  - App location: `/site`
  - Api location: leave empty
  - Output location: leave empty
- Review + create. Azure adds a workflow file to `main` and the `AZURE_STATIC_WEB_APPS_API_TOKEN` secret by itself. Wait for the first GitHub Action (about 1-2 min).
- Open the Static Web App's URL (`https://<random-name>.azurestaticapps.net`). The site should already be live there. Send that URL to the CoS.

**4. Add the custom domains** (Static Web App → Custom domains → Add)
- Choose **Custom domain on Azure DNS** → pick zone `asesor-si.tech` → domain `asesor-si.tech` (apex) → Add. Azure creates the alias record and validates it.
- Repeat with `www.asesor-si.tech` (Azure creates the CNAME to the default hostname).
- If Azure DNS is not offered (zone not yet delegated): choose "Custom domain on other DNS", and add the TXT/CNAME record Azure shows in the zone (Record sets → Add). For the apex use an **A record set with Alias → Azure resource → your Static Web App**; for `www`, a **CNAME** to `<random-name>.azurestaticapps.net`.

**5. Make the apex the default**
- In Custom domains, select `asesor-si.tech` → **Set default**. Then `www.asesor-si.tech` redirects to `asesor-si.tech`. The free HTTPS certificate is issued automatically (a few minutes).

**6. Tell the CoS "domain ready"**
- The CoS then checks: HTTPS on both names, redirect, 404 page, sitemap/robots, OG image, links, mobile render, and reports back.

If any step shows an error, send the exact error text (never keys or tokens) and the CoS will adjust.
