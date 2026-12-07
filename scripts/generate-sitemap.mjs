import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

const baseUrl = "https://itsdep.space";
const urls = [
  `${baseUrl}/`,
  `${baseUrl}/?lang=id`,
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (loc) => `  <url>\n    <loc>${loc}</loc>\n  </url>`,
  )
  .join("\n")}
</urlset>
`;

writeFileSync(resolve("public", "sitemap.xml"), xml, "utf8");
