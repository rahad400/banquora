# BANQUORA — Image Short Name, Code Name, Kothay Use Hobe

File location: `apps/web/public/images/` — code-e path `/images/<file>`.
Code name use korte chaile `apps/web/lib/images.ts` theke import koro: `import { IMAGES } from "@/lib/images"` tarpor `IMAGES.hero`, `IMAGES.logoLight` ityadi. Hardcode path na likhe code name use koro, pore file bodlale ek jaygay bodlabe.
Niyom: prottek page-e alada relevant image, same image bar bar na. Screen.png screenshot site-e use na.

| Short Name | Code Name | File | Kothay Use Hobe |
|---|---|---|---|
| Hero | `IMAGES.hero` | hero-banquora-buffet.jpg | Home page hero full background (PC full, mobile crop) |
| Logo Dark | `IMAGES.logoDark` | logo-banquora-dark.png | Dashboard sidebar, footer (burgundy/dark bg) |
| Logo Light | `IMAGES.logoLight` | logo-banquora-light.png | Public navbar (cream/light bg) |
| Auth BG | `IMAGES.authBg` | auth-banquora-bg.png | Login + Register page side background |
| Wedding Biryani | `IMAGES.weddingBiryani` | wedding-royal-biryani.png | Home featured package 1 / Wedding package card |
| Corporate Gala | `IMAGES.corporateGala` | corporate-gala-buffet.png | Home featured package 2 / Corporate package card |
| Family Curry | `IMAGES.familyCurry` | family-soiree-curry.png | Home featured package 3 / Family package card |
| Wedding Hall | `IMAGES.weddingHall` | wedding-reception-hall.png | All Packages page header / Wedding category |
| Corporate Table | `IMAGES.corporateTable` | corporate-dining-table.png | Corporate category card / package card |
| Birthday Table | `IMAGES.birthdayTable` | birthday-dessert-table.png | Birthday category card / package card |
| Garden Lights | `IMAGES.gardenLights` | garden-banquet-string-lights.png | Garden/outdoor package card, About CTA bg |
| Family Dinner | `IMAGES.familyDinner` | family-celebration-dinner.png | Social/family package card |
| Package Spread | `IMAGES.packageSpread` | package-details-spread.png | Package Details page main/gallery image |
| Family Feast | `IMAGES.familyFeast` | package-family-feast.png | AI Assistant page side image / package card |
| Corporate Lunch | `IMAGES.corporateLunch` | package-corporate-lunch.png | Manager dashboard banner / corporate package |
| Garden Party | `IMAGES.gardenParty` | package-garden-party.png | Admin dashboard banner / garden package |
| About Team | `IMAGES.aboutTeam` | about-catering-team.png | About page main image |
| About Service | `IMAGES.aboutService` | about-banquet-service.png | About page service section |
| About Chef | `IMAGES.aboutChef` | about-chef-plating.png | About page chef/kitchen section |
| About Setup | `IMAGES.aboutSetup` | about-event-setup.png | About page event setup / Contact page side image |

Dashboard KPI/card-e boro image na, shudhu banner/header-e ekta kore. Package card image seed data-te ei path gula bosbe; manager upload korle ImgBB URL ashbe, tokhon upload image-i dekhabe.
PNG boro (1.5-2MB): production slow lagle webp compress kore same short/code name rekhe file bodlao, `images.ts`-e path update koro.
