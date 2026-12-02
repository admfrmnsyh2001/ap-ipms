# Arsitektur

IPMS memisahkan data master dan operasi lapangan. Pusat adalah sumber kebenaran untuk master. Tiap lokasi menyimpan salinan master, mencatat kejadian checkpoint, dan menggerakkan perangkat di gerbang.

## Komponen

### Aplikasi web (`apps/app`)

Antarmuka Lit yang di-build Vite dan disajikan nginx. Tiga permukaan:

- Administrator: master data dan laporan.
- Supervisor: antrian persetujuan dan laporan bypass.
- Operator: layar checkpoint di `/op`, biasanya dibuka dari Android.

Klien Directus memakai URL `https://<host>:8443` kecuali `config.json` menimpanya. Websocket Directus dipakai untuk kejadian wajah (`biostar_event`).

### Directus (`apps/directus`)

Directus 11.4 dengan SQLite. Extension di-mount dari `extensions/` ke `/directus/extensions`.

Compose produksi (`docker-compose.yaml`) menjalankan Directus, nginx untuk aplikasi web, Traefik, dan Mailpit. Compose pengembangan (`docker-compose.dev.yaml`) menjalankan Directus, Traefik, dan Mailpit tanpa nginx.

### Extension (`extensions/directus-hook-app`)

Bundle Directus dengan dua entry:

- Hook `hooks` (`src/hooks.ts`): mencatat event admin, menggerakkan palang, mendengarkan BioStar, dan menjadwalkan sinkronisasi.
- Endpoint `endpoints` (`src/endpoints.ts`): id `ipms`, sehingga URL-nya `/ipms/...`.

Hook BioStar dan penjadwal sinkronisasi hanya didaftarkan bila `APP_CENTRAL_URL` terisi. Instance tanpa variabel itu adalah pusat.

### BioStar 2

Klien di extension login ke `APP_BIOSTAR_HOST` sebagai `APP_BIOSTAR_LOGINID` (bawaan `admin`) dengan `APP_BIOSTAR_PASSWORD`. Sertifikat tidak diverifikasi.

Event yang dipakai:

| Kode BioStar | Arti di IPMS |
| --- | --- |
| `4867` | Wajah dikenali (`FaceDetected`) |
| `4102` | Kartu terverifikasi (`BypassDetected`), hanya jika user ada di koleksi `bypasser` |

Perangkat BioStar dipetakan ke checkpoint lewat `checkpoint.ac_device_id`.

### Controller road blocker (`apps/controller`)

WT32-ETH01 mendengarkan TCP port `12345`. Extension mengirim satu baris:

| Payload | GPIO | Perilaku |
| --- | --- | --- |
| `\|\|\|O` | 14 (`RB_OPEN`) | Pulsa nyala 1 detik, lalu mati. Palang terbuka. |
| `\|\|\|C` | 15 (`RB_CLOSE`) | Pulsa tutup 1 detik. Palang tertutup. |
| `\|\|\|H` | 14 | Pin buka tetap nyala. Palang ditahan terbuka. |

IP tujuan adalah `checkpoint.rb_ip`.

### Android (`apps/android`)

WebView layar penuh. UID kartu NFC dikirim ke `window.nfcTagCallback`. Kamera dipakai untuk unggah bukti. Delapan ketukan membuka layar URL awal.

## Pusat dan lokal

```text
Pusat                                    Lokal (APP_LOCAL, misalnya AT atau PK)
┌─────────────────────────┐              ┌──────────────────────────────┐
│ users, local,           │  adminevent  │ local_adminevent             │
│ checkpoint, organization│ ───────────► │ salinan master + berkas      │
│ vehicle, driver, temp   │              │ driver → user BioStar        │
│                         │              │                              │
│ central_cpevent         │ ◄─────────── │ cpevent                      │
│ laporan                 │  tiap menit  │ biostar_event, approval,     │
└─────────────────────────┘              │ bypass, perintah palang      │
                                         └──────────────────────────────┘
```

### Master ke lokal

Setiap buat, ubah, atau hapus pada `local`, `checkpoint`, `organization`, `vehicle`, `driver`, `temp`, dan pengguna Directus menulis baris `adminevent`.

Lokal, lewat `GET /ipms/sync/adminevent` (juga dijadwalkan `* * * * *`):

1. Membaca id terakhir di `local_adminevent`.
2. Mengambil `adminevent` pusat dengan `id` lebih besar, memakai `APP_CENTRAL_TOKEN`.
3. Menerapkan event ke koleksi lokal tanpa memancarkan event baru.
4. Mengunduh `photo` atau `document` dari aset pusat bila belum ada.
5. Untuk `driver`, membuat atau memperbarui user BioStar dan template wajah.

Id BioStar pengemudi adalah `Number(id driver) + 1000`. Nilai itu disimpan di `driver.biostar_user`.

### Kejadian checkpoint ke pusat

Lokal memanggil `GET /ipms/central/cpevent?local=<APP_LOCAL>` untuk mengetahui `index` terakhir yang sudah diterima pusat, lalu `POST` baris `cpevent` yang lebih baru. Pusat menyimpannya di `central_cpevent` dengan `local` dan `index` (id lokal). Id pusat tidak dipakai ulang.

## Kapan palang bergerak

Hook `captureCpEvents` bereaksi di lokal:

| Pemicu | Perintah |
| --- | --- |
| `cpevent` `NormalChecked` atau `ExpiredChecked` | buka (`O`) |
| `cpevent` `TemporaryChecked` | tahan (`H`) |
| `biostar_event` `BypassDetected` | buat `bypass`, lalu tahan (`H`) |
| `cpevent` `BypassChecked` | tidak mengirim perintah baru |
| `GET /ipms/close?checkpoint=` | tutup (`C`) |

`BypassChecked` ditulis saat supervisor menyelesaikan baris `bypass`. Palang untuk bypass sudah ditahan saat kartu dikenali.

## Laporan

Laporan hanya bermakna di pusat. Keduanya membaca `central_cpevent` dan menggeser waktu ke UTC+7.

- `/ipms/reports/summary` menghitung kejadian per tanggal dan jenis (`in`/`out` × nama event).
- `/ipms/reports/detail` mengembalikan baris kejadian beserta plat nomor.
