/**
 * Screen architecture validator (PRD 2.0B / 19.9).
 *
 * Fails when:
 *  1. a file inside `src/modules/<domain>/screens/` is not named `*Screen.tsx`
 *     (except `index.ts`);
 *  2. a `*Screen.tsx` file lives outside `screens/` or `src/components/layout/`;
 *  3. an Expo Router file under `src/app/` (except `_layout.tsx` and
 *     `src/app/api/**`) is not a thin re-export from a `screens/` module;
 *  4. a screen has no matching `__tests__/<Name>.test.tsx`;
 *  5. a forbidden screen folder (`pages`, `views`, `containers`, `routes`)
 *     exists under `src/`.
 *
 * Run with: node --experimental-strip-types scripts/validate-screens.ts
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const ROOT = process.cwd();
const SRC = join(ROOT, "src");
const APP = join(SRC, "app");
const MODULES = join(SRC, "modules");
const LAYOUT = join(SRC, "components", "layout");
const FORBIDDEN_DIRS = new Set(["pages", "views", "containers", "routes"]);

const errors: string[] = [];

function walk(path: string, out: string[] = []): string[] {
  if (!existsSync(path)) return out;
  for (const entry of readdirSync(path)) {
    const full = join(path, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      walk(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

function rel(path: string): string {
  return relative(ROOT, path).split(sep).join("/");
}

function isScreenFile(name: string): boolean {
  return /Screen\.tsx$/.test(name);
}

/* 1. Every screen inside screens/ must be named *Screen.tsx. */
if (existsSync(MODULES)) {
  for (const domain of readdirSync(MODULES)) {
    const screensDir = join(MODULES, domain, "screens");
    if (!existsSync(screensDir)) continue;
    for (const file of readdirSync(screensDir)) {
      if (file === "index.ts") continue;
      if (!isScreenFile(file)) {
        errors.push(`[screens-naming] ${rel(join(screensDir, file))} must end with "Screen.tsx"`);
      }
    }
  }
}

/* 2. *Screen.tsx must not live outside screens/ or components/layout/. */
for (const file of walk(SRC)) {
  if (!isScreenFile(file)) continue;
  const parts = rel(file).split("/");
  const inScreens = parts.includes("screens");
  const inLayout = file.startsWith(LAYOUT);
  if (!inScreens && !inLayout) {
    errors.push(`[screen-location] ${rel(file)} must live in src/modules/<domain>/screens/`);
  }
}

/* 3. Route files must be thin re-exports. */
const THIN_REEXPORT =
  /^\s*(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/\s*)*export\s*\{\s*(?:default|[A-Za-z0-9_$]+\s+as\s+default)\s*\}\s*from\s*["']@\/modules\/[^"']+\/screens\/[^"']+["'];?\s*$/;

for (const file of walk(APP)) {
  const name = rel(file);
  if (name.endsWith("_layout.tsx")) continue;
  if (name.startsWith("src/app/api/")) continue;
  if (!/\.(tsx|ts)$/.test(name)) continue;
  const text = readFileSync(file, "utf8").trim();
  if (!THIN_REEXPORT.test(text)) {
    errors.push(
      `[thin-route] ${name} must only re-export a Screen, e.g. ` +
        `export { HomeScreen as default } from "@/modules/home/screens/HomeScreen";`,
    );
  }
}

/* 4. Every screen needs a test file. */
for (const file of walk(MODULES)) {
  if (!isScreenFile(file)) continue;
  const parts = rel(file).split("/");
  const screensIndex = parts.indexOf("screens");
  if (screensIndex < 0) continue;
  const domain = parts[screensIndex - 1];
  const base = parts[parts.length - 1].replace(/\.tsx$/, "");
  const testFile = join(MODULES, domain, "__tests__", `${base}.test.tsx`);
  if (!existsSync(testFile)) {
    errors.push(`[screen-test] missing ${rel(testFile)} for ${rel(file)}`);
  }
}

/* 5. Forbidden screen folder names. */
for (const file of walk(SRC)) {
  const parts = rel(file).split("/");
  for (const part of parts.slice(0, -1)) {
    if (FORBIDDEN_DIRS.has(part)) {
      errors.push(`[forbidden-folder] "${part}" is not an allowed screen folder (${rel(file)})`);
    }
  }
}

if (errors.length > 0) {
  console.error(`validate-screens: ${errors.length} problem(s) found\n`);
  for (const error of errors) console.error(`  - ${error}`);
  console.error("\nFix the items above. See PRD section 2.0B.");
  process.exit(1);
}

console.log("validate-screens: OK — all screens follow the Screen architecture.");
