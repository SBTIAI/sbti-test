# sbti-test

静态人格测试站点：构建时把 `template/` 同步到 `dist/`，并用 [`config.json`](./config.json) 注入 `index.html`。需要 Node **≥ 20**。

**[English README →](./README.md)**

## 在线演示

- **GitHub Pages:** [sbtiai.github.io/sbti-test](https://sbtiai.github.io/sbti-test/)
- **Vercel:** [sbtiai.vercel.app](https://sbtiai.vercel.app/)
- **Netlify:** [sbtiai.netlify.app](https://sbtiai.netlify.app/)
- **Cloudflare Pages:** [sbtiais.pages.dev](https://sbtiais.pages.dev/)
- **GitLab Pages:** [sbti-test-7f52e1.gitlab.io](https://sbti-test-7f52e1.gitlab.io/)


---

## 本地运行

```bash
npm ci
npm run dev          # http://localhost:37878，直接服务 template/ 并注入配置
npm run build        # 输出 dist/
npm run preview      # 预览构建结果（SERVE_ROOT=dist）
```

## 配置

改 **`config.json`**（站点地址、SEO、相关链接 / 友链）。修改后重新执行 `npm run build`。

## 部署

仓库：**`https://github.com/SBTIAI/sbti-test`**

| 平台 | 一键部署 |
|------|----------|
| **Vercel** | [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FSBTIAI%2Fsbti-test) |
| **Netlify** | [![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/SBTIAI/sbti-test) |
| **Cloudflare Pages** | [![Deploy to Cloudflare Pages](https://img.shields.io/badge/Deploy-Cloudflare%20Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://dash.cloudflare.com/pages/new) |
| **Render** | [![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/SBTIAI/sbti-test) |

向导里若询问：

- **构建命令：** `npm run build`
- **输出 / 发布目录：** `dist`
- **安装：** `npm ci` 或 `npm install`（与 [`vercel.json`](./vercel.json) 一致）

**Cloudflare Pages**（连接 Git）：仓库绑定后同样使用上述构建与输出目录；[`wrangler.toml`](./wrangler.toml) 中 `pages_build_output_dir = "./dist"`。

仓库内还自带：**GitHub Actions**（`.github/workflows/`）、**GitLab CI**（`.gitlab-ci.yml` 发布 Pages）、以及 `npm run deploy:worker`（[`wrangler.worker.toml`](./wrangler.worker.toml)，与 Pages 静态部署不同）。

## 目录结构

```
template/     # 静态资源与 index.html 源
config.json   # 构建时注入到 index.html
index.ts      # 构建脚本
serve.ts      # 本地开发 / 预览服务
```

## 脚本说明

| 命令 | 作用 |
|------|------|
| `npm run dev` / `serve` | 开发服务，根目录为 `template/` |
| `npm run build` | 生产构建 → `dist/` |
| `npm run preview` | 预览 `dist/` |
| `npm run deploy:worker` | 部署到 Cloudflare Worker（非 Pages 静态托管） |

## 许可

若仓库根目录有许可证文件则从其约定；否则以你获取本代码时的上游许可为准。
