# Manajer Tugas Kuliah

Aplikasi web **Manajer Tugas Kuliah** yang dibangun menggunakan **Vite + TypeScript (Vanilla)** tanpa framework UI tambahan (tanpa React/Vue). Aplikasi ini membantu mahasiswa mencatat, memprioritaskan, memfilter, dan memantau deadline tugas kuliah dengan penyimpanan lokal (`localStorage`).

## Fitur Utama

- **Daftar Tugas Kuliah**: Menampilkan seluruh tugas beserta mata kuliah, deadline, prioritas, dan status.
- **Tambah Tugas Baru**: Input judul tugas, mata kuliah, tanggal deadline, dan tingkat prioritas (`Rendah`, `Sedang`, `Tinggi`).
- **Edit & Hapus Tugas**: Mengubah detail tugas yang sudah ada atau menghapus tugas.
- **Toggle Status**: Menandai tugas sebagai **Belum Selesai** atau **Selesai** dengan badge warna berbeda.
- **Filter Status**: Menyaring daftar berdasarkan `Semua`, `Belum Selesai`, atau `Selesai`.
- **Penyimpanan Otomatis**: Data tugas dan preferensi tema tersimpan di `localStorage` sehingga tidak hilang saat halaman di-refresh.
- **Desain Responsif & Mode Gelap**: Tampilan rapi untuk mobile, tablet, dan desktop menggunakan CSS Flexbox/Grid serta mendukung Light/Dark Mode.
- **Section "Tentang Proyek Ini"**: Penjelasan ringkas mengenai Git & GitHub, npm, TypeScript, Vite, Environment Variables, serta peran Compiler, Transpiler, dan Bundler.

## Teknologi yang Digunakan

- **Vite** (Dev server cepat & bundler produksi dengan esbuild/Rollup)
- **TypeScript** (Strict mode dengan contoh primitive types, array, interface, type alias, union types, dan generics)
- **HTML5 & CSS3** (Flexbox, Grid, CSS Variables, Media Queries)
- **Prettier** (`devDependency` untuk pemformatan kode)

## Cara Setup & Menjalankan Proyek

### 1. Clone & Masuk ke Direktori Proyek
```bash
cd todo-kuliah
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Environment Variables
Salin file `.env.example` menjadi `.env`:
```bash
cp .env.example .env
```
> **Catatan Keamanan:** Semua variabel berawalan `VITE_` akan ikut ter-bundle dan terlihat di browser. Jangan pernah menyimpan password, token rahasia, atau API key di `.env`.

### 4. Jalankan Development Server
```bash
npm run dev
```

### 5. Build untuk Produksi
```bash
npm run build
```
Hasil build akan tersimpan di folder `dist/` dengan `base: './'` sehingga siap diunggah ke subfolder website pribadi.

### 6. Pratinjau Hasil Build
```bash
npm run preview
```

## Struktur Folder

```text
todo-kuliah/
├── .env.example         # Contoh variabel environment non-rahasia
├── .gitignore           # Daftar file/folder yang diabaikan Git
├── index.html           # Halaman HTML utama
├── package.json         # Konfigurasi npm, scripts, dan dependencies
├── tsconfig.json        # Konfigurasi TypeScript (strict mode aktif)
├── vite.config.ts       # Konfigurasi Vite (base: './')
├── README.md            # Dokumentasi proyek
└── src/
    ├── main.ts          # Entry point aplikasi
    ├── style.css        # Stylesheet responsif & tema light/dark
    ├── types.ts         # Interface, type alias, union types, primitive types
    ├── storage.ts       # Fungsi generik localStorage (saveToStorage, loadFromStorage)
    ├── tasks.ts         # Logika CRUD & filter tugas kuliah
    ├── ui.ts            # Rendering DOM, event handling, dan section edukasi
    └── vite-env.d.ts    # Definisi tipe TypeScript untuk import.meta.env
```
