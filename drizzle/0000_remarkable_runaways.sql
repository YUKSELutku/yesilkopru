CREATE TABLE `eslesmeler` (
	`id` text PRIMARY KEY NOT NULL,
	`ilan1_id` text NOT NULL,
	`ilan2_id` text NOT NULL,
	`uyum_skoru` real NOT NULL,
	`mesafe_km` real NOT NULL,
	`co2_tasarrufu` real NOT NULL,
	`ekonomik_fayda` real NOT NULL,
	`durum` text DEFAULT 'onerildi' NOT NULL,
	`olusturma_tarihi` integer NOT NULL,
	FOREIGN KEY (`ilan1_id`) REFERENCES `ilanlar`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`ilan2_id`) REFERENCES `ilanlar`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `firmalar` (
	`id` text PRIMARY KEY NOT NULL,
	`unvan` text NOT NULL,
	`vergi_no` text,
	`sektor` text NOT NULL,
	`calisan_sayisi` integer,
	`ciro_araligi` text,
	`uretim_hacmi` real,
	`uretim_birimi` text,
	`adres` text,
	`lat` real,
	`lng` real,
	`faaliyet_siniri` text,
	`iletisim_kisi` text,
	`iletisim_telefon` text,
	`olusturma_tarihi` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `ilanlar` (
	`id` text PRIMARY KEY NOT NULL,
	`firma_id` text NOT NULL,
	`tip` text NOT NULL,
	`kategori` text NOT NULL,
	`baslik` text NOT NULL,
	`miktar` real NOT NULL,
	`birim` text NOT NULL,
	`siklik` text NOT NULL,
	`kalite` text,
	`mevcut_bertaraf` text,
	`mevcut_bertaraf_maliyeti` real,
	`aciklama` text,
	`foto_base64` text,
	`lat` real NOT NULL,
	`lng` real NOT NULL,
	`durum` text DEFAULT 'aktif' NOT NULL,
	`yayin_tarihi` integer NOT NULL,
	FOREIGN KEY (`firma_id`) REFERENCES `firmalar`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `istatistikler` (
	`anahtar` text PRIMARY KEY NOT NULL,
	`deger` real NOT NULL
);
--> statement-breakpoint
CREATE TABLE `karbon_raporlari` (
	`id` text PRIMARY KEY NOT NULL,
	`firma_id` text NOT NULL,
	`donem_baslangic` integer NOT NULL,
	`donem_bitis` integer NOT NULL,
	`scope1_data` text NOT NULL,
	`scope2_data` text NOT NULL,
	`scope3_data` text NOT NULL,
	`sonuc` text NOT NULL,
	`scope1_total` real NOT NULL,
	`scope2_total` real NOT NULL,
	`scope3_total` real NOT NULL,
	`toplam_emisyon` real NOT NULL,
	`veri_kalitesi` text NOT NULL,
	`belirsizlik` real NOT NULL,
	`notlar` text,
	`olusturma_tarihi` integer NOT NULL,
	FOREIGN KEY (`firma_id`) REFERENCES `firmalar`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `oyun_skorlari` (
	`id` text PRIMARY KEY NOT NULL,
	`oyuncu_adi` text NOT NULL,
	`mod` text NOT NULL,
	`skor` integer NOT NULL,
	`tur` integer NOT NULL,
	`toplam_emisyon` real NOT NULL,
	`toplam_kar` real NOT NULL,
	`memnuniyet` integer NOT NULL,
	`rozetler` text,
	`olusturma_tarihi` integer NOT NULL
);
