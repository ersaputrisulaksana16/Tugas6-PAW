// ============================================================================
// KONSEP TYPESCRIPT: Type Alias & Union Types
// ============================================================================
// Type alias mendefinisikan nama baru untuk sebuah tipe.
// Union type ('A' | 'B' | 'C') membatasi nilai hanya pada pilihan tertentu.

export type Priority = 'Rendah' | 'Sedang' | 'Tinggi';

export type TaskStatus = 'Belum Selesai' | 'Selesai';

export type FilterStatus = 'Semua' | TaskStatus;

export type ThemeMode = 'light' | 'dark';

// ============================================================================
// KONSEP TYPESCRIPT: Interface & Primitive Types
// ============================================================================
// Interface mendefinisikan bentuk (kontrak) sebuah objek.
// Di dalamnya menggunakan primitive types:
// - number  : id
// - string  : title, course, deadline
// - Priority & TaskStatus : union types di atas
export interface Task {
  id: number; // Primitive type: number
  title: string; // Primitive type: string
  course: string; // Primitive type: string
  deadline: string; // Primitive type: string (format YYYY-MM-DD)
  priority: Priority;
  status: TaskStatus;
}

// Interface untuk input form saat menambah/mengedit tugas (tanpa id & status)
export interface TaskInput {
  title: string;
  course: string;
  deadline: string;
  priority: Priority;
}

// Contoh variabel dengan primitive types (string, number, boolean) dan Array (Task[])
export const DEFAULT_APP_TITLE: string = 'Manajer Tugas Kuliah';
export const MAX_TITLE_LENGTH: number = 100;
export const IS_STORAGE_ENABLED: boolean = true;
export const INITIAL_TASKS: Task[] = []; // Array bertipe Task[]
