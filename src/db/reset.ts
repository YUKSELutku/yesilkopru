import fs from "node:fs";
import path from "node:path";

const DB_PATH = path.join(process.cwd(), "data", "yesilkopru.db");
const variants = [DB_PATH, `${DB_PATH}-wal`, `${DB_PATH}-shm`];

let removed = 0;
for (const p of variants) {
  if (fs.existsSync(p)) {
    fs.unlinkSync(p);
    removed++;
  }
}
console.log(`✓ Veritabanı sıfırlandı (${removed} dosya silindi). 'npm run db:migrate && npm run db:seed' ile yeniden oluştur.`);
