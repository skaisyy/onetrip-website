# OneTrip — Travel App Prototype (PWA + Demo Login)

Prototype aplikasi perjalanan wisata OneTrip dengan login/register demo, pemesanan simulasi, penyimpanan lokal, pengelolaan foto destinasi, dan dukungan PWA.

## Menjalankan project
1. Ekstrak folder ZIP.
2. Jalankan melalui server lokal seperti XAMPP (`htdocs`) atau deploy ke hosting HTTPS seperti Vercel.
3. Buka alamat project melalui browser.
4. Buat akun baru, atau gunakan akun admin demo di bawah.

> Catatan: gunakan `localhost` atau HTTPS. Service worker, IndexedDB, dan Web Crypto tidak tersedia penuh jika `index.html` dibuka langsung melalui `file://`.

## Akun admin demo
- Email: `admin@onetrip.demo`
- Password: `admin123`

Admin demo dapat membuka menu Profil → Kelola Foto Wisata untuk mengganti foto Jogja, Bali, dan Bandung.

## Penyimpanan data
- `localStorage`: akun demo (password disimpan sebagai hash SHA-256), keranjang, dan pesanan.
- `sessionStorage`: sesi login pada tab/browser.
- `IndexedDB`: file foto destinasi yang diunggah admin.
- `manifest.json`: metadata instalasi PWA.
- `sw.js`: service worker untuk cache app shell.

Data disimpan pada browser/perangkat yang digunakan. Data tidak tersinkron otomatis ke perangkat lain dan dapat hilang jika data situs/browser dihapus.

## PWA
File PWA:
- `manifest.json`
- `sw.js`
- `icons/icon-192.png`
- `icons/icon-512.png`

Setelah deploy ke HTTPS, buka website dan gunakan opsi Install App / Add to Home Screen pada browser yang mendukung. Jika sebelumnya sudah terpasang, lakukan update/reinstall setelah versi baru di-deploy agar perubahan terbaru terbaca.

## Batasan prototype
Login dan penyimpanan ini hanya untuk demonstrasi tugas. Karena berjalan di sisi browser, bukan autentikasi server yang aman untuk penggunaan publik. Admin demo juga bukan sistem otorisasi yang aman. Pembayaran hanya simulasi; belum terhubung payment gateway. Foto yang diganti tersimpan secara lokal pada browser admin dan tidak otomatis terlihat pada perangkat pengguna lain.

## Kode promo demo
`TRAVEL25`
