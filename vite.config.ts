import { defineConfig } from 'vite';

// Konfigurasi Vite: set base ke './' agar asset menggunakan relative path
// sehingga hasil build (dist/) dapat diletakkan di subfolder website pribadi.
export default defineConfig({
  base: './',
});
