# Aprian — Selected Works
Source code website portofolio (HTML, CSS, JavaScript, Supabase).

## Menjalankan di Mac
1. Ekstrak ZIP dan buka folder `aprian-portfolio` di VS Code.
2. Buka Terminal di folder yang sama dengan index.html.
3. Jalankan jika Python 3 tersedia:
   ```bash
   python3 -m http.server 8000
   ```
4. Buka http://localhost:8000 pada browser.
   Jangan hanya klik langsung index.html, karena website perlu dilayani melalui HTTP.
   Alternatif: gunakan ekstensi Live Server di VS Code.

## Struktur
- index.html: HTML, styling CSS, tampilan dan fungsi utama.
- i18n.js: terjemahan Indonesia/Inggris.
- cloud.js: Supabase Auth, Database dan Storage (URL dan publishable key sudah dikonfigurasi).
- admin/index.html: redirect ke halaman login admin.

## Cara edit konten
Klik Login admin pada footer, atau buka http://localhost:8000/#admin.
Masuk memakai email dan password pengguna Supabase Auth yang diizinkan oleh RLS.
Kelola profil, foto, CV PDF, proyek, dashboard dan teks Indonesia/Inggris,
lalu simpan. Konten tersimpan di Supabase yang sama dengan website online.
Perubahan tampilan/desain dilakukan dengan mengedit source code lalu deploy ulang.

File foto menerima PNG, JPG dan WebP. PDF juga didukung pada kolom dokumen.
Batas upload aplikasi: 20 MB per file.
File yang di-upload melalui portofolio merupakan aset yang dapat diakses publik melalui URL.
Pastikan hanya mengunggah konten yang memang ingin dibagikan kepada pengunjung.

## Hosting
Upload isi folder ini sebagai root website ke layanan hosting static yang memiliki HTTPS.
File README tidak diperlukan untuk hosting. Tidak perlu npm install atau build.
Project Supabase, tabel portfolio, bucket portfolio-assets, RLS dan akun admin
yang sudah disiapkan sebelumnya tetap digunakan. Jangan menonaktifkan RLS
atau memasukkan service-role key, secret key, maupun password di kode frontend.
Publishable key yang ada di cloud.js memang digunakan oleh frontend.
ZIP ini tidak menyertakan backup data atau file yang tersimpan di Supabase.
