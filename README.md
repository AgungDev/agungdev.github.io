# Portofolio Web

Frontend publik portofolio yang dibangun dengan React, Vite, dan Bootstrap. Tampilan publik dipecah menjadi komponen per bagian; service API dan hook pemuatan data dipisahkan dari komponen UI.

## Menjalankan lokal

1. Salin `.env.example` menjadi `.env` lalu atur alamat backend Go:

   ```env
   VITE_API_BASE_URL=http://localhost:8080
   ```

2. Jalankan backend Go.
3. Dari folder ini, jalankan `npm install` lalu `npm run dev`.
4. Buka URL lokal yang ditampilkan Vite.

Saat development, Vite meneruskan request `/api` dan `/media` ke `VITE_API_BASE_URL`. Saat build produksi, browser mengakses alamat backend itu secara langsung. Jika frontend dan backend berada di origin berbeda, backend perlu mengizinkan origin frontend melalui CORS.

Struktur kode halaman publik:

- `src/components/public/` — komponen header dan tiap bagian halaman.
- `src/hooks/usePortfolio.js` — pemuatan data per endpoint.
- `src/services/portfolioApi.js` — base URL, REST client, dan URL media.
- `src/utils/data.js` — helper pembacaan field respons Go.

## Admin

Buka `/admin` untuk masuk ke dashboard. Form meminta **Password**; nilainya diverifikasi terhadap backend dan hanya disimpan di `sessionStorage` tab aktif. Dashboard dan editor menggunakan endpoint `/api/v1/admin` dengan sesi tersebut, dan keluar atau menerima respons `401` akan menghapus sesi.

Editor tersedia untuk profil, proyek, keahlian, pengalaman, pendidikan, sertifikat, pencapaian, dan tautan sosial. Di editor proyek, kebijakan privasi bersifat opsional dan dapat dibuat langsung dari form proyek; setiap proyek hanya memiliki satu kebijakan aktif. Setiap perubahan kebijakan berstatus `Published` disimpan otomatis sebagai bagian bernomor. Tautan proyek membuka bagian terbaru di tab baru melalui `/privacy-policy/:slug/:bagian`, sedangkan bagian sebelumnya tetap bisa dibuka dengan nomor lamanya. Kebijakan ikut terhapus saat proyek dihapus. Endpoint admin perlu aktif di backend dan mengharuskan kredensial yang sama dengan konfigurasi server.

## Build dan lint

- `npm run build` — menjalankan build Vite sekaligus pre-render halaman privacy policy statis ke `dist/` (jika backend lokal tidak aktif, tahap pre-render akan dilewati dengan peringatan).
- `npm run prerender:privacy` — menjalankan pre-render dalam mode ketat (`--strict`), akan gagal jika `VITE_API_BASE_URL` kosong atau backend tidak dapat dihubungi.
- `npm run lint`

## Deploy ke GitHub Pages

Workflow `.github/workflows/deploy.yml` menjalankan build, men-generate file HTML statis untuk seluruh halaman privacy policy yang dipublikasikan (`scripts/prerender-privacy.mjs`), menyiapkan fallback `404.html` untuk route SPA lain, lalu menerbitkan folder `dist` saat ada push ke branch `master` atau saat dijalankan manual melalui **workflow_dispatch**. Di GitHub, buka **Settings → Pages** dan pilih **GitHub Actions** sebagai sumber deployment. Jika branch utama berbeda, sesuaikan nama branch pada workflow.

Build produksi menggunakan base path `/` untuk akses root GitHub Pages (`https://agungdev.github.io`, repository `AgungDev/agungdev.github.io`). Untuk memuat data portofolio dan melakukan pre-render privacy policy, tambahkan Actions variable `VITE_API_BASE_URL` di **Settings → Secrets and variables → Actions → Variables** dengan URL publik backend Go. Backend juga perlu mengizinkan origin GitHub Pages melalui CORS.

## Cara Menambah atau Meng-update Privacy Policy (Step-by-Step)

Karena GitHub Pages mengembalikan HTTP `404 Not Found` untuk route SPA yang tidak memiliki file HTML fisik, halaman privacy policy di-generate menjadi file statis (`dist/privacy-policy/<slug>/<versi>/index.html` dan `dist/<slug>/<versi>/privacy-policy/index.html`) saat proses build agar mengembalikan HTTP **`200 OK`** serta isi kebijakannya langsung terbaca oleh crawler (seperti Google Play Console) tanpa bergantung pada JavaScript.

Setiap kali kamu **menambahkan privacy policy baru** atau **meng-update privacy policy yang sudah ada**, ikuti langkah berikut:

### 1. Buat atau Update Privacy Policy di Panel Admin
1. Buka halaman `/admin` dan masuk dengan password admin.
2. Buka menu **Proyek**, lalu pilih proyek yang diinginkan (atau buat proyek baru).
3. Pastikan **Proyek** dalam kondisi **Published** (dipublikasikan) dan memiliki `slug` yang jelas (misalnya `aplikasi-saya`).
4. Isi atau perbarui konten **Kebijakan Privasi**, lalu pastikan status kebijakan privasi diatur ke **Published** (bukan Draft).
5. Klik **Simpan**.
   - Jika ini perubahan baru pada kebijakan berstatus `Published`, sistem akan membuat nomor bagian/versi baru secara otomatis (misalnya `1`, `2`, dst.).
   - Catat `slug` proyek dan nomor versinya. Format URL publiknya adalah:
     `https://agungdev.github.io/privacy-policy/<slug>/<versi>/`

### 2. Pastikan Backend Go Sedang Aktif
1. Pastikan server backend Go di alamat `VITE_API_BASE_URL` sedang menyala dan bisa diakses publik (bisa dicek dengan membuka `<VITE_API_BASE_URL>/health`).
2. Script pre-render akan otomatis mengambil data dari:
   - `/api/v1/public/projects`
   - `/api/v1/public/project-privacy/<slug>/<versi>`

### 3. Render Ulang & Deploy Lewat GitHub Actions
Karena file statis di-generate saat build, kamu perlu memicu ulang deploy di GitHub (tidak perlu push commit kode baru):
1. Buka repository `https://github.com/AgungDev/agungdev.github.io` di GitHub.
2. Klik tab **Actions**.
3. Di menu sebelah kiri, klik workflow **Deploy to GitHub Pages**.
4. Klik tombol **Run workflow** di kanan atas, pastikan branch `master` terpilih, lalu klik **Run workflow**.
5. Tunggu hingga job **build** dan **deploy** selesai (centang hijau).
6. *(Disarankan)* Klik job **build** → buka langkah **Build and pre-render privacy policies**, lalu pastikan muncul log seperti:
   ```text
   [prerender-privacy] Generated: /privacy-policy/<slug>/<versi>/index.html dan /<slug>/<versi>/privacy-policy/index.html
   ```

### 4. Verifikasi Status HTTP `200 OK`
Setelah deploy selesai (biasanya 1–2 menit), pastikan URL tidak lagi mengembalikan `404`:
- **Lewat terminal:**
  ```bash
  curl -IL https://agungdev.github.io/privacy-policy/<slug>/<versi>/
  ```
  Pastikan respons menunjukkan **`HTTP/2 200`** (jika tanpa `/` di akhir, respons akan `301` lalu redirect ke `200`).
- **Lewat browser:**
  Buka URL privacy policy → tekan **F12** → tab **Network** → refresh halaman → klik request paling atas dan pastikan kolom **Status** adalah **`200`** (bukan `404`).

### 5. Daftarkan / Submit Ulang di Google Play Console (atau Aplikasi Lain)
1. Masukkan URL `https://agungdev.github.io/privacy-policy/<slug>/<versi>/` (disarankan menyertakan `/` di akhir agar langsung `200 OK` tanpa redirect).
2. Simpan dan ajukan ulang pemeriksaan di Google Play Console.

### Troubleshooting Singkat
- **Log pre-render menampilkan `Lewati ... (belum dipublikasikan / 404)`:** Pastikan proyek dan kebijakan privasinya sama-sama berstatus **Published** di panel admin, lalu jalankan ulang workflow.
- **Workflow `build` gagal di langkah pre-render:** Periksa apakah backend Go sedang online dan pastikan variabel GitHub Actions `VITE_API_BASE_URL` sudah benar tanpa typo.
- **Ingin mengetes pre-render di komputer lokal:** Pastikan backend lokal berjalan dan `.env` berisi `VITE_API_BASE_URL=http://localhost:8080`, lalu jalankan `npm run build` dan cek folder `dist/privacy-policy/`.

Endpoint publik yang digunakan:

- `/api/v1/public/profile`
- `/api/v1/public/projects`
- `/api/v1/public/project-privacy/:slug/:version`
- `/api/v1/public/skills`
- `/api/v1/public/experiences`
- `/api/v1/public/socials`
