# Dallas domain migration inventory

Ahrefs Pages by Backlinks, December 3, 2026. Both protocols, all subdomains, live and all-time reports. Paths refer to the new site. Per-URL referring domains overlap. Existing canonical tags use www.bluecrownproperties.com; confirm the canonical host before cutover.

## Live backlink targets

| Legacy URL | Live backlinks | Live referring domains | Lost backlinks | Destination or decision |
|---|---:|---:|---:|---|
| https://www.dallasproperty.management/ | 1202 | 819 | 640 | `/` — homepage; preserve query parameters. |
| https://dallasproperty.management/ | 679 | 650 | 231 | `/` — homepage; preserve query parameters. |
| http://www.dallasproperty.management/ | 5 | 5 | 46 | `/` — homepage; preserve query parameters. |
| https://www.dallasproperty.management/mckinney-property-management | 1 | 1 | 7 | `/service-areas/mckinney/` — corresponding city management page. |
| https://www.dallasproperty.management/plano-property-management | 1 | 1 | 6 | `/service-areas/plano/` — corresponding city management page. |
| https://www.dallasproperty.management/dallas-homes-for-rent | 1 | 1 | 4 | `/properties/` — rental inventory. |
| https://www.dallasproperty.management/fort-worth-property-management | 1 | 1 | 3 | `/service-areas/fort-worth/` — corresponding city management page. |
| https://www.dallasproperty.management/testimonials | 2 | 1 | 0 | `/company/#reviews` — featured Google reviews. |
| https://www.dallasproperty.management/?ref=poyst | 1 | 1 | 0 | `/` — homepage; preserve query parameters. |
| https://www.dallasproperty.management/agents | 1 | 1 | 0 | **Create** agent referral program and submission page. Confirm current program and fee terms. |
| https://www.dallasproperty.management/dallas-homes-for-sale | 1 | 1 | 0 | **Missing** — confirm brokerage scope and provide current sales inventory or an approved sales destination. |

## Historical-only targets

| Legacy URL | Live backlinks | Live referring domains | Lost backlinks | Destination or decision |
|---|---:|---:|---:|---|
| https://www.dallasproperty.management/dallas-property-management | 0 | 0 | 3 | `/service-areas/dallas/` — corresponding city management page. |
| https://www.dallasproperty.management/images/pm-banner.jpg | 0 | 0 | 2 | **Missing asset** — recover original banner or map to a verified equivalent image. |
| https://www.dallasproperty.management/index | 0 | 0 | 2 | `/` — homepage; preserve query parameters. |
| https://www.dallasproperty.management/residents/resident-access | 0 | 0 | 2 | https://bluecrownproperties.rentvine.com/portals/resident/ — existing resident login linked by Blue Crown. |
| https://www.dallasproperty.management/residents/resident-access/ | 0 | 0 | 2 | https://bluecrownproperties.rentvine.com/portals/resident/ — existing resident login linked by Blue Crown. |
| http://dallasproperty.management/ | 0 | 0 | 1 | `/` — homepage; preserve query parameters. |
| https://www.dallasproperty.management/about | 0 | 0 | 1 | `/company/` |
| https://www.dallasproperty.management/browse-105894/InvestmentsForSale.html | 0 | 0 | 1 | **Missing** — confirm brokerage scope and provide current sales inventory or an approved sales destination. |
| https://www.dallasproperty.management/browse-54273/ApplyNow.html | 0 | 0 | 1 | **Partial** — `/properties/` offers listing-specific applications; confirm handoff or add an application chooser. |
| https://www.dallasproperty.management/browse-54274/ResidentAccess.html | 0 | 0 | 1 | https://bluecrownproperties.rentvine.com/portals/resident/ — existing resident login linked by Blue Crown. |
| https://www.dallasproperty.management/browse-85743/OwnerPortal.html | 0 | 0 | 1 | https://bluecrownproperties.rentvine.com/portals/owner/ — existing owner login linked by Blue Crown. |
| https://www.dallasproperty.management/browse-88406/AustinPropertyManagementServices.html | 0 | 0 | 1 | **Missing** — confirm Austin coverage; create a city page only if still served. |
| https://www.dallasproperty.management/browse-88408/DallasPropertyManagementServices.html | 0 | 0 | 1 | `/service-areas/dallas/` — corresponding city management page. |
| https://www.dallasproperty.management/browse-93809/RentalListings.html | 0 | 0 | 1 | `/properties/` — rental inventory. |
| https://www.dallasproperty.management/fort-worth-property-management/ | 0 | 0 | 1 | `/service-areas/fort-worth/` — corresponding city management page. |
| https://www.dallasproperty.management/privacy-policy | 0 | 0 | 1 | `/privacy/` |
| https://www.dallasproperty.management/property-management/owner-portal/ | 0 | 0 | 1 | https://bluecrownproperties.rentvine.com/portals/owner/ — existing owner login linked by Blue Crown. |

## Cutover verification

Set permanent redirects directly to the approved canonical URLs. Verify every legacy URL over HTTPS and HTTP, including host aliases, query strings, slash variants, and the reviews fragment. Test deployed destinations before switching DNS. This inventory covers Ahrefs-observed backlink targets; Search Console and legacy access logs can identify additional landing pages.
