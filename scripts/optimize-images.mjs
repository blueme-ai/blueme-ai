// 壓縮商品圖片：超過 500KB 的圖縮到長邊 1600px 以內並重新壓縮。
// 檔名與圖檔格式不變（data.ts 不用改）；壓完沒有小 10% 以上就保留原檔，所以可以重複執行。
// 用法：node scripts/optimize-images.mjs [--dry] [檔案…]（不給檔案就掃整個 public/images）
import { readdir, readFile, writeFile, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const MAX_BYTES = 500 * 1024;
const MAX_EDGE = 1600;
const DIR = "public/images";

const args = process.argv.slice(2);
const dry = args.includes("--dry");
const given = args.filter((a) => a !== "--dry");
const files = given.length ? given : (await readdir(DIR)).map((f) => path.join(DIR, f));

let count = 0, before = 0, after = 0;
for (const file of files) {
  if (!/\.(jpe?g|png|webp)$/i.test(file) || (await stat(file)).size <= MAX_BYTES) continue;
  const input = await readFile(file);
  const meta = await sharp(input).metadata();
  if ((meta.pages ?? 1) > 1) continue; // 動圖不處理
  // rotate()：依 EXIF 轉正（重新壓縮後 EXIF 會被移除）
  let img = sharp(input).rotate().resize({ width: MAX_EDGE, height: MAX_EDGE, fit: "inside", withoutEnlargement: true });
  if (meta.format === "jpeg") img = img.jpeg({ quality: 82, mozjpeg: true });
  else if (meta.format === "png") img = img.png({ palette: true, quality: 90, compressionLevel: 9 });
  else if (meta.format === "webp") img = img.webp({ quality: 82 });
  else continue;
  const output = await img.toBuffer();
  if (output.length > input.length * 0.9) continue;
  if (!dry) await writeFile(file, output);
  count++; before += input.length; after += output.length;
  console.log(`${file}  ${Math.round(input.length / 1024)}KB → ${Math.round(output.length / 1024)}KB`);
}
const mb = (n) => (n / 1048576).toFixed(1);
console.log(`${dry ? "（試跑）" : ""}${count} 張：${mb(before)}MB → ${mb(after)}MB`);
