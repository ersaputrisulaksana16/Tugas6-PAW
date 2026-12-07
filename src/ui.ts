import type { FilterStatus, Priority, Task, TaskInput, ThemeMode } from './types';
import {
  addTask,
  deleteTask,
  getFilteredTasks,
  getTaskStats,
  toggleTaskStatus,
  updateTask,
} from './tasks';
import { loadFromStorage, saveToStorage } from './storage';

const THEME_STORAGE_KEY: string = 'todo_kuliah_theme';

// State UI aktif
let currentFilter: FilterStatus = 'Semua';
let editingTaskId: number | null = null;
let currentTheme: ThemeMode = loadFromStorage<ThemeMode>(THEME_STORAGE_KEY, 'light');

/**
 * Mencegah XSS dengan meng-escape karakter HTML dari input pengguna.
 */
function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Memformat tanggal YYYY-MM-DD menjadi format Indonesia yang mudah dibaca.
 */
function formatDate(dateStr: string): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Menerapkan tema light/dark ke elemen root HTML.
 */
function applyTheme(theme: ThemeMode): void {
  document.documentElement.setAttribute('data-theme', theme);
  saveToStorage<ThemeMode>(THEME_STORAGE_KEY, theme);
}

/**
 * Mengembalikan class CSS badge berdasarkan tingkat prioritas.
 */
function getPriorityClass(priority: Priority): string {
  switch (priority) {
    case 'Tinggi':
      return 'badge-priority-high';
    case 'Sedang':
      return 'badge-priority-medium';
    case 'Rendah':
      return 'badge-priority-low';
  }
}

/**
 * Merender seluruh kerangka aplikasi ke dalam elemen #app.
 */
export function initUI(root: HTMLElement): void {
  applyTheme(currentTheme);

  // Membaca environment variables NON-RAHASIA dari Vite (import.meta.env)
  const appName: string = import.meta.env.VITE_APP_NAME || 'Manajer Tugas Kuliah';
  const appVersion: string = import.meta.env.VITE_APP_VERSION || '1.0.0';
  const appAuthor: string = import.meta.env.VITE_APP_AUTHOR || 'Mahasiswa';

  document.title = appName;

  root.innerHTML = `
    <div class="page-wrapper">
      <header class="app-header">
        <div class="header-content">
          <div class="brand">
            <span class="brand-icon" aria-hidden="true">📚</span>
            <div>
              <h1 id="app-title">${escapeHtml(appName)}</h1>
              <p class="subtitle">Catat, atur prioritas, dan pantau deadline tugas kuliahmu dengan rapi</p>
            </div>
          </div>
          <div class="header-actions">
            <span class="version-pill">v${escapeHtml(appVersion)}</span>
            <button id="theme-toggle" class="btn btn-outline" type="button" aria-label="Ubah tema warna">
              ${currentTheme === 'dark' ? '☀️ Mode Terang' : '🌙 Mode Gelap'}
            </button>
          </div>
        </div>
      </header>

      <main class="main-container">
        <!-- Ringkasan Statistik -->
        <section class="stats-grid" aria-label="Ringkasan Tugas">
          <div class="stat-card">
            <span class="stat-label">Total Tugas</span>
            <strong id="stat-total" class="stat-value">0</strong>
          </div>
          <div class="stat-card stat-pending">
            <span class="stat-label">Belum Selesai</span>
            <strong id="stat-pending" class="stat-value">0</strong>
          </div>
          <div class="stat-card stat-done">
            <span class="stat-label">Selesai</span>
            <strong id="stat-completed" class="stat-value">0</strong>
          </div>
        </section>

        <!-- Form Tambah / Edit Tugas -->
        <section class="card form-section" aria-labelledby="form-heading">
          <h2 id="form-heading">Tambah Tugas Baru</h2>
          <form id="task-form" class="task-form">
            <div class="form-group">
              <label for="task-title">Judul Tugas</label>
              <input
                type="text"
                id="task-title"
                name="title"
                placeholder="Contoh: Laporan Praktikum Basis Data"
                maxlength="100"
                required
              />
            </div>

            <div class="form-group">
              <label for="task-course">Mata Kuliah</label>
              <input
                type="text"
                id="task-course"
                name="course"
                placeholder="Contoh: Pemrograman Web"
                maxlength="60"
                required
              />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="task-deadline">Deadline</label>
                <input type="date" id="task-deadline" name="deadline" required />
              </div>

              <div class="form-group">
                <label for="task-priority">Prioritas</label>
                <select id="task-priority" name="priority" required>
                  <option value="Rendah">Rendah</option>
                  <option value="Sedang" selected>Sedang</option>
                  <option value="Tinggi">Tinggi</option>
                </select>
              </div>
            </div>

            <div class="form-actions">
              <button type="submit" id="submit-btn" class="btn btn-primary">
                + Tambah Tugas
              </button>
              <button type="button" id="cancel-edit-btn" class="btn btn-secondary hidden">
                Batal Edit
              </button>
            </div>
          </form>
        </section>

        <!-- Daftar Tugas & Filter -->
        <section class="card list-section" aria-labelledby="list-heading">
          <div class="list-header">
            <h2 id="list-heading">Daftar Tugas Kuliah</h2>
            <div class="filter-group" role="group" aria-label="Filter status tugas">
              <button type="button" class="filter-btn active" data-filter="Semua">Semua</button>
              <button type="button" class="filter-btn" data-filter="Belum Selesai">Belum Selesai</button>
              <button type="button" class="filter-btn" data-filter="Selesai">Selesai</button>
            </div>
          </div>

          <div id="task-list" class="task-list"></div>
        </section>

        <!-- Section Penjelasan Proyek (Tugas 6) -->
        <section class="card about-section" aria-labelledby="about-heading">
          <h2 id="about-heading">Tentang Proyek Ini</h2>
          <p class="about-intro">
            Ringkasan konsep teknologi dan alur kerja pengembangan yang diterapkan pada aplikasi
            <strong>${escapeHtml(appName)}</strong>:
          </p>

          <div class="accordion-list">
            <details class="accordion-item" open>
              <summary>1. Git &amp; GitHub (Branch, Merge, Pull Request, Conflict)</summary>
              <div class="accordion-body">
                <p>
                  <strong>Git</strong> adalah sistem kontrol versi (<em>version control</em>) untuk mencatat setiap perubahan kode,
                  sedangkan <strong>GitHub</strong> adalah platform hosting repositori Git untuk kolaborasi online.
                </p>
                <ul>
                  <li><strong>Branch:</strong> Jalur kerja terpisah (misal <code>feature/crud-tugas</code>) agar fitur baru bisa dikembangkan tanpa merusak branch utama (<code>main</code>).</li>
                  <li><strong>Merge:</strong> Menggabungkan perubahan dari satu branch ke branch lain.</li>
                  <li><strong>Pull Request (PR):</strong> Pengajuan di GitHub untuk meninjau (<em>code review</em>) dan mendiskusikan perubahan branch sebelum di-merge ke <code>main</code>.</li>
                  <li><strong>Merge Conflict:</strong> Terjadi saat dua branch mengubah baris kode yang sama secara berbeda. Git menandainya dengan <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code>, <code>=======</code>, dan <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code> agar developer memilih versi akhir yang benar.</li>
                </ul>
              </div>
            </details>

            <details class="accordion-item">
              <summary>2. npm (package.json, Dependencies, SemVer, Scripts)</summary>
              <div class="accordion-body">
                <p>
                  <strong>npm</strong> (Node Package Manager) mengelola pustaka/paket JavaScript pada proyek.
                </p>
                <ul>
                  <li><strong>package.json:</strong> File manifes berisi identitas proyek, daftar paket, dan perintah otomasi.</li>
                  <li><strong>dependencies vs devDependencies:</strong> <code>dependencies</code> dibutuhkan saat aplikasi berjalan di produksi (browser/server), sedangkan <code>devDependencies</code> (seperti <code>typescript</code>, <code>vite</code>, <code>prettier</code>) hanya dibutuhkan saat pengembangan dan proses build.</li>
                  <li><strong>Semantic Versioning (SemVer):</strong> Format <code>MAJOR.MINOR.PATCH</code> (contoh <code>1.2.3</code>). Tanda <code>^</code> mengizinkan update MINOR &amp; PATCH otomatis (<code>^1.2.3</code> &rarr; <code>&lt;2.0.0</code>), sedangkan <code>~</code> hanya mengizinkan update PATCH (<code>~1.2.3</code> &rarr; <code>&lt;1.3.0</code>).</li>
                  <li><strong>npm scripts:</strong> Perintah singkat seperti <code>npm run dev</code> (menjalankan server lokal), <code>npm run build</code> (kompilasi &amp; bundling), dan <code>npm run preview</code> (pratinjau hasil build).</li>
                </ul>
              </div>
            </details>

            <details class="accordion-item">
              <summary>3. TypeScript &amp; Contoh Tipe di Proyek Ini</summary>
              <div class="accordion-body">
                <p>
                  <strong>TypeScript</strong> menambahkan sistem tipe statis (<em>static typing</em>) di atas JavaScript
                  sehingga kesalahan tipe data dapat ditemukan lebih awal sebelum kode dijalankan di browser.
                </p>
                <ul>
                  <li><strong>Primitive types:</strong> <code>string</code> (judul, mata kuliah), <code>number</code> (id), <code>boolean</code> (status selesai).</li>
                  <li><strong>Union type &amp; Type alias:</strong> <code>type Priority = 'Rendah' | 'Sedang' | 'Tinggi'</code> dan <code>type TaskStatus = 'Belum Selesai' | 'Selesai'</code>.</li>
                  <li><strong>Interface &amp; Array:</strong> <code>interface Task</code> mendefinisikan struktur objek tugas, dan <code>Task[]</code> menyatakan daftar tugas.</li>
                  <li><strong>Generics:</strong> Fungsi <code>saveToStorage&lt;T&gt;</code> dan <code>loadFromStorage&lt;T&gt;</code> dapat menyimpan dan membaca tipe data apa pun secara aman.</li>
                </ul>
              </div>
            </details>

            <details class="accordion-item">
              <summary>4. Vite (Dev Server Cepat &amp; Proses Build)</summary>
              <div class="accordion-body">
                <p>
                  <strong>Vite</strong> adalah <em>build tool</em> modern untuk web. Saat pengembangan (<code>npm run dev</code>),
                  Vite memanfaatkan native ES Modules di browser sehingga server menyala instan dan perubahan kode langsung tampil (<em>Hot Module Replacement</em>).
                  Saat produksi (<code>npm run build</code>), Vite mengemas kode menjadi aset statis yang ringkas dan optimal di folder <code>dist/</code>.
                </p>
              </div>
            </details>

            <details class="accordion-item">
              <summary>5. Environment Variables (.env &amp; .env.example)</summary>
              <div class="accordion-body">
                <p>
                  File <code>.env</code> menyimpan konfigurasi spesifik lingkungan (seperti nama aplikasi dan versi) agar tidak di-hardcode di kode sumber.
                  File <code>.env.example</code> menjadi templat contoh yang aman dibagikan ke Git, sedangkan <code>.env</code> asli masuk ke <code>.gitignore</code>.
                </p>
                <p>
                  <strong>Penting:</strong> Semua variabel berawalan <code>VITE_</code> akan ikut ter-bundle ke kode JavaScript browser dan bisa dilihat siapa saja melalui DevTools.
                  Karena itu, <strong>jangan pernah</strong> menaruh password, token rahasia, atau API key sensitif di frontend.
                </p>
              </div>
            </details>

            <details class="accordion-item">
              <summary>6. Peran Compiler, Transpiler, dan Bundler</summary>
              <div class="accordion-body">
                <ul>
                  <li><strong>Compiler:</strong> Menerjemahkan kode dari bahasa tingkat tinggi ke bahasa tingkat rendah atau mengecek tipe secara menyeluruh (misal <code>tsc</code> memeriksa aturan tipe TypeScript).</li>
                  <li><strong>Transpiler:</strong> Mengubah kode dari satu bahasa/versi ke bahasa lain yang setara tingkatannya, misalnya TypeScript (<code>.ts</code>) atau ES2023 diubah menjadi JavaScript standar yang dipahami browser.</li>
                  <li><strong>Bundler:</strong> Menggabungkan banyak file modul (JS, CSS, gambar), menghapus kode mati (<em>tree-shaking</em>), dan meminifikasi ukuran file agar siap produksi (Vite memakai <strong>esbuild</strong> saat dev dan <strong>Rollup</strong> saat build).</li>
                </ul>
                <p class="analogy-box">
                  <strong>Analogi sederhana:</strong> Bayangkan menulis resep masakan dalam bahasa asing dengan catatan khusus (TypeScript).
                  <em>Transpiler</em> menerjemahkannya ke bahasa Indonesia agar koki (browser) paham; <em>Compiler</em> mengecek apakah ada takaran bahan yang salah sebelum dimasak;
                  dan <em>Bundler</em> mengemas semua bahan dari berbagai wadah menjadi satu paket kotak makan siap antar (folder <code>dist/</code>).
                </p>
              </div>
            </details>
          </div>
        </section>
      </main>

      <footer class="app-footer">
        <p>
          <strong>${escapeHtml(appName)}</strong> v${escapeHtml(appVersion)} &bull;
          Dibuat oleh <strong>${escapeHtml(appAuthor)}</strong> menggunakan Vite + TypeScript
        </p>
      </footer>
    </div>
  `;

  bindEvents();
  renderTasks();
}

/**
 * Menghubungkan event listener untuk form, filter, tema, dan aksi daftar tugas.
 */
function bindEvents(): void {
  const form = document.getElementById('task-form') as HTMLFormElement | null;
  const cancelEditBtn = document.getElementById('cancel-edit-btn') as HTMLButtonElement | null;
  const themeToggleBtn = document.getElementById('theme-toggle') as HTMLButtonElement | null;
  const filterButtons = document.querySelectorAll<HTMLButtonElement>('.filter-btn');
  const taskListEl = document.getElementById('task-list');

  form?.addEventListener('submit', handleFormSubmit);
  cancelEditBtn?.addEventListener('click', resetForm);

  themeToggleBtn?.addEventListener('click', () => {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    applyTheme(currentTheme);
    themeToggleBtn.textContent = currentTheme === 'dark' ? '☀️ Mode Terang' : '🌙 Mode Gelap';
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selectedFilter = btn.dataset.filter as FilterStatus | undefined;
      if (!selectedFilter) return;

      currentFilter = selectedFilter;
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderTasks();
    });
  });

  // Event delegation untuk tombol toggle, edit, dan hapus pada setiap kartu tugas
  taskListEl?.addEventListener('click', (event: Event) => {
    const target = event.target as HTMLElement | null;
    const actionBtn = target?.closest<HTMLButtonElement>('button[data-action]');
    if (!actionBtn) return;

    const action = actionBtn.dataset.action;
    const idStr = actionBtn.dataset.id;
    if (!action || !idStr) return;

    const taskId: number = Number(idStr);
    if (Number.isNaN(taskId)) return;

    if (action === 'toggle') {
      toggleTaskStatus(taskId);
      renderTasks();
    } else if (action === 'edit') {
      startEditTask(taskId);
    } else if (action === 'delete') {
      if (editingTaskId === taskId) {
        resetForm();
      }
      deleteTask(taskId);
      renderTasks();
    }
  });
}

/**
 * Menangani submit form untuk tambah tugas baru atau simpan perubahan edit.
 */
function handleFormSubmit(event: Event): void {
  event.preventDefault();

  const titleInput = document.getElementById('task-title') as HTMLInputElement;
  const courseInput = document.getElementById('task-course') as HTMLInputElement;
  const deadlineInput = document.getElementById('task-deadline') as HTMLInputElement;
  const prioritySelect = document.getElementById('task-priority') as HTMLSelectElement;

  const input: TaskInput = {
    title: titleInput.value,
    course: courseInput.value,
    deadline: deadlineInput.value,
    priority: prioritySelect.value as Priority,
  };

  if (!input.title.trim() || !input.course.trim() || !input.deadline) {
    return;
  }

  if (editingTaskId !== null) {
    updateTask(editingTaskId, input);
  } else {
    addTask(input);
  }

  resetForm();
  renderTasks();
}

/**
 * Mengisi form dengan data tugas yang akan diedit.
 */
function startEditTask(taskId: number): void {
  const allTasks: Task[] = getFilteredTasks('Semua');
  const task: Task | undefined = allTasks.find((t: Task) => t.id === taskId);
  if (!task) return;

  editingTaskId = task.id;

  const formHeading = document.getElementById('form-heading');
  const titleInput = document.getElementById('task-title') as HTMLInputElement;
  const courseInput = document.getElementById('task-course') as HTMLInputElement;
  const deadlineInput = document.getElementById('task-deadline') as HTMLInputElement;
  const prioritySelect = document.getElementById('task-priority') as HTMLSelectElement;
  const submitBtn = document.getElementById('submit-btn') as HTMLButtonElement;
  const cancelEditBtn = document.getElementById('cancel-edit-btn') as HTMLButtonElement;

  if (formHeading) formHeading.textContent = 'Edit Tugas Kuliah';
  titleInput.value = task.title;
  courseInput.value = task.course;
  deadlineInput.value = task.deadline;
  prioritySelect.value = task.priority;
  submitBtn.textContent = 'Simpan Perubahan';
  cancelEditBtn.classList.remove('hidden');

  titleInput.focus();
  titleInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/**
 * Mengembalikan form ke mode tambah tugas baru.
 */
function resetForm(): void {
  editingTaskId = null;
  const form = document.getElementById('task-form') as HTMLFormElement | null;
  const formHeading = document.getElementById('form-heading');
  const submitBtn = document.getElementById('submit-btn') as HTMLButtonElement | null;
  const cancelEditBtn = document.getElementById('cancel-edit-btn') as HTMLButtonElement | null;

  form?.reset();
  if (formHeading) formHeading.textContent = 'Tambah Tugas Baru';
  if (submitBtn) submitBtn.textContent = '+ Tambah Tugas';
  cancelEditBtn?.classList.add('hidden');
}

/**
 * Merender daftar tugas sesuai filter aktif dan memperbarui statistik.
 */
function renderTasks(): void {
  const taskListEl = document.getElementById('task-list');
  if (!taskListEl) return;

  const stats = getTaskStats();
  const statTotal = document.getElementById('stat-total');
  const statPending = document.getElementById('stat-pending');
  const statCompleted = document.getElementById('stat-completed');

  if (statTotal) statTotal.textContent = String(stats.total);
  if (statPending) statPending.textContent = String(stats.pending);
  if (statCompleted) statCompleted.textContent = String(stats.completed);

  const filteredTasks: Task[] = getFilteredTasks(currentFilter);

  if (filteredTasks.length === 0) {
    taskListEl.innerHTML = `
      <div class="empty-state">
        <p>Belum ada tugas pada kategori <strong>${escapeHtml(currentFilter)}</strong>.</p>
        <small>Tambahkan tugas kuliah baru melalui formulir di atas.</small>
      </div>
    `;
    return;
  }

  taskListEl.innerHTML = filteredTasks
    .map((task: Task) => {
      const isDone: boolean = task.status === 'Selesai';
      const statusBadgeClass: string = isDone ? 'badge-status-done' : 'badge-status-pending';
      const priorityBadgeClass: string = getPriorityClass(task.priority);

      return `
        <article class="task-item ${isDone ? 'is-completed' : ''}">
          <div class="task-main">
            <div class="task-badges">
              <span class="badge ${statusBadgeClass}">${escapeHtml(task.status)}</span>
              <span class="badge ${priorityBadgeClass}">Prioritas ${escapeHtml(task.priority)}</span>
            </div>
            <h3 class="task-title">${escapeHtml(task.title)}</h3>
            <div class="task-meta">
              <span>📘 ${escapeHtml(task.course)}</span>
              <span>📅 Deadline: ${escapeHtml(formatDate(task.deadline))}</span>
            </div>
          </div>

          <div class="task-actions">
            <button
              type="button"
              class="btn btn-sm ${isDone ? 'btn-warning' : 'btn-success'}"
              data-action="toggle"
              data-id="${task.id}"
            >
              ${isDone ? '↩ Tandai Belum Selesai' : '✓ Tandai Selesai'}
            </button>
            <button
              type="button"
              class="btn btn-sm btn-outline"
              data-action="edit"
              data-id="${task.id}"
            >
              ✎ Edit
            </button>
            <button
              type="button"
              class="btn btn-sm btn-danger"
              data-action="delete"
              data-id="${task.id}"
            >
              🗑 Hapus
            </button>
          </div>
        </article>
      `;
    })
    .join('');
}
