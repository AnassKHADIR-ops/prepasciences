// Usage : node scripts/test-pdf-source.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";

const code = ts.transpileModule(fs.readFileSync(new URL("../src/lib/pdfSource.ts", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.ESNext },
}).outputText;
const { pdfSource } = await import(`data:text/javascript,${encodeURIComponent(code)}`);
const id = "16tTjBS1Az8HZztX2qliAzAeYtRUg5FkK";

assert.deepEqual(pdfSource(`https://drive.google.com/file/d/${id}/preview`), { src: `/api/pdf/drive/${id}`, key: `drive:${id}` });
assert.equal(pdfSource(`https://drive.google.com/open?id=${id}`).key, `drive:${id}`);
assert.equal(pdfSource("/resumes/meca-01-cinematique.pdf#page=3").key, "/resumes/meca-01-cinematique.pdf");
assert.equal(pdfSource("https://exemple.com/a.pdf"), null);
assert.equal(pdfSource("//exemple.com/a.pdf"), null);
assert.equal(pdfSource(`https://docs.google.com/document/d/${id}/edit`), null);
console.log("pdfSource : OK");
