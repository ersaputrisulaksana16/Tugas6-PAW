// ============================================================================
// KONSEP TYPESCRIPT: Generics (<T>)
// ============================================================================
// Generics memungkinkan kita menulis fungsi yang aman secara tipe (type-safe)
// dan dapat digunakan ulang untuk berbagai tipe data tanpa kehilangan info tipe.

/**
 * Menyimpan data bertipe generik T ke localStorage dalam format JSON.
 */
export function saveToStorage<T>(key: string, data: T): void {
  try {
    const serialized: string = JSON.stringify(data);
    localStorage.setItem(key, serialized);
  } catch (error) {
    console.error(`Gagal menyimpan data ke localStorage (${key}):`, error);
  }
}

/**
 * Mengambil data bertipe generik T dari localStorage.
 * Jika data tidak ditemukan atau gagal parse, mengembalikan nilai fallback bertipe T.
 */
export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw: string | null = localStorage.getItem(key);
    if (raw === null) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch (error) {
    console.error(`Gagal membaca data dari localStorage (${key}):`, error);
    return fallback;
  }
}
