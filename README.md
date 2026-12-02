# Angkasa Pura IPMS

IPMS (Integrated Personnel / Passage Management System) adalah sistem pemeriksaan kendaraan dan pengemudi di checkpoint bandara. Operator memindai stiker kendaraan dan wajah pengemudi, supervisor menyetujui kasus yang kedaluwarsa atau sementara, lalu server lokal membuka atau menahan road blocker. Data master dikelola di pusat dan disalin ke tiap lokasi.

Dokumentasi lengkap:

| Dokumen | Isi |
| --- | --- |
| [Arsitektur](docs/arsitektur.md) | Komponen, peran pusat dan lokal, alur data |
| [Instalasi](docs/instalasi.md) | Menjalankan Directus, aplikasi web, Android, dan controller |
| [Operasi](docs/operasi.md) | Peran pengguna dan alur pemeriksaan di lapangan |
| [Data](docs/data.md) | Koleksi Directus dan arti tiap event |
| [API](docs/api.md) | Endpoint `/ipms` dan variabel lingkungan |
| [Perangkat](docs/perangkat.md) | Aplikasi Android, NFC, dan controller ESP32 |

## Ringkasan sistem

Satu instalasi Directus bisa berperan sebagai **pusat** atau **lokal**.

- **Pusat** menyimpan master data (pengguna, lokasi, checkpoint, organisasi, kendaraan, pengemudi, izin sementara) dan menerima laporan kejadian checkpoint.
- **Lokal** menarik perubahan master dari pusat, mendorong kejadian checkpoint ke pusat, berbicara dengan BioStar 2, dan mengirim perintah ke controller road blocker.

Peran itu ditentukan oleh `APP_CENTRAL_URL`. Jika variabel itu kosong, instance hanya melayani fungsi pusat. Jika diisi, instance juga menjalankan hook BioStar dan sinkronisasi tiap menit.

```text
Operator (Android / browser)
        │  stiker NFC, foto bukti, wajah
        ▼
Aplikasi web (Lit)  ──websocket──►  Directus lokal
        │                              │
        │                              ├── BioStar 2 (wajah / kartu bypass)
        │                              ├── TCP :12345  controller WT32-ETH01
        │                              └── sinkron tiap menit
        ▼                                      │
Supervisor / Administrator                     ▼
(aplikasi web)                          Directus pusat
```

## Isi repositori

Monorepo `pnpm`.

| Path | Fungsi |
| --- | --- |
| `apps/app` | Antarmuka administrator, supervisor, dan operator. Lit, Bootstrap, Vite. |
| `apps/directus` | Compose Directus 11.4, Traefik, nginx, dan Mailpit. |
| `apps/android` | WebView kiosk (`com.lumbatech.androidhead`) untuk NFC dan kamera. |
| `apps/controller` | Firmware PlatformIO untuk WT32-ETH01. Membuka, menahan, atau menutup palang. |
| `extensions/directus-hook-app` | Bundle Directus: hook kejadian dan endpoint `/ipms`. |
| `packages/schema` | Pustaka pembanding skema (`@roh/schema`), dipakai aplikasi web. |
| `docs/` | Dokumentasi sistem. `docs/reset.sql` mengosongkan data operasional. |

Skema koleksi Directus **tidak** ada di repositori. Database (`apps/directus/database`) dan unggahan diabaikan git. Instalasi baru membutuhkan basis data yang sudah punya koleksi di [Data](docs/data.md).

## Perintah singkat

Dari akar repositori, setelah `pnpm install`:

```sh
pnpm --filter app dev          # Vite HTTPS di port 9443
pnpm --filter app build        # hasil di apps/app/dist
pnpm --filter app test
pnpm --filter directus dev     # compose pengembangan, log Directus
pnpm --filter directus prod    # compose produksi (termasuk nginx)
pnpm --filter @simplo/directus-hook-app dev
pnpm lint
```

Detail lingkungan, port, dan build perangkat ada di [Instalasi](docs/instalasi.md).

## Yang perlu diubah sebelum dipakai di lapangan

Nilai di `docker-compose.yaml`, `apps/app/src/stores/config.ts`, dan firmware controller adalah bawaan pengembangan.

- Ganti `KEY`, `SECRET`, kata sandi admin Directus, dan token statis. Token yang sama harus ada di `APP_CENTRAL_TOKEN` dan `directusStaticToken`.
- Set `APP_LOCAL`, `APP_CENTRAL_URL`, host BioStar, dan grup pengguna BioStar sesuai lokasi.
- Set IP statis controller di `apps/controller/src/eth.cpp`, lalu samakan dengan `checkpoint.rb_ip`.
- Jangan mengandalkan verifikasi TLS. Extension mematikan `NODE_TLS_REJECT_UNAUTHORIZED`.

## Batasan yang masih ada

- Masa berlaku pengguna BioStar yang dikirim ke perangkat adalah akhir tahun berjalan ditambah 10 tahun, bukan `driver.valid_to`.
- Jika sinkronisasi BioStar gagal di tengah jalan, data lokal bisa tertinggal dari pusat. Lihat `docs/TODO.md`.
- Perintah Wi-Fi di firmware tidak aktif. Controller yang terpasang memakai Ethernet.
