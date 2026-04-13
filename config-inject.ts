/**
 * 从 config.json 注入 index.html（域名、SEO、相关链接、友情链接）
 *
 * 部署到不同域名时，**不要**为每个平台改 config.json，在构建环境设其一即可：
 * - `SITE_PUBLIC_BASE` — 推荐：完整站点根（无尾部 /），如 `https://user.github.io/repo`
 * - 或 `SITE_ORIGIN` + 可选 `SITE_BASE_PATH`（子路径项目页，如 `/repo`）
 * 未设置时回退 `config.json` 的 `site.origin` / `site.basePath`；在 Vercel/Netlify 构建时可用 `VERCEL_URL` / `URL` 自动推断。
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
export const CONFIG_PATH = resolve(__dirname, "config.json");

export type FriendLink = { name: string; url: string };

export type SiteConfig = {
    /** origin：仅 scheme+host；项目子路径用 basePath（如 GitHub Pages 的 `/repo`） */
    site: { origin: string; basePath?: string };
    seo: {
        title: string;
        description: string;
        keywords: string;
        robots: string;
        ogSiteName: string;
        ogLocale: string;
        ogTitle: string | null;
        ogDescription: string | null;
        ogImagePath: string;
        ogImageType: string;
        ogImageWidth: number;
        ogImageHeight: number;
        ogImageAlt: string;
        twitterCard: string;
        twitterSite: string | null;
    };
    relatedLinks: FriendLink[];
    friendLinks: FriendLink[];
};

/** 规范为 "" 或 "/segment"，无尾部斜杠（除根外） */
export function normalizeBasePath(p: string | undefined): string {
    if (p == null || String(p).trim() === "") return "";
    let s = String(p).trim();
    if (!s.startsWith("/")) s = `/${s}`;
    return s.replace(/\/$/, "") || "";
}

/**
 * 解析最终「站点公开根」：canonical、og:image 绝对地址均基于此（无尾部 /）。
 */
export function resolveSitePublicBase(config: SiteConfig): string {
    const explicit = process.env.SITE_PUBLIC_BASE?.trim();
    if (explicit) return explicit.replace(/\/$/, "");

    const envOrigin = process.env.SITE_ORIGIN?.trim();
    const fileOrigin = config.site.origin?.trim() ?? "";
    let origin = (envOrigin || fileOrigin).replace(/\/$/, "");

    const basePathRaw =
        process.env.SITE_BASE_PATH !== undefined ? process.env.SITE_BASE_PATH : config.site.basePath;
    let basePath = normalizeBasePath(basePathRaw);

    if (!envOrigin && !fileOrigin) {
        // GitHub Actions：build / pages 未显式写 SITE_PUBLIC_BASE 时，按仓库推断 GitHub Pages 形态 URL
        if (process.env.GITHUB_ACTIONS === "true" && process.env.GITHUB_REPOSITORY) {
            const [owner, ...rest] = process.env.GITHUB_REPOSITORY.split("/");
            const repo = rest.join("/");
            if (owner && repo) {
                if (repo === `${owner}.github.io`) {
                    origin = `https://${owner}.github.io`;
                    basePath = "";
                } else {
                    origin = `https://${owner}.github.io`;
                    basePath = normalizeBasePath(`/${repo}`);
                }
            }
        } else if (process.env.GITLAB_CI === "true" && process.env.CI_PAGES_URL) {
            try {
                const u = new URL(process.env.CI_PAGES_URL);
                origin = u.origin;
                basePath = normalizeBasePath(u.pathname);
            } catch {
                /* ignore */
            }
        } else if (process.env.VERCEL_URL) {
            origin = `https://${process.env.VERCEL_URL.replace(/^https?:\/\//i, "").replace(/\/$/, "")}`;
        } else if (process.env.URL && /^https?:\/\//i.test(process.env.URL)) {
            try {
                const u = new URL(process.env.URL);
                origin = u.origin;
                basePath = normalizeBasePath(u.pathname);
            } catch {
                /* ignore */
            }
        } else if (process.env.CF_PAGES_URL && /^https?:\/\//i.test(process.env.CF_PAGES_URL)) {
            try {
                const u = new URL(process.env.CF_PAGES_URL);
                origin = u.origin;
                basePath = normalizeBasePath(u.pathname);
            } catch {
                /* ignore */
            }
        }
    }

    const merged = `${origin}${basePath}`.replace(/\/$/, "");
    if (!merged) {
        throw new Error(
            "无法解析站点 URL：请在 config.json 设置 site.origin，或构建时设置 SITE_PUBLIC_BASE（或 SITE_ORIGIN[+SITE_BASE_PATH]）",
        );
    }
    return merged;
}

/** 站点静态资源路径前缀：`""` 或 `"/repo"`，与 resolveSitePublicBase 的 pathname 一致（GitHub Pages 项目页需要） */
export function resolveSiteBasePrefix(config: SiteConfig): string {
    try {
        const pathname = new URL(resolveSitePublicBase(config)).pathname;
        return normalizeBasePath(pathname);
    } catch {
        return "";
    }
}

function escapeHtmlAttr(s: string): string {
    return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

function absoluteImageUrl(origin: string, pathOrUrl: string): string {
    const p = pathOrUrl.trim();
    if (/^https?:\/\//i.test(p)) return p;
    const base = origin.replace(/\/$/, "");
    const path = p.startsWith("/") ? p : `/${p}`;
    return `${base}${path}`;
}

/** 页脚外链列表（新窗口） */
function renderExternalListItems(links: FriendLink[]): string {
    return links
        .map(
            (l) =>
                `            <li><a href="${escapeHtmlAttr(l.url)}" target="_blank" rel="noopener">${escapeHtmlAttr(l.name)}</a></li>`,
        )
        .join("\n");
}

function renderFriendInline(links: FriendLink[]): string {
    return links
        .map(
            (l) =>
                `<a href="${escapeHtmlAttr(l.url)}" target="_blank" rel="noopener">${escapeHtmlAttr(l.name)}</a>`,
        )
        .join("\n          ");
}

export function loadConfig(): SiteConfig {
    if (!existsSync(CONFIG_PATH)) {
        throw new Error(`缺少 ${CONFIG_PATH}`);
    }
    const raw = readFileSync(CONFIG_PATH, "utf8");
    return JSON.parse(raw) as SiteConfig;
}

export function tryLoadConfig(): SiteConfig | null {
    if (!existsSync(CONFIG_PATH)) return null;
    try {
        return loadConfig();
    } catch {
        return null;
    }
}

export function applyConfigToHtml(html: string, config: SiteConfig): string {
    const publicBase = resolveSitePublicBase(config);
    const siteBasePrefix = resolveSiteBasePrefix(config);
    const canonicalUrl = `${publicBase}/`;
    const { seo } = config;
    const ogTitle = seo.ogTitle ?? seo.title;
    const ogDescription = seo.ogDescription ?? seo.description;
    const ogImageUrl = absoluteImageUrl(publicBase, seo.ogImagePath);
    const twitterSiteMeta =
        seo.twitterSite && seo.twitterSite.trim()
            ? `  <meta name="twitter:site" content="${escapeHtmlAttr(seo.twitterSite.trim())}" />\n`
            : "";

    const map: Record<string, string> = {
        "%%SEO_TITLE%%": escapeHtmlAttr(seo.title),
        "%%SEO_DESCRIPTION%%": escapeHtmlAttr(seo.description),
        "%%SEO_KEYWORDS%%": escapeHtmlAttr(seo.keywords),
        "%%SEO_ROBOTS%%": escapeHtmlAttr(seo.robots),
        "%%CANONICAL_URL%%": escapeHtmlAttr(canonicalUrl),
        "%%OG_SITE_NAME%%": escapeHtmlAttr(seo.ogSiteName),
        "%%OG_LOCALE%%": escapeHtmlAttr(seo.ogLocale),
        "%%OG_TITLE%%": escapeHtmlAttr(ogTitle),
        "%%OG_DESCRIPTION%%": escapeHtmlAttr(ogDescription),
        "%%OG_URL%%": escapeHtmlAttr(canonicalUrl),
        "%%OG_IMAGE_URL%%": escapeHtmlAttr(ogImageUrl),
        "%%OG_IMAGE_TYPE%%": escapeHtmlAttr(seo.ogImageType),
        "%%OG_IMAGE_WIDTH%%": String(seo.ogImageWidth),
        "%%OG_IMAGE_HEIGHT%%": String(seo.ogImageHeight),
        "%%OG_IMAGE_ALT%%": escapeHtmlAttr(seo.ogImageAlt),
        "%%TWITTER_CARD%%": escapeHtmlAttr(seo.twitterCard),
        "%%TWITTER_TITLE%%": escapeHtmlAttr(ogTitle),
        "%%TWITTER_DESCRIPTION%%": escapeHtmlAttr(ogDescription),
        "%%TWITTER_IMAGE_URL%%": escapeHtmlAttr(ogImageUrl),
        "%%TWITTER_IMAGE_ALT%%": escapeHtmlAttr(seo.ogImageAlt),
        "%%TWITTER_SITE_META%%": twitterSiteMeta,
        "%%RELATED_LINKS_LIST_ITEMS%%": renderExternalListItems(config.relatedLinks),
        "%%FRIEND_LINKS_LIST_ITEMS%%": renderExternalListItems(config.friendLinks),
        "%%FRIEND_LINKS_INLINE%%": renderFriendInline(config.friendLinks),
        "%%SITE_BASE_PREFIX%%": siteBasePrefix,
    };

    let out = html;
    for (const [token, value] of Object.entries(map)) {
        if (!out.includes(token)) {
            continue;
        }
        out = out.split(token).join(value);
    }
    return out;
}
