# Data

Koleksi berikut dibaca dan ditulis aplikasi serta extension. Tipe kolom mengikuti pemakaian di kode, bukan snapshot Directus, karena snapshot tidak ada di repositori.

## Master

Disinkronkan dari pusat ke lokal lewat `adminevent`.

### `local`

Lokasi lapangan. `id` diisi manual dan harus sama dengan `APP_LOCAL` di server lokasi itu.

| Field | Keterangan |
| --- | --- |
| `id` | Kode lokasi, misalnya `AT` atau `PK`. |
| `name` | Nama tampilan. |

### `checkpoint`

| Field | Keterangan |
| --- | --- |
| `id` | Diisi manual. Dipakai query `/op?checkpoint=`. |
| `name` | Nama gerbang. |
| `local` | Relasi ke `local`. |
| `type` | `in` atau `out`. Disalin ke `cpevent.type`. |
| `rb_ip` | IP controller road blocker. |
| `ac_device_id` | Id perangkat BioStar di checkpoint ini. |

### `organization`

`name`, `contact_person`, `phone`, `email`, `address`, `notes`. Kendaraan dan pengemudi wajib punya organisasi.

### `vehicle`

| Field | Keterangan |
| --- | --- |
| `organization` | Relasi ke `organization`. |
| `photo` | Berkas gambar. |
| `license_plate` | Plat nomor. |
| `sticker` | UID stiker NFC. Pencarian operator memakai kesamaan persis. |
| `type` | Nilai dari koleksi `vehicle_type`. Kode yang dihitung di event: `bus`, `truck`, `car`, `motorcycle`, `other`. |
| `color` | Opsional. |
| `valid_from`, `valid_to` | Tanggal. Lewat `valid_to` berarti kedaluwarsa. |
| `notes` | Opsional. |

### `vehicle_type`

Lookup untuk field `vehicle.type`.

### `driver`

| Field | Keterangan |
| --- | --- |
| `organization` | Harus sama dengan organisasi kendaraan agar lolos pemeriksaan. |
| `name`, `identity_no`, `address` | Data pengemudi. |
| `photo` | Diunggah ke BioStar sebagai template wajah saat sinkronisasi. |
| `valid_from`, `valid_to` | Masa berlaku di IPMS. |
| `notes` | Opsional. |
| `biostar_user` | Diisi lokal: `id` numerik pengemudi ditambah 1000. Field di formulir admin dinonaktifkan. |

Saat user BioStar dibuat atau diperbarui, `expiry_datetime` yang dikirim adalah 31 Desember tahun berjalan ditambah 10 tahun, pukul 23:59:59. `start_datetime` memakai `valid_from`. Grup user memakai `APP_BIOSTAR_USER_GROUP` (bawaan `1054`).

### `temp`

Izin masuk sementara, bukan relasi organisasi.

| Field | Keterangan |
| --- | --- |
| `name`, `organization`, `notes` | `organization` di sini teks, bukan relasi. |
| `document` | Gambar wajib. |
| `bus`, `truck`, `car`, `motorcycle`, `other` | Jumlah kendaraan, numerik. |

### Pengguna Directus

Bukan koleksi kustom. Formulir admin mengisi:

| Input | Kolom Directus |
| --- | --- |
| username | `email` = `{username}@ipms.app` |
| role | `role` |
| first name, last name | `first_name`, `last_name` |
| card id | `description` (UID NFC) |
| password | `password` (PIN operator) |

Perubahan pengguna juga masuk `adminevent` (`UserCreated`, `UserUpdated`, `UserDeleted`). Pembaruan hanya menyalin email, nama, peran, kata sandi, dan `description` bila field itu ada di payload.

## Operasional

### `adminevent`

Log perubahan master di pusat.

| Field | Keterangan |
| --- | --- |
| `name` | `UserCreated`, `UserUpdated`, `UserDeleted`, `ItemCreated`, `ItemUpdated`, `ItemDeleted`. |
| `collection` | `user` atau salah satu koleksi master. |
| `key` | Id baris. |
| `payload` | Isi perubahan. |
| `at` | Waktu event. |

### `local_adminevent`

Salinan event yang sudah diterapkan di lokal. Id terakhir menjadi penanda sinkronisasi.

### `cpevent`

Kejadian di satu lokasi.

| Field | Keterangan |
| --- | --- |
| `name` | `NormalChecked`, `ExpiredChecked`, `TemporaryChecked`, `BypassChecked`. |
| `checkpoint` | Id checkpoint. |
| `type` | `in` atau `out`, disalin dari checkpoint. |
| `organization`, `vehicle`, `driver` | Terisi pada pemeriksaan biasa dan kedaluwarsa. |
| `bus`, `truck`, `car`, `motorcycle`, `other` | `1` atau `0` sesuai tipe kendaraan, atau jumlah pada izin sementara dan bypass. |
| `by` | Pengguna operator. |
| `approved_by` | Pengawas, bila lewat persetujuan atau bypass. |
| `at` | Waktu kejadian. |
| `payload` | Bukti, dokumen, id izin sementara, atau judul dan keterangan bypass. |

### `central_cpevent`

Salinan `cpevent` di pusat. Tambahan: `local` (kode lokasi) dan `index` (id `cpevent` di lokal). Id baris pusat terpisah.

### `biostar_event`

| Field | Keterangan |
| --- | --- |
| `type` | `FaceDetected` atau `BypassDetected`. |
| `checkpoint` | Checkpoint pemilik perangkat. |
| `biostar_user` | Id user BioStar. |
| `at` | Waktu diterima IPMS. |

### `bypasser`

Kunci baris adalah id user BioStar. Kartu hanya memicu bypass jika id itu ada di koleksi ini.

### `bypass`

Dibuat otomatis saat `BypassDetected`: `checkpoint`, `biostar_user`, `occurred_at`. Supervisor mengisi `title`, `description`, jumlah kendaraan, `reported_by`, dan `reported_at`.

### `approval`

| Field | Keterangan |
| --- | --- |
| `type` | `Expired` atau `Temp`. |
| `checkpoint` | Checkpoint pemohon. |
| `payload` | Cuplikan kendaraan, pengemudi, bukti, atau izin sementara. |
| `status` | Diisi supervisor: `approved` atau `rejected`. Kosong berarti masih menunggu. |
| `created_by`, `created_at` | Operator dan waktu ajuan. |
| `by`, `at` | Supervisor dan waktu keputusan, dipakai saat event ditulis. |

## Status pemeriksaan di klien

Dihitung di `apps/app/src/features/op/CheckSession.ts`, tidak disimpan sebagai kolom.

| Status | Arti |
| --- | --- |
| `unknown` | Kendaraan atau pengemudi belum dipindai. |
| `ok` | Masa berlaku masih jalan. Pengemudi juga harus satu organisasi dengan kendaraan. |
| `expired` | Lewat `valid_to`. Perlu persetujuan. |
| `invalid` | Organisasi pengemudi berbeda. Ditolak. |

`clearanceStatus` menjadi `cleared` hanya jika keduanya `ok`, `need approval` jika salah satu `expired` dan tidak ada yang `invalid`, selain itu `checking` atau `rejected`.
