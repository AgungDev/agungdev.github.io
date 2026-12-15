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

- `npm run build`
- `npm run lint`

## Deploy ke GitHub Pages

Workflow `.github/workflows/deploy.yml` menjalankan build, menyiapkan fallback untuk route SPA, dan menerbitkan folder `dist` saat ada push ke branch `master`. Di GitHub, buka **Settings → Pages** dan pilih **GitHub Actions** sebagai sumber deployment. Jika branch utama berbeda, sesuaikan nama branch pada workflow.

Build produksi menggunakan base path `/` untuk akses root GitHub Pages (`https://agungdev.github.io`, repository `AgungDev/agungdev.github.io`). Untuk memuat data portofolio, tambahkan Actions variable `VITE_API_BASE_URL` di **Settings → Secrets and variables → Actions → Variables** dengan URL publik backend Go. Backend juga perlu mengizinkan origin GitHub Pages melalui CORS.

Endpoint publik yang digunakan:

- `/api/v1/public/profile`
- `/api/v1/public/projects`
- `/api/v1/public/skills`
- `/api/v1/public/experiences`
- `/api/v1/public/socials`
