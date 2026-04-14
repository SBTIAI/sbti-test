# sbti-test

Static personality-test site: build copies `template/` → `dist/` and injects [`config.json`](./config.json) into `index.html`. Node **≥ 20**.

**[中文说明 →](./README.zh.md)**

## Demo

- **GitHub Pages:** [sbtiai.github.io/sbti-test](https://sbtiai.github.io/sbti-test/)
- **Vercel:** [sbtiai.vercel.app](https://sbtiai.vercel.app/)
- **Netlify:** [sbtiai.netlify.app](https://sbtiai.netlify.app/)
- **Cloudflare Pages:** [sbtiais.pages.dev](https://sbtiais.pages.dev/)
- **GitLab Pages:** [sbti-test-7f52e1.gitlab.io](https://sbti-test-7f52e1.gitlab.io/)

---

## Quick start

```bash
npm ci
npm run dev          # http://localhost:37878 — serves template/ with live config injection
npm run build        # outputs dist/
npm run preview      # serves dist/ (SERVE_ROOT=dist)
```

## Configuration

Edit **`config.json`** (site URL, SEO meta, related / friend links). Re-run `npm run build` after changes.

## Deploy

Repository: **`https://github.com/SBTIAI/sbti-test`**

| Platform | One-click |
|----------|-----------|
| **Vercel** | [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FSBTIAI%2Fsbti-test) |
| **Netlify** | [![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/SBTIAI/sbti-test) |
| **Cloudflare Pages** | [![Deploy to Cloudflare Pages](https://img.shields.io/badge/Deploy-Cloudflare%20Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://dash.cloudflare.com/pages/new) |
| **Render** | [![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/SBTIAI/sbti-test) |

Manual settings (if the wizard asks):

- **Build command:** `npm run build`
- **Output / publish directory:** `dist`
- **Install:** `npm ci` or `npm install` (see [`vercel.json`](./vercel.json))

Cloudflare Pages (Git integration): connect the repo, use the same build/output; [`wrangler.toml`](./wrangler.toml) sets `pages_build_output_dir = "./dist"`.

Other options already in-repo: **GitHub Actions** (`.github/workflows/`), **GitLab CI** (`.gitlab-ci.yml` → Pages), or `npm run deploy:worker` with [`wrangler.worker.toml`](./wrangler.worker.toml).

## Project layout

```
template/     # source static assets + index.html
config.json   # injected into built index.html
index.ts      # build pipeline
serve.ts      # local dev / preview server
```

## Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` / `serve` | Dev server over `template/` |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Serve `dist/` |
| `npm run deploy:worker` | Cloudflare Worker deploy (separate from Pages) |

## License

If the repository defines a license file, it applies; otherwise follow the upstream terms you obtained this code under.
