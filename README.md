# FebrioArfan_BS1SE-49-REG-04_UrutkanKotaBerdasarkanNegara
Fitur Urutkan Kota Berdasarkan Nama Negara pada Aplikasi Logistik
Febrio(1302220036)
Arfan Nabiel Ashadiq(1302223106)

Deskripsi Studi Kasus :
Pada aplikasi logistik dan pengiriman barang internasional, pengelola sering perlu mengelompokkan daftar kota tujuan berdasarkan negara (country) agar proses perencanaan rute, pengelompokan gudang transit, dan estimasi distribusi menjadi lebih terstruktur. Dataset yang digunakan adalah World Cities Database (worldcities.csv), dengan kolom utama country (pengurutan alfabetis) serta kolom pendukung city, lat, dan lng.
Permasalahan utama yang dianalisis adalah bagaimana kinerja dua algoritma pengurutan dengan pendekatan berbeda ketika diuji pada ukuran data yang bervariasi ($n = 100, 200, 400, 600, 800, 1000$) dan tiga skenario susunan data awal (best case, average case, dan worst case).

Deskripsi Algoritma :
Aplikasi ini mengimplementasikan algoritma pengurutan secara manual (tanpa fungsi sort() bawaan JavaScript) menggunakan Strategy Pattern melalui kelas dasar SortStrategy agar algoritma dapat ditukar tanpa mengubah kode pemanggil di (app.js).
1. Selection Sort (Iteratif)
   - Cara kerja: Membagi array menjadi bagian terurut dan belum terurut. Pada setiap iterasi, algoritma mencari elemen dengan nama negara terkecil pada bagian belum terurut lalu menukarnya ke posisi paling depan dari bagian tersebut.
   - Alasan relevansi: Berfungsi sebagai baseline sederhana yang mudah dianalisis. Jumlah perbandingannya bersifat deterministik (tidak bergantung pada susunan awal data), sehingga cocok untuk membandingkan stabilitas perilaku dengan algoritma divide and conquer.
2. Quick Sort (Rekursif — Pivot Elemen Terakhir)
   - Cara kerja: Menerapkan pendekatan divide and conquer dengan memilih elemen terakhir sebagai pivot (data[high].country), mempartisi data menjadi elemen yang $\le$ pivot di kiri dan $>$ pivot di kanan, lalu mengurutkan kedua sub-array secara rekursif.
   - Alasan relevansi: Mewakili algoritma standar yang efisien untuk data besar pada kasus rata-rata ($\mathcal{O}(n \log n)$), sekaligus memperlihatkan risiko penurunan performa ke $\mathcal{O}(n^2)$ saat pemilihan pivot buruk (misalnya pada data yang sudah terurut).
(Catatan: Aplikasi juga menyertakan Quick Sort 3-Way dengan pivot acak sebagai variasi perbaikan untuk menangani banyak nama negara duplikat dan meminimalkan risiko worst case.)

Cara Menjalankan Aplikasi :
Opsi A — Langsung buka file (tanpa server):
 - Klik dua kali index.html untuk membukanya di browser.
 - Klik tombol Choose File / Pilih File pada bagian Dataset, lalu pilih (worldcities.csv).
Opsi B — Menggunakan server lokal (agar CSV dimuat otomatis):
 - Buka terminal di dalam folder proyek.
 - Jalankan salah satu perintah berikut:
     # Menggunakan Python 3
     python -m http.server 8000
   atau gunakan ekstensi Live Server di VS Code.
 - Buka browser dan akses http://localhost:8000. File worldcities.csv akan dimuat otomatis.
Penggunaan Fitur :
 - Urutkan satu kali: Atur jumlah data ($n$), pilih algoritma dan skenario data awal, lalu klik Urutkan. Aplikasi akan menampilkan waktu eksekusi (ms), jumlah perbandingan, validasi keterurutan, serta tabel perbandingan sebelum dan sesudah pengurutan.
 - Pengujian komparatif: Klik Jalankan pengujian untuk menguji seluruh kombinasi $n = 100, 200, 400, 600, 800, 1000$ pada tiga skenario (median dari 15 kali ukur). Hasil dapat diunduh sebagai CSV melalui tombol Unduh hasil (CSV).
