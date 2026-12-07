import type { FilterStatus, Task, TaskInput, TaskStatus } from './types';
import { INITIAL_TASKS } from './types';
import { loadFromStorage, saveToStorage } from './storage';

const TASKS_STORAGE_KEY: string = 'todo_kuliah_tasks_v1';

// State internal daftar tugas bertipe Array Task[]
let tasks: Task[] = loadFromStorage<Task[]>(TASKS_STORAGE_KEY, INITIAL_TASKS);

/**
 * Mengembalikan salinan daftar semua tugas (Task[]).
 */
export function getAllTasks(): Task[] {
  return [...tasks];
}

/**
 * Memfilter daftar tugas berdasarkan status ('Semua' | 'Belum Selesai' | 'Selesai').
 */
export function getFilteredTasks(filter: FilterStatus): Task[] {
  if (filter === 'Semua') {
    return getAllTasks();
  }
  return tasks.filter((task: Task) => task.status === filter);
}

/**
 * Menambah tugas baru dan menyimpannya ke localStorage.
 */
export function addTask(input: TaskInput): Task {
  const newTask: Task = {
    id: Date.now(),
    title: input.title.trim(),
    course: input.course.trim(),
    deadline: input.deadline,
    priority: input.priority,
    status: 'Belum Selesai',
  };

  tasks = [newTask, ...tasks];
  saveToStorage<Task[]>(TASKS_STORAGE_KEY, tasks);
  return newTask;
}

/**
 * Memperbarui data tugas yang sudah ada berdasarkan id.
 */
export function updateTask(id: number, input: TaskInput): Task | null {
  const index: number = tasks.findIndex((t: Task) => t.id === id);
  if (index === -1) {
    return null;
  }

  const updated: Task = {
    ...tasks[index],
    title: input.title.trim(),
    course: input.course.trim(),
    deadline: input.deadline,
    priority: input.priority,
  };

  tasks = tasks.map((t: Task) => (t.id === id ? updated : t));
  saveToStorage<Task[]>(TASKS_STORAGE_KEY, tasks);
  return updated;
}

/**
 * Mengubah status tugas secara toggle antara 'Belum Selesai' dan 'Selesai'.
 */
export function toggleTaskStatus(id: number): Task | null {
  let updatedTask: Task | null = null;

  tasks = tasks.map((task: Task) => {
    if (task.id !== id) {
      return task;
    }
    const isCompleted: boolean = task.status === 'Selesai';
    const nextStatus: TaskStatus = isCompleted ? 'Belum Selesai' : 'Selesai';
    updatedTask = { ...task, status: nextStatus };
    return updatedTask;
  });

  if (updatedTask !== null) {
    saveToStorage<Task[]>(TASKS_STORAGE_KEY, tasks);
  }
  return updatedTask;
}

/**
 * Menghapus tugas berdasarkan id.
 */
export function deleteTask(id: number): boolean {
  const initialLength: number = tasks.length;
  tasks = tasks.filter((t: Task) => t.id !== id);
  const isDeleted: boolean = tasks.length < initialLength;

  if (isDeleted) {
    saveToStorage<Task[]>(TASKS_STORAGE_KEY, tasks);
  }
  return isDeleted;
}

/**
 * Menghitung ringkasan jumlah tugas untuk statistik.
 */
export function getTaskStats(): { total: number; pending: number; completed: number } {
  const total: number = tasks.length;
  const completed: number = tasks.filter((t: Task) => t.status === 'Selesai').length;
  const pending: number = total - completed;
  return { total, pending, completed };
}
