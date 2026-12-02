# Operasi

## Peran

Nama peran Directus harus persis seperti di bawah. Menu membaca `role.name`.

| Peran | Menu | Tugas |
| --- | --- | --- |
| Administrator | Pengguna, lokal, checkpoint, organisasi, kendaraan, pengemudi, izin sementara, laporan | Mengelola master di pusat. |
| Supervisor | Persetujuan, bypass tertunda | Menyetujui pemeriksaan kedaluwarsa atau sementara, dan mengisi laporan bypass. |
| Operator | Tidak punya menu admin. Memakai `/op`. | Memeriksa kendaraan di gerbang. |

Login administrator dan supervisor memakai `/login` (nama pengguna dan kata sandi). Ganti kata sandi ada di `/chgpwd`.

Login operator memakai kartu:

1. Tablet Android membaca UID NFC dan memanggil `window.nfcTagCallback`.
2. Aplikasi mencari pengguna Directus yang `description`-nya sama dengan UID itu. Field kartu di formulir pengguna disimpan ke `description`.
3. Operator memasukkan PIN. PIN adalah kata sandi Directus. Nama pengguna login adalah bagian sebelum `@` pada email (`{username}@ipms.app`).
4. Berhasil masuk diarahkan ke `/op`.

Checkpoint aktif berasal dari query `?checkpoint=<id>` pada `/op`, lalu disimpan di `localStorage`. Tanpa id itu layar operator tidak bisa memuat data checkpoint.

## Pemeriksaan biasa

1. Operator memilih **Check**.
2. Stiker NFC kendaraan dipindai. Aplikasi mencari `vehicle.sticker`.
3. Jika masa `valid_to` belum lewat, status kendaraan `ok`. Operator mengambil dua foto bukti, lalu lanjut ke pengemudi.
4. Pengemudi melakukan pengenalan wajah di perangkat BioStar checkpoint itu. Event `FaceDetected` masuk lewat websocket. Pengemudi dicocokkan lewat `driver.biostar_user`.
5. Pengemudi `ok` bila organisasinya sama dengan organisasi kendaraan dan masa berlakunya belum lewat.
6. Keduanya `ok`: aplikasi menulis `cpevent` bernama `NormalChecked`. Hook mengirim perintah buka ke `checkpoint.rb_ip`.

Jika organisasi pengemudi berbeda, status pengemudi `invalid` dan sistem menolak (`rejected by system`). Tidak ada event dan palang tidak dibuka.

## Kedaluwarsa

Kendaraan atau pengemudi berstatus `expired` bila tanggal hari ini melewati `valid_to` (dihitung sampai pukul 23:59:59).

Operator wajib melampirkan dokumen tambahan plus dua bukti (untuk kendaraan). Aplikasi membuat `approval` bertipe `Expired` dan membuka `/op/wait-approval`, yang mengecek status tiap detik.

Supervisor membuka **Approval**, meninjau muatan, lalu mengisi status `approved` atau `rejected`.

Jika `approved`, hook menulis `cpevent` `ExpiredChecked` dan membuka palang. Operator melihat layar disetujui. `rejected` hanya mengubah status; palang tidak bergerak.

## Izin sementara

Master izin sementara dibuat administrator di koleksi `temp`: nama, organisasi (teks), dokumen, dan jumlah bus, truk, mobil, motor, serta lain-lain.

Di gerbang operator memilih **Temporary**, memilih izin, mengisi bukti, lalu membuat `approval` bertipe `Temp`. Setelah supervisor menyetujui, hook menulis `TemporaryChecked` dan **menahan** palang terbuka (`H`), bukan pulsa buka.

## Bypass

Kartu yang UID BioStar-nya ada di koleksi `bypasser`, dibaca di perangkat yang `ac_device_id`-nya cocok dengan checkpoint, menghasilkan `BypassDetected`. Sistem membuat baris `bypass` dan menahan palang.

Supervisor mengisi judul, keterangan, dan jumlah kendaraan di **Pending Bypass**. Penyimpanan itu menulis `cpevent` `BypassChecked`. Perintah palang tidak dikirim lagi.

## Tutup palang

Tombol **Close Gate** di beranda operator memanggil `GET /ipms/close?checkpoint=<id>`, yang mengirim perintah tutup ke controller checkpoint itu.

## Laporan (pusat)

- **Summary**: jumlah kejadian masuk dan keluar per hari, dipecah `NormalChecked`, `ExpiredChecked`, `TemporaryChecked`, dan `BypassChecked`.
- **Detail**: baris `central_cpevent` pada rentang tanggal, bisa disaring tipe, nama event, organisasi, dan kendaraan. Plat nomor digabung dari koleksi `vehicle`.

Laporan memakai tanggal UTC+7. Kejadian baru muncul di pusat setelah sinkronisasi lokal berhasil (paling lambat sekitar satu menit, atau segera lewat `GET /ipms/sync/cpevent`).

## Urutan penyiapan lokasi

1. Di pusat, buat lokal (`id` singkat, misalnya `AT`) dan checkpoint (`in` atau `out`, `rb_ip`, `ac_device_id`).
2. Isi organisasi, kendaraan (termasuk stiker), dan pengemudi (foto wajah).
3. Pastikan `APP_LOCAL` di lokasi sama dengan id lokal, lalu biarkan sinkronisasi berjalan.
4. Pastikan pengemudi punya `biostar_user` dan wajahnya tampil di BioStar.
5. Buat pengguna operator dengan kartu NFC dan peran yang boleh mengakses `/op`.
6. Di tablet, set URL `/op?checkpoint=<id checkpoint>`.
7. Uji stiker, wajah, buka palang, dan tutup palang sebelum operasi.
