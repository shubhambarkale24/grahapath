# GrahaPath website

A free Vedic birth chart and exam-timing website for competitive-exam aspirants, in English and Marathi. Everything runs in the visitor's browser: there is no server or database, and birth details never leave the visitor's device.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The website: layout, English and Marathi text, places list, plans and prices |
| `config.js` | Your settings (the WhatsApp number) |
| `core.js` | Reading rules: strengths, 24-month timing scores, remedies |
| `engine.js` | Chart maths: Lahiri ayanamsa, whole-sign houses, nakshatras, Vimshottari dasha |
| `astronomy.min.js` | Planet positions ([Astronomy Engine](https://github.com/cosinekitty/astronomy) 2.1.19, MIT licence) |

Keep all five files together in the top level of the repository.

## Put it online with GitHub Pages (free)

1. Sign in to github.com and create a new repository named `grahapath`. Make it **Public**, because free accounts can publish only public repositories. Click **Create repository**.
2. On the new repository's page, click **uploading an existing file** (or **Add file → Upload files**). Drag in all the files from this folder and click **Commit changes**.
3. Open **Settings → Pages**. Under "Build and deployment", set **Source** to **Deploy from a branch**, pick the **main** branch and the **/ (root)** folder, and click **Save**.
4. Wait a minute or two, then refresh the Pages settings. The site will be at `https://YOUR-USERNAME.github.io/grahapath/`.

After this, every change you commit is published automatically within a minute or two.

## Turn on WhatsApp pre-booking

Open `config.js` on GitHub, click the pencil icon, and put your number between the quotes, with the country code and digits only (for example `'919876543210'`). Commit the change. The paid plans then show a "Pre-book on WhatsApp" button that opens a chat with the plan name filled in.

## Change text or prices

In `index.html`, the English and Marathi texts are in the `UI` list inside the last script, and the plans and prices are in `PLANS` just below it. Edit both languages together.

## Use your own domain (optional)

Buy a domain such as grahapath.in, then type it in **Settings → Pages → Custom domain** and click **Save**. Point the domain's DNS to GitHub as shown in [GitHub's custom domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site), then tick **Enforce HTTPS**.

## Good to know

- **AI answers:** the "Ask a question" box works only when the page is opened inside Claude, so it stays hidden on this site. AI answers here would need a small server holding an Anthropic API key.
- **Payments:** GitHub Pages may not be used to run an online business or e-commerce site ([GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)). Before you take payments, move the site to a host that allows business use.
- **Accuracy:** planet positions were checked against Swiss Ephemeris on 42 charts from 1950 to 2030 and agree to within one arcminute.
- **Birth time:** places in the list use Indian Standard Time (UTC+5:30). For a birth elsewhere, choose "Other place" and enter the latitude, longitude and UTC offset.
