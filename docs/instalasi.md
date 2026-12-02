# Instalasi

Prasyarat: Node.js yang mendukung package `type: module` di repo ini, `pnpm`, Docker, dan (untuk perangkat) Android Studio serta PlatformIO.

Dari akar repositori:

```sh
pnpm install
```

## Directus pengembangan

```sh
pnpm --filter directus dev
```

Itu menjalankan `apps/directus/docker-compose.dev.yaml` lalu mengikuti log Directus.

| Layanan | Port host | Fungsi |
| --- | --- | --- |
| Directus | `8055` | API dan studio. Juga lewat Traefik di `8443`. |
| Traefik | `8443`, `8080` | `8443` untuk Directus. `8080` dashboard. |
| Mailpit | `8025`, `1025` | Antarmuka surat dan SMTP. |

Masuk studio di `http://localhost:8055`. Akun awal di compose adalah `admin@ipms.app`. Kata sandinya ada di file compose; ganti sebelum instalasi sungguhan.

`KEY`, `SECRET`, token, host BioStar, dan `APP_LOCAL` juga ada di compose. Nilai itu adalah bawaan pengembangan.

Mode ini memakai `APP_CENTRAL_URL=http://localhost:8055`, jadi proses yang sama berlaku sebagai pusat bagi dirinya sendiri dan ikut menjalankan sinkronisasi serta BioStar. Untuk pusat yang bersih, kosongkan `APP_CENTRAL_URL`.

Data SQLite ada di `apps/directus/database` (tidak di-commit). Unggahan ada di `apps/directus/uploads`. Koleksi harus sudah ada; repositori tidak memuat snapshot skema. Daftar koleksi ada di [Data](data.md).

Membangun ulang extension saat Directus menyala:

```sh
pnpm --filter @simplo/directus-hook-app dev
```

`EXTENSIONS_AUTO_RELOAD` aktif, dan folder `extensions` di-mount ke kontainer.

## Aplikasi web

Pengembangan:

```sh
pnpm --filter app dev
```

Vite memakai HTTPS di `0.0.0.0:9443`. Sertifikatnya sertifikat dasar plugin Vite.

Produksi:

```sh
pnpm --filter app build
```

Hasilnya `apps/app/dist`. Compose produksi men-mount folder itu ke nginx dan memublikasikannya di Traefik port `9443`.

```sh
pnpm --filter directus prod
```

`apps/directus/docker-compose.yaml` menambah layanan `app` (nginx 1.27) di samping Directus, Traefik (`8443` dan `9443`), dan Mailpit.

### `apps/app/public/config.json`

Berkas ini di-fetch saat aplikasi mulai dan menimpa objek konfigurasi.

| Kunci | Dipakai untuk |
| --- | --- |
| `centralUrl` | API pusat yang dipakai beberapa tautan. |
| `centralFeUrl` | Asal aplikasi web pusat. Tombol ganti PIN operator membuka `{centralFeUrl}/chgpwd`. |
| `directusUrl` | API Directus lokal. Jika tidak diisi, bawaan kode adalah `https://<hostname>:8443`. |
| `directusStaticToken` | Token statis untuk klien yang tidak login sebagai operator. Harus sama dengan `APP_CENTRAL_TOKEN`. |

Bawaan di kode (`apps/app/src/stores/config.ts`):

- `authDomain`: `ipms.app`. Email pengguna adalah `{username}@ipms.app`.
- URL Directus dan pusat mengikuti hostname halaman.

Contoh lokasi checkpoint, sesuaikan IP:

```json
{
  "directusUrl": "https://192.168.8.10:8443",
  "centralUrl": "https://192.168.18.15:8443",
  "centralFeUrl": "https://192.168.18.15:9443"
}
```

## Android

Buka `apps/android` di Android Studio.

- `applicationId`: `com.lumbatech.androidhead`
- `minSdk` 29, `compileSdk` / `targetSdk` 34
- Izin kamera dan penyimpanan diminta saat layar utama terbuka

Setelah terpasang, ketuk layar delapan kali untuk membuka URL awal. Isi URL aplikasi operator, misalnya `https://192.168.8.10:9443/op?checkpoint=CP-IN-1`. Query `checkpoint` disimpan di `localStorage` peramban dan dipakai untuk sesi berikutnya.

Perangkat harus punya NFC. UID tag dikirim ke halaman sebagai string heksadesimal.

## Controller

Firmware PlatformIO, board `wt32-eth01`, framework Arduino, monitor `115200`.

```sh
cd apps/controller
pio run -t upload
pio device monitor
```

Sebelum unggah, set IP di `src/eth.cpp` (`ethLocalIP` dan `ethSubnet`). IP itu yang diisi ke `checkpoint.rb_ip`. Pin dan port ada di `src/constants.h`.

Jalur Wi-Fi di `src/main.cpp` dikomentari. `src/wifi.cpp` berisi SSID dan IP terpisah; jangan mengaktifkannya tanpa mengganti kredensial untuk lokasi tersebut.

Uji dari mesin di jaringan yang sama:

```sh
printf '|||O\n' | nc <ip-controller> 12345
printf '|||C\n' | nc <ip-controller> 12345
```

## Mengosongkan data operasional

`docs/reset.sql` menghapus isi `adminevent`, `approval`, `biostar_event`, `bypass`, `central_cpevent`, `cpevent`, `driver`, `local_adminevent`, `organization`, `temp`, dan `vehicle`, lalu mereset sequence SQLite. Jalankan hanya pada basis data yang memang akan dikosongkan. Checkpoint, lokal, dan pengguna Directus tidak ikut terhapus.
