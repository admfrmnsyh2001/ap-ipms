# Perangkat

## Android

Proyek Gradle di `apps/android`. Satu activity utama menampilkan WebView, satu activity konfigurasi menyimpan URL.

### Perilaku

- Bilah sistem disembunyikan. Tombol kembali memakai histori WebView.
- JavaScript aktif. Antarmuka `WebHeadInterface` menyediakan `configure()`, yang membuka activity URL.
- Delapan ketukan berurutan juga membuka konfigurasi (`CONFIG_CLICK_COUNT`).
- URL tersimpan di `SharedPreferences` `AppPrefs`, kunci `START_URL`. Kosong dianggap halaman tidak valid.
- Kesalahan sertifikat WebView diterima, supaya HTTPS lokal dengan sertifikat yang tidak tepercaya tetap terbuka.
- Pemilihan berkas (`<input type="file">`) membuka kamera. Foto disimpan lewat MediaStore.
- NFC foreground dispatch membaca tag. UID dikirim sebagai heksadesimal ke `window.nfcTagCallback('...')`. Jika halaman belum memasang callback, pemanggilan tidak melakukan apa-apa.

Halaman yang memasang callback:

- `/op/login` dan `/op/login/pin`: kartu petugas.
- `/op/check`: stiker kendaraan, lewat kelas `CardReader`.

`CardReader` memasang callback saat elemen terhubung dan melepasnya saat elemen lepas.

### Memasang di gerbang

1. Build dan pasang APK.
2. Ketuk delapan kali, isi URL `/op?checkpoint=<id>`.
3. Pastikan NFC menyala dan tablet satu jaringan dengan Directus lokal serta jamnya wajar, karena masa berlaku dihitung di peramban.

## Controller WT32-ETH01

`apps/controller`, lingkungan PlatformIO `esp32doit-devkit-v1` dengan `board = wt32-eth01`.

### Jaringan

`src/eth.cpp` memakai Ethernet PHY board ini. Jam RMII memakai `ETH_CLOCK_GPIO17_OUT`. IP dan subnet statis di-hardcode. Tidak ada DHCP.

`setup()` di `src/main.cpp` menyalakan palang (pin mati), menyambung Ethernet, lalu membuka server TCP. Panggilan Wi-Fi dikomentari.

### Protokol

Server di port `12345` menerima satu klien. Payload dibaca sampai newline.

| Diawali | Fungsi | Pin |
| --- | --- | --- |
| `\|\|\|O` | `rbOpen`: GPIO 14 nyala 1 detik | `RB_OPEN` = 14 |
| `\|\|\|H` | `rbHold`: GPIO 14 tetap nyala | 14 |
| `\|\|\|C` | `rbClose`: jeda 0,5 detik, GPIO 15 nyala 1 detik | `RB_CLOSE` = 15 |

Level aktif adalah `LOW` (`PIN_ON = 0`). Selain ketiga awalan itu, klien diputus tanpa aksi. Server tidak membalas `OK`.

Extension (`extensions/directus-hook-app/src/stores/rb.ts`) menulis `|||O`, `|||H`, atau `|||C` lalu menganggap sukses saat soket tertutup. Galat koneksi ditolak dan, untuk tutup manual, dikembalikan sebagai HTTP 500.

### Menyelaraskan dengan checkpoint

`checkpoint.rb_ip` harus persis IP yang dicetak serial setelah `eth connected`. Ganti IP di sumber, unggah firmware, lalu perbarui checkpoint di pusat supaya tersalin ke lokal.

Uji serial di baud `115200`. Baris `rb open`, `rb hold`, atau `rb close` mengonfirmasi bahwa paket sampai.

### Catatan lapangan

- Kabel Ethernet dan catu harus stabil. TODO di `docs/TODO.md` menyebut kemungkinan interferensi Wi-Fi yang berujung timeout; firmware yang aktif tidak memakai Wi-Fi.
- Perintah tahan (`H`) tidak mematikan pin sampai perintah tutup atau buka berikutnya mematikannya. Tutup selalu mematikan pin buka lebih dulu.
- Jangan mengirim perintah dari lebih dari satu layanan ke IP yang sama. Hanya ada satu server dan satu klien pada satu waktu.
