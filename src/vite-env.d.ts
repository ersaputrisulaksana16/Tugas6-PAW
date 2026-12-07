/// <reference types="vite/client" />

// PENTING: Semua variabel environment yang berawalan VITE_ akan ikut ter-bundle
// ke dalam hasil build client-side dan dapat dibaca oleh siapa saja di browser.
// Oleh karena itu, JANGAN PERNAH menaruh password, secret, atau API key di .env!
interface ImportMetaEnv {
  readonly VITE_APP_NAME: string;
  readonly VITE_APP_VERSION: string;
  readonly VITE_APP_AUTHOR: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
