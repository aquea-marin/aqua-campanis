// browser-lab · automatización de navegador con Playwright
// Uso:
//   npm run demo                        -> audita los repos y captura pantallas
//   node demo.mjs https://ejemplo.com   -> captura una URL concreta
//   HEADED=1 node demo.mjs              -> con ventana visible
//   BROWSER=firefox node demo.mjs       -> usa Firefox en vez de Chromium
import { chromium, firefox } from "playwright";
import { access, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const WATERMARK = "Aqua Campanis · browser-lab · proyecto fan no oficial";

const OUT = "out";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const HEADED = process.env.HEADED === "1";
const BROWSER = (process.env.BROWSER ?? "chromium").toLowerCase();
const REPOS = ["aqua-campanis", "proyectos-noche", "cronicas-bruma"];
const USER = "aquea-marin";

const libre = BROWSER === "firefox" ? firefox : chromium;
const headless = !HEADED;

const slug = (s) => s.replace(/^https?:\/\//, "").replace(/[^\w.-]+/g, "_").slice(0, 80);

async function auditRepos(page) {
  const report = [];
  for (const name of REPOS) {
    const url = `https://github.com/${USER}/${name}`;
    await page.goto(url, { waitUntil: "domcontentloaded" });
    // networkidle en GitHub puede tardar una eternidad; basta con el h1.
    await page.waitForSelector("h1", { timeout: 8_000 }).catch(() => {});
    await page.waitForTimeout(350);

    const info = await page.evaluate(() => ({
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.content ?? "",
      heading: document.querySelector("h1")?.innerText.trim() ?? "",
    }));

    const api = await page.evaluate(async (repo) => {
      try {
        const res = await fetch(`https://api.github.com/repos/${repo}`);
        if (!res.ok) return null;
        const j = await res.json();
        return { stars: j.stargazers_count, language: j.language, pushedAt: j.pushed_at };
      } catch {
        return null;
      }
    }, `${USER}/${name}`);

    await page.screenshot({ path: path.join(OUT, `repo-${name}.png`) });
    report.push({ name, url, ...info, api });
    console.log(`✓ ${name}: ${info.title}`);
  }
  await writeFile(path.join(OUT, "report.json"), JSON.stringify(report, null, 2));
  return report;
}

async function captureUrl(page, url) {
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(500);
  const file = path.join(OUT, `${slug(url)}.png`);
  await page.screenshot({ path: file, fullPage: true });
  const title = await page.title();
  console.log(`✓ ${url} -> ${file} (${title})`);
  return { url, title, file };
}

async function main() {
  await mkdir(OUT, { recursive: true });

  const browser = await libre.launch({ headless });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: "es-ES",
    colorScheme: "dark",
  });

  try {
    const page = await context.newPage();
    page.setDefaultTimeout(15_000);

    const target = process.argv[2];
    if (target) return await captureUrl(page, target);

    const result = await auditRepos(page);

    // Vistas previas locales, relativas a este script.
    const previews = [
      ["marca", path.join(HERE, "../../brand/preview.html")],
      ["web", path.join(HERE, "../../web/index.html")],
    ];
    for (const [label, file] of previews) {
      try {
        await access(file);
      } catch {
        console.log(`· sin vista previa de ${label} (se omite)`);
        continue;
      }
      await page.goto(pathToFileURL(file).href, { waitUntil: "load" });
      await page.waitForTimeout(500);
      const output = path.join(OUT, `${label}-preview.png`);
      await page.screenshot({ path: output, fullPage: true });
      console.log(`✓ ${label}: ${output}`);
    }

    console.log(`\nListo. Resultados en ./${OUT}/`);
    console.log(`✦ ${WATERMARK}`);
    return result;
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }
}

main().catch((err) => {
  console.error("browser-lab error:", err.message);
  process.exit(1);
});
