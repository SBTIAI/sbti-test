/**
 * 构建：将 template/ 同步到 dist/，并用 config.json 注入 index.html
 */
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { applyConfigToHtml, loadConfig } from "./config-inject.js";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const templateDir = resolve(__dirname, "template");
const distDir = resolve(__dirname, "dist");

if (!existsSync(templateDir)) {
    console.error("缺少 template/ 目录");
    process.exit(1);
}

rmSync(distDir, { recursive: true, force: true });
mkdirSync(distDir, { recursive: true });
cpSync(templateDir, distDir, { recursive: true });

const indexDist = resolve(distDir, "index.html");
const raw = readFileSync(indexDist, "utf8");
writeFileSync(indexDist, applyConfigToHtml(raw, loadConfig()));
console.log("已输出 dist/（已注入 config.json）");
