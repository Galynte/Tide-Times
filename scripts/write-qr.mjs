import { readFileSync } from "node:fs";
import QRCode from "qrcode";

const urlFile = process.argv[2];
const pngFile = process.argv[3];
if (!urlFile || !pngFile) {
  console.error("Usage: node scripts/write-qr.mjs <url-file> <png-file>");
  process.exit(1);
}

const url = readFileSync(urlFile, "utf8").trim();
if (!url) {
  console.error("Preview URL file is empty.");
  process.exit(1);
}

await QRCode.toFile(pngFile, url, {
  width: 512,
  margin: 2,
  errorCorrectionLevel: "M",
});
console.log(`Wrote ${pngFile}`);
