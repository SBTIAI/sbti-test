/**
 * 极简静态文件 HTTP 服务。
 *   tsx serve.ts
 * 可选环境变量：
 *   PORT        默认 3366
 *   SERVE_ROOT  相对本文件目录，默认 template；预览构建结果用 npm run preview
 */
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { basename, extname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { applyConfigToHtml, tryLoadConfig } from "./config-inject.js";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const ROOT = resolve(__dirname, process.env.SERVE_ROOT ?? "template");
const PORT = Number(process.env.PORT) || 37878;

const MIME: Record<string, string> = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".ico": "image/x-icon",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".woff2": "font/woff2",
};

function safePath(urlPath: string): string | null {
    const pathname = urlPath === "/" ? "/index.html" : urlPath;
    const rel = pathname.replace(/^\/+/, "") || "index.html";
    if (rel.includes("..")) return null;
    const filePath = resolve(ROOT, rel);
    if (relative(ROOT, filePath).startsWith("..")) return null;
    return filePath;
}

async function handler(req: IncomingMessage, res: ServerResponse) {
    if (req.method !== "GET" && req.method !== "HEAD") {
        res.writeHead(405, { Allow: "GET, HEAD" });
        res.end();
        return;
    }

    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const filePath = safePath(url.pathname);
    if (!filePath) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
    }

    try {
        const st = await stat(filePath);
        if (!st.isFile()) {
            res.writeHead(404);
            res.end("Not Found");
            return;
        }
        const ext = extname(filePath);
        res.setHeader("Content-Type", MIME[ext] ?? "application/octet-stream");
        if (req.method === "HEAD") {
            res.writeHead(200);
            res.end();
            return;
        }
        let buf: Buffer | string = await readFile(filePath);
        if (ext === ".html" && basename(filePath) === "index.html") {
            const cfg = tryLoadConfig();
            if (cfg) {
                buf = applyConfigToHtml(buf.toString("utf8"), cfg);
            }
        }
        res.writeHead(200);
        res.end(buf);
    } catch {
        res.writeHead(404);
        res.end("Not Found");
    }
}

createServer(handler).listen(PORT, () => {
    console.log(`http://127.0.0.1:${PORT}  →  ${ROOT}`);
});
