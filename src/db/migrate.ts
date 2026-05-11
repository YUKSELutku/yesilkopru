import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { db } from "./index";

async function main() {
  console.log("→ Migrasyonlar uygulanıyor...");
  migrate(db, { migrationsFolder: "./drizzle" });
  console.log("✓ Migrasyonlar tamamlandı.");
  process.exit(0);
}

main().catch((err) => {
  console.error("✗ Migrasyon hatası:", err);
  process.exit(1);
});
