"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/db";
import type { Achievement } from "@/lib/game/types";

export type SaveScoreInput = {
  oyuncuAdi: string;
  mod: string;
  skor: number;
  tur: number;
  toplamEmisyon: number;
  toplamKar: number;
  memnuniyet: number;
  rozetler: Achievement[];
};

export async function saveGameScore(input: SaveScoreInput) {
  db.insert(schema.oyunSkorlari)
    .values({
      id: randomUUID(),
      oyuncuAdi: input.oyuncuAdi,
      mod: input.mod,
      skor: input.skor,
      tur: input.tur,
      toplamEmisyon: input.toplamEmisyon,
      toplamKar: input.toplamKar,
      memnuniyet: input.memnuniyet,
      rozetler: input.rozetler as never,
      olusturmaTarihi: new Date(),
    })
    .run();
  revalidatePath("/oyun/liderlik");
  return { ok: true };
}
