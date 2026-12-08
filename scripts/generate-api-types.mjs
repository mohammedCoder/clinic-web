import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const specUrl = process.env.OPENAPI_SPEC_URL ?? "http://localhost:8080/v3/api-docs";
const fallbackSpec = path.resolve(process.cwd(), "openapi/clinic-api.json");
const outputFile = path.resolve(process.cwd(), "src/types/api.d.ts");

async function resolveSpecSource() {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);
    const response = await fetch(specUrl, { signal: controller.signal });
    clearTimeout(timeout);
    if (response.ok) {
      console.log(`Generating OpenAPI types from ${specUrl}`);
      return specUrl;
    }
  } catch {
    // Backend not running locally; fall back to checked-in OpenAPI spec.
  }
  console.log(`Backend unreachable; generating OpenAPI types from ${fallbackSpec}`);
  return fallbackSpec;
}

const source = await resolveSpecSource();
fs.mkdirSync(path.dirname(outputFile), { recursive: true });
const binPath = path.resolve(process.cwd(), "node_modules/.bin/openapi-typescript");
execFileSync(binPath, [source, "-o", outputFile], {
  stdio: "inherit",
});
