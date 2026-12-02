# API dan konfigurasi

Semua rute kustom ada di endpoint Directus ber-id `ipms`. Awalan URL-nya `/ipms`. Rute Directus standar (`/auth`, `/items`, `/assets`, websocket) tetap dipakai aplikasi.

## Endpoint pusat

Aktif di semua instance. Dipakai laporan dan penerimaan kejadian.

### `GET /ipms/check?redirect=`

Jika `redirect` ada, membalas redirect ke URL itu. Jika tidak, membalas `{}`. Aplikasi web memakai ini untuk melewati peringatan sertifikat: gagal fetch berarti peramban diarahkan lewat endpoint yang sama.

### `GET /ipms/reports/summary?start_date=&end_date=`

Ringkasan `central_cpevent` per tanggal (UTC+7). Tiap item:

`date_at`, `in_NormalChecked`, `in_ExpiredChecked`, `in_TemporaryChecked`, `in_BypassChecked`, dan pasangan `out_*` yang sama. Nilai yang tidak muncul di data adalah `0`.

### `GET /ipms/reports/detail`

Query: `start_date`, `end_date`, serta opsional `type`, `name`, `organization`, `vehicle`.

Membalas `{ items }` dari `central_cpevent` digabung `vehicle.license_plate`. Jumlah kendaraan yang `null` diubah menjadi `0`. `at` dikembalikan sebagai tanggal.

### `GET /ipms/central/cpevent?local=`

`400` jika `local` kosong. Membalas `{ lastId }` yaitu `index` terbesar di `central_cpevent` untuk lokasi itu, atau `0`.

### `POST /ipms/central/cpevent?local=`

Body adalah array baris `cpevent`. Tiap baris disimpan ke `central_cpevent` dengan `local` dari query dan `index` dari `id` asal. Field `id` asal dihapus. Event Directus tidak dipancarkan.

## Endpoint lokal

Hanya didaftarkan bila `APP_CENTRAL_URL` terisi.

### `GET /ipms/close?checkpoint=`

Membaca checkpoint dan mengirim perintah tutup ke `rb_ip`. `404` jika id kosong atau tidak ada. `500` jika TCP gagal, dengan `{ message }`.

### `GET /ipms/sync/adminevent`

Menarik `adminevent` baru dari pusat dan menerapkannya. Membalas `{ lastId }`. `400` jika gagal atau sinkronisasi lain masih berjalan.

### `GET /ipms/sync/cpevent`

Mendorong `cpevent` yang belum ada di pusat. Membalas `{ ok: true }` atau `400` dengan `{ message }`.

Keduanya juga dipanggil penjadwal setiap menit ke `http://localhost:8055`, plus sekali saat Directus selesai memuat hook.

## Variabel lingkungan

Dibaca extension lewat `ctx.env`. Compose memasangnya ke kontainer Directus. `showAppEnvs` menulis setiap kunci `APP_*` ke log saat proses mulai.

| Variabel | Wajib | Arti |
| --- | --- | --- |
| `APP_CENTRAL_URL` | untuk lokal | Asal Directus pusat, tanpa garis miring akhir. Kosong berarti instance ini pusat. |
| `APP_CENTRAL_TOKEN` | untuk lokal | Bearer token statis Directus pusat. |
| `APP_LOCAL` | untuk lokal | Id koleksi `local`, dikirim saat unggah `cpevent`. |
| `APP_BIOSTAR_HOST` | untuk lokal | Host BioStar 2. Dari kontainer, mesin host bisa `host.docker.internal`. |
| `APP_BIOSTAR_LOGINID` | tidak | Pengguna BioStar. Bawaan kode `admin`. |
| `APP_BIOSTAR_PASSWORD` | untuk lokal | Kata sandi BioStar. |
| `APP_BIOSTAR_USER_GROUP` | tidak | Id grup user BioStar. Bawaan `1054`. |

Variabel Directus lain yang compose setel dan berpengaruh:

| Variabel | Arti |
| --- | --- |
| `WEBSOCKETS_ENABLED` | Harus benar agar operator menerima `FaceDetected`. |
| `CORS_*` | Membuka asal aplikasi web. |
| `EXTENSIONS_AUTO_RELOAD` | Muat ulang extension tanpa membuat ulang kontainer. |
| `EMAIL_*` | SMTP ke Mailpit, port `1025`. |

Extension menetapkan `NODE_TLS_REJECT_UNAUTHORIZED=0` saat dimuat, jadi HTTPS ke pusat atau BioStar tidak memeriksa sertifikat.

## Konfigurasi aplikasi web

Lihat [Instalasi](instalasi.md) untuk `config.json`. Token statis di `apps/app/src/stores/config.ts` harus sama dengan token yang berhak membaca item lewat API Directus (pengguna, kendaraan, checkpoint) sebelum operator login.

## BioStar

Klien memakai API BioStar 2 pada host di atas. Operasi yang dipakai:

- Login sesi.
- `GET` user, `POST /users`, `PUT /users/:id`.
- Hapus user saat pengemudi dihapus.
- Cek spesifikasi wajah dari foto base64, lalu daftarkan template.

Foto diunduh extension dari `http://localhost:8055/assets/<id>` di server lokal, setelah berkas disalin dari pusat.

Kegagalan membuat user BioStar dicatat ke log dan tidak menggagalkan penyimpanan pengemudi lokal.
