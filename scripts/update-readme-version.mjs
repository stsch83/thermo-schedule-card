import fs from "node:fs";
import path from "node:path";

const version = process.argv[2];
if (!version) {
  console.error("Usage: node scripts/update-readme-version.mjs <version>");
  process.exit(1);
}
const readmePath = path.resolve(process.cwd(), "README.md");
let content = fs.readFileSync(readmePath, "utf8");
const before = content;
content = content.replace(
  /(thermo-schedule-card\.js\?v=)[0-9]+\.[0-9]+\.[0-9]+(?:-[0-9A-Za-z.-]+)?/g,
  `$1${version}`
);
fs.writeFileSync(readmePath, content);
console.log(before === content ? "README version unchanged" : `README resource URL set to v${version}`);
