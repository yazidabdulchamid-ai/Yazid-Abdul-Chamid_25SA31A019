/* ════════════════════════════════════════════════════════════
   script.js — TaskFlow Manajemen Tugas
   UTS Pemrograman Web | Universitas Amikom Purwokerto
   CPMK0413 — Client-Side Scripting, DOM Manipulation
   CPMK042  — Sequence, Percabangan (If/Else), Perulangan
════════════════════════════════════════════════════════════ */

// ─────────────────────────────────────────────────────────────
// KONSTANTA & STATE GLOBAL
// ─────────────────────────────────────────────────────────────
const LOCAL_STORAGE_KEY = 'taskflow_data'; // Key untuk Local Storage
let isEditMode = false;                    // Penanda mode edit/tambah

// ─────────────────────────────────────────────────────────────
// RUNTUTAN (SEQUENCE): Inisialisasi saat halaman dimuat
// Ini adalah urutan pertama program berjalan
// ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {
  // SEQUENCE 1: Terapkan dark mode jika tersimpan
  inisialisasiDarkMode();
  // SEQUENCE 2: Tampilkan tanggal hari ini
  tampilTanggal();
  // SEQUENCE 3: Baca data dari Local Storage dan render ke DOM
  tampilkanData();
});

// ─────────────────────────────────────────────────────────────
// FUNGSI TAMPIL TANGGAL
// ─────────────────────────────────────────────────────────────
function tampilTanggal() {
  const opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  document.getElementById('currentDate').textContent =
    new Date().toLocaleDateString('id-ID', opts);
}

// ─────────────────────────────────────────────────────────────
// FUNGSI BACA LOCAL STORAGE
// CPMK0413 — Local Storage
// ─────────────────────────────────────────────────────────────
function bacaData() {
  const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
  // PERCABANGAN: Jika data ada, parse JSON; jika tidak, kembalikan array kosong
  if (raw) {
    return JSON.parse(raw);
  } else {
    return [];
  }
}

// ─────────────────────────────────────────────────────────────
// FUNGSI SIMPAN KE LOCAL STORAGE
// ─────────────────────────────────────────────────────────────
function simpanKeStorage(data) {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
}

// ─────────────────────────────────────────────────────────────
// FUNGSI SIMPAN / UPDATE DATA (Tambah & Edit)
// CPMK042 — Sequence, If/Else, Looping
// ─────────────────────────────────────────────────────────────
function simpanData() {
  // SEQUENCE: Ambil nilai dari seluruh field form
  const nama      = document.getElementById('inputNama').value.trim();
  const deskripsi = document.getElementById('inputDesk').value.trim();
  const prioritas = document.getElementById('inputPrioritas').value;
  const deadline  = document.getElementById('inputDeadline').value;
  const kategori  = document.getElementById('inputKategori').value;
  const editId    = document.getElementById('editId').value;

  // PERCABANGAN (If/Else): Validasi — nama tidak boleh kosong
  if (nama === '') {
    tampilToast('⚠️ Nama tugas tidak boleh kosong!', 'toast-error');
    document.getElementById('inputNama').focus();
    return; // Hentikan fungsi jika validasi gagal
  }

  // PERCABANGAN: Validasi — prioritas wajib dipilih
  if (prioritas === '') {
    tampilToast('⚠️ Pilih prioritas terlebih dahulu!', 'toast-error');
    return;
  }

  // SEQUENCE: Baca data yang sudah tersimpan
  let dataList = bacaData();

  // PERCABANGAN: Tentukan mode — edit atau tambah baru
  if (isEditMode && editId !== '') {

    // ── MODE EDIT ──
    // PERULANGAN (Looping): Iterasi array untuk menemukan item by id
    for (let i = 0; i < dataList.length; i++) {
      if (dataList[i].id == editId) {
        // SEQUENCE: Update properti item yang ditemukan
        dataList[i].nama      = nama;
        dataList[i].deskripsi = deskripsi;
        dataList[i].prioritas = prioritas;
        dataList[i].deadline  = deadline;
        dataList[i].kategori  = kategori;
        dataList[i].diubah    = new Date().toISOString();
        break; // Hentikan loop setelah item ditemukan
      }
    }
    // SEQUENCE: Simpan ke storage dan beri notifikasi
    simpanKeStorage(dataList);
    tampilToast('✏️ Tugas berhasil diperbarui!', 'toast-sukses');

  } else {

    // ── MODE TAMBAH ──
    // SEQUENCE: Buat objek data baru dengan id unik
    const tugasBaru = {
      id:        Date.now(),   // ID unik berdasarkan timestamp
      nama:      nama,
      deskripsi: deskripsi,
      prioritas: prioritas,
      deadline:  deadline,
      kategori:  kategori,
      status:    'aktif',
      dibuat:    new Date().toISOString()
    };
    // SEQUENCE: Masukkan ke array dan simpan
    dataList.push(tugasBaru);
    simpanKeStorage(dataList);
    tampilToast('✅ Tugas berhasil ditambahkan!', 'toast-sukses');
  }

  // SEQUENCE: Reset form dan perbarui tampilan DOM
  resetForm();
  tampilkanData();
}

// ─────────────────────────────────────────────────────────────
// FUNGSI TAMPILKAN DATA — DOM Manipulation
// CPMK0413 — DOM Manipulation
// CPMK042  — Looping, Percabangan
// ─────────────────────────────────────────────────────────────
function tampilkanData() {
  // SEQUENCE: Baca semua data dari Local Storage
  let dataList = bacaData();

  // SEQUENCE: Baca nilai filter dan pencarian dari UI
  const cari    = document.getElementById('searchInput').value.toLowerCase();
  const filtPri = document.getElementById('filterPrioritas').value;
  const filtSts = document.getElementById('filterStatus').value;
  const filtKat = document.getElementById('filterKategori').value;

  // PERULANGAN + PERCABANGAN: Filter data sesuai semua kriteria
  let dataFiltered = [];
  for (let i = 0; i < dataList.length; i++) {
    const tugas = dataList[i];

    // PERCABANGAN: Cocokkan dengan kata kunci pencarian
    const cocokCari = tugas.nama.toLowerCase().includes(cari) ||
                      tugas.deskripsi.toLowerCase().includes(cari);

    // PERCABANGAN: Cocokkan dengan filter prioritas
    const cocokPri  = (filtPri === '') || (tugas.prioritas === filtPri);

    // PERCABANGAN: Cocokkan dengan filter status
    const cocokSts  = (filtSts === '') || (tugas.status === filtSts);

    // PERCABANGAN: Cocokkan dengan filter kategori
    const cocokKat  = (filtKat === '') || ((tugas.kategori || 'Umum') === filtKat);

    // Masukkan ke hasil hanya jika semua filter terpenuhi
    if (cocokCari && cocokPri && cocokSts && cocokKat) {
      dataFiltered.push(tugas);
    }
  }

  // SEQUENCE: Perbarui badge jumlah total tugas
  document.getElementById('totalBadge').textContent = dataList.length;

  // SEQUENCE: Hitung dan tampilkan statistik prioritas
  hitungStatistik(dataList);

  // SEQUENCE: Perbarui progress bar
  perbaruiProgress(dataList);

  // PERCABANGAN: Tampilkan empty state atau daftar kartu
  const container = document.getElementById('listTugas');
  const emptyEl   = document.getElementById('emptyState');

  if (dataFiltered.length === 0) {
    // Tampilkan pesan kosong jika tidak ada data yang cocok
    container.innerHTML = '';
    emptyEl.classList.remove('d-none');
  } else {
    // PERULANGAN: Buat HTML card untuk setiap item (DOM Manipulation)
    emptyEl.classList.add('d-none');
    let html = '<div class="d-flex flex-column gap-3">';
    for (let i = 0; i < dataFiltered.length; i++) {
      html += buatCardHTML(dataFiltered[i]);
    }
    html += '</div>';
    container.innerHTML = html; // Inject ke DOM
  }
}

// ─────────────────────────────────────────────────────────────
// FUNGSI BUAT HTML CARD TUGAS
// CPMK0413 — Dinamis DOM
// ─────────────────────────────────────────────────────────────
function buatCardHTML(tugas) {
  // SEQUENCE: Tentukan kelas berdasarkan prioritas
  const badgeClass = 'badge-' + tugas.prioritas;
  const cardClass  = 'task-card priority-' + tugas.prioritas;
  const kat        = tugas.kategori || 'Umum';

  // PERCABANGAN: Format deadline dan tentukan warna
  let deadlineStr   = '';
  let deadlineClass = 'deadline-aman';
  if (tugas.deadline) {
    const hariIni = new Date();
    hariIni.setHours(0, 0, 0, 0);
    const dl      = new Date(tugas.deadline + 'T00:00:00');
    const selisih = Math.ceil((dl - hariIni) / (1000 * 60 * 60 * 24));

    // PERCABANGAN: Pilih label & warna deadline
    if (selisih < 0 && tugas.status !== 'selesai') {
      deadlineClass = 'deadline-lewat';
      deadlineStr   = '⚠️ Terlambat ' + Math.abs(selisih) + ' hari';
    } else if (selisih <= 3 && tugas.status !== 'selesai') {
      deadlineClass = 'deadline-dekat';
      deadlineStr   = '⏰ ' + dl.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    } else {
      deadlineStr   = '📅 ' + dl.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    }
  }

  // PERCABANGAN: Label status selesai
  const statusLabel = (tugas.status === 'selesai')
    ? '<span class="badge-status ms-1" style="padding:.18rem .55rem;border-radius:50px;font-size:.72rem;font-weight:600">✔ Selesai</span>'
    : '';

  // PERCABANGAN: Kelas judul (coret jika selesai)
  const titleClass   = tugas.status === 'selesai' ? 'task-title selesai' : 'task-title';
  const btnDoneLabel = (tugas.status === 'selesai') ? 'Aktifkan' : 'Selesai';
  const doneIcon     = (tugas.status === 'selesai') ? 'bi-arrow-counterclockwise' : 'bi-check2';

  // SEQUENCE: Kembalikan template HTML card
  return `
    <div class="${cardClass}" id="card-${tugas.id}">
      <div class="d-flex justify-content-between align-items-start gap-2">
        <div class="flex-grow-1 min-width-0">
          <div class="${titleClass}">${escapeHtml(tugas.nama)} ${statusLabel}</div>
          <div class="task-desc">${escapeHtml(tugas.deskripsi) || '<em class="text-muted">Tidak ada deskripsi</em>'}</div>
          <div class="task-meta d-flex flex-wrap gap-1 align-items-center">
            <span class="${badgeClass}">${tugas.prioritas.charAt(0).toUpperCase() + tugas.prioritas.slice(1)}</span>
            <span class="badge-kategori">${kat}</span>
            ${deadlineStr ? `<span class="task-date ${deadlineClass}">${deadlineStr}</span>` : ''}
          </div>
        </div>
        <div class="d-flex gap-1 flex-wrap flex-shrink-0">
          <button class="btn-done" onclick="ubahStatus(${tugas.id})">
            <i class="bi ${doneIcon} me-1"></i>${btnDoneLabel}
          </button>
          <button class="btn-edit" onclick="muatEdit(${tugas.id})">
            <i class="bi bi-pencil me-1"></i>Edit
          </button>
          <button class="btn-hapus" onclick="hapusData(${tugas.id})">
            <i class="bi bi-trash me-1"></i>Hapus
          </button>
        </div>
      </div>
    </div>
  `;
}

// ─────────────────────────────────────────────────────────────
// FUNGSI MUAT DATA KE FORM (Mode Edit)
// CPMK042 — Sequence, Looping, Percabangan
// ─────────────────────────────────────────────────────────────
function muatEdit(id) {
  // SEQUENCE: Baca semua data
  const dataList = bacaData();

  // PERULANGAN: Cari item dengan id yang cocok
  let tugasDitemukan = null;
  for (let i = 0; i < dataList.length; i++) {
    if (dataList[i].id == id) {
      tugasDitemukan = dataList[i];
      break;
    }
  }

  // PERCABANGAN: Jika item ditemukan, isi form
  if (tugasDitemukan) {
    // SEQUENCE: Isi setiap field form dengan data yang ada
    document.getElementById('inputNama').value      = tugasDitemukan.nama;
    document.getElementById('inputDesk').value      = tugasDitemukan.deskripsi;
    document.getElementById('inputPrioritas').value = tugasDitemukan.prioritas;
    document.getElementById('inputDeadline').value  = tugasDitemukan.deadline;
    document.getElementById('inputKategori').value  = tugasDitemukan.kategori || 'Umum';
    document.getElementById('editId').value         = id;

    // SEQUENCE: Ubah UI ke mode edit
    isEditMode = true;
    document.getElementById('formTitle').innerHTML =
      '<i class="bi bi-pencil-square me-1"></i>Edit Tugas';
    document.getElementById('btnLabel').textContent = 'Perbarui Tugas';

    // SEQUENCE: Scroll halaman ke form agar terlihat
    document.querySelector('.form-card').scrollIntoView({ behavior: 'smooth' });
    tampilToast('✏️ Mode edit aktif', 'toast-info');
  }
}

// ─────────────────────────────────────────────────────────────
// FUNGSI HAPUS DATA
// CPMK042 — If/Else, Array filter (perulangan internal)
// ─────────────────────────────────────────────────────────────
function hapusData(id) {
  // PERCABANGAN: Konfirmasi pengguna sebelum menghapus
  const konfirm = confirm('⚠️ Yakin ingin menghapus tugas ini?');

  if (konfirm) {
    // SEQUENCE: Baca data, filter (hapus item), simpan kembali
    let dataList = bacaData();

    // Array.filter = perulangan internal — simpan hanya item yang id-nya TIDAK sama
    dataList = dataList.filter(function (tugas) {
      return tugas.id != id;
    });

    // SEQUENCE: Simpan ke Local Storage dan perbarui tampilan DOM
    simpanKeStorage(dataList);
    tampilkanData();
    tampilToast('🗑️ Tugas berhasil dihapus!', 'toast-error');
  } else {
    // Jika dibatalkan, tidak ada aksi
    tampilToast('❌ Penghapusan dibatalkan', 'toast-info');
  }
}

// ─────────────────────────────────────────────────────────────
// FUNGSI UBAH STATUS (Aktif ↔ Selesai)
// CPMK042 — Looping, Percabangan
// ─────────────────────────────────────────────────────────────
function ubahStatus(id) {
  let dataList = bacaData();

  // PERULANGAN: Temukan item dan toggle statusnya
  for (let i = 0; i < dataList.length; i++) {
    if (dataList[i].id == id) {
      // PERCABANGAN: Toggle antara 'aktif' dan 'selesai'
      if (dataList[i].status === 'aktif') {
        dataList[i].status = 'selesai';
        tampilToast('🎉 Tugas ditandai selesai!', 'toast-sukses');
      } else {
        dataList[i].status = 'aktif';
        tampilToast('🔄 Tugas diaktifkan kembali', 'toast-info');
      }
      break;
    }
  }

  simpanKeStorage(dataList);
  tampilkanData();
}

// ─────────────────────────────────────────────────────────────
// FUNGSI HITUNG STATISTIK PER PRIORITAS
// CPMK042 — Perulangan, Percabangan
// ─────────────────────────────────────────────────────────────
function hitungStatistik(dataList) {
  let tinggi = 0, sedang = 0, rendah = 0;

  // PERULANGAN: Iterasi semua data untuk menghitung per prioritas
  for (let i = 0; i < dataList.length; i++) {
    // PERCABANGAN: Tambah counter sesuai nilai prioritas
    if (dataList[i].prioritas === 'tinggi') {
      tinggi++;
    } else if (dataList[i].prioritas === 'sedang') {
      sedang++;
    } else if (dataList[i].prioritas === 'rendah') {
      rendah++;
    }
  }

  // SEQUENCE: Update elemen DOM statistik
  document.getElementById('statTinggi').textContent = tinggi;
  document.getElementById('statSedang').textContent = sedang;
  document.getElementById('statRendah').textContent = rendah;
}

// ─────────────────────────────────────────────────────────────
// FUNGSI PERBARUI PROGRESS BAR
// CPMK042 — Perulangan, Percabangan
// ─────────────────────────────────────────────────────────────
function perbaruiProgress(dataList) {
  // PERCABANGAN: Jika dataList tidak diberikan, baca dari storage
  if (!dataList) dataList = bacaData();

  let selesai = 0;
  // PERULANGAN: Hitung jumlah tugas berstatus 'selesai'
  for (let i = 0; i < dataList.length; i++) {
    if (dataList[i].status === 'selesai') selesai++;
  }

  const total  = dataList.length;
  // PERCABANGAN: Hindari pembagian dengan nol
  const persen = total > 0 ? Math.round((selesai / total) * 100) : 0;

  // SEQUENCE: Update elemen progress bar
  const bar   = document.getElementById('progressBar');
  const label = document.getElementById('progressLabel');
  if (bar && label) {
    bar.style.width = persen + '%';
    bar.setAttribute('aria-valuenow', persen);
    label.textContent = selesai + ' dari ' + total + ' tugas selesai (' + persen + '%)';

    // PERCABANGAN: Ubah warna bar sesuai persentase
    bar.className = 'progress-bar progress-bar-striped progress-bar-animated ';
    if (persen === 100) {
      bar.className += 'bg-success';
    } else if (persen >= 50) {
      bar.className += 'bg-info';
    } else {
      bar.className += 'bg-primary';
    }
  }
}

// ─────────────────────────────────────────────────────────────
// FUNGSI RESET FORM
// CPMK042 — Sequence
// ─────────────────────────────────────────────────────────────
function resetForm() {
  // SEQUENCE: Kosongkan semua field form
  document.getElementById('inputNama').value      = '';
  document.getElementById('inputDesk').value      = '';
  document.getElementById('inputPrioritas').value = '';
  document.getElementById('inputDeadline').value  = '';
  document.getElementById('inputKategori').value  = 'Umum';
  document.getElementById('editId').value         = '';

  // SEQUENCE: Kembalikan UI ke mode tambah
  isEditMode = false;
  document.getElementById('formTitle').innerHTML =
    '<i class="bi bi-plus-circle me-1"></i>Tambah Tugas';
  document.getElementById('btnLabel').textContent = 'Simpan Tugas';
}

// ─────────────────────────────────────────────────────────────
// FUNGSI NOTIFIKASI TOAST — Respon Interaktif
// CPMK0413 — Alert / Notifikasi
// ─────────────────────────────────────────────────────────────
function tampilToast(pesan, tipe) {
  const container = document.getElementById('toastContainer');

  // SEQUENCE: Buat elemen toast baru
  const toast = document.createElement('div');
  toast.className = 'toast-notif ' + tipe;
  toast.innerHTML = pesan;
  container.appendChild(toast);

  // SEQUENCE: Hapus toast secara otomatis setelah 3 detik
  setTimeout(function () {
    toast.style.opacity    = '0';
    toast.style.transform  = 'translateX(50px)';
    toast.style.transition = 'all .3s';
    setTimeout(function () {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 300);
  }, 3000);
}

// ─────────────────────────────────────────────────────────────
// FUNGSI ESCAPE HTML — Keamanan XSS
// ─────────────────────────────────────────────────────────────
function escapeHtml(str) {
  // PERCABANGAN: Jika string kosong, kembalikan langsung
  if (!str) return '';
  return str
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;');
}

// ─────────────────────────────────────────────────────────────
// DARK MODE TOGGLE
// Preferensi disimpan ke Local Storage
// ─────────────────────────────────────────────────────────────
function inisialisasiDarkMode() {
  const tersimpan = localStorage.getItem('taskflow_darkmode');
  // PERCABANGAN: Terapkan dark mode jika preferensi tersimpan
  if (tersimpan === 'true') {
    document.body.classList.add('dark-mode');
    document.getElementById('darkToggle').innerHTML = '<i class="bi bi-sun-fill"></i>';
  }
}

function toggleDarkMode() {
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  // SEQUENCE: Simpan preferensi dan perbarui ikon tombol
  localStorage.setItem('taskflow_darkmode', isDark);
  document.getElementById('darkToggle').innerHTML = isDark
    ? '<i class="bi bi-sun-fill"></i>'
    : '<i class="bi bi-moon-fill"></i>';
  tampilToast(isDark ? '🌙 Mode gelap aktif' : '☀️ Mode terang aktif', 'toast-info');
}

// ─────────────────────────────────────────────────────────────
// SORTING DATA
// CPMK042 — Perulangan (via Array.sort)
// ─────────────────────────────────────────────────────────────
function sortData(kriteria) {
  let dataList = bacaData();

  // PERCABANGAN: Pilih metode pengurutan
  if (kriteria === 'prioritas') {
    const urutan = { tinggi: 0, sedang: 1, rendah: 2 };
    dataList.sort(function (a, b) {
      return urutan[a.prioritas] - urutan[b.prioritas];
    });
  } else if (kriteria === 'nama') {
    dataList.sort(function (a, b) {
      return a.nama.localeCompare(b.nama, 'id');
    });
  } else if (kriteria === 'deadline') {
    dataList.sort(function (a, b) {
      // PERCABANGAN: Item tanpa deadline diletakkan paling bawah
      if (!a.deadline) return  1;
      if (!b.deadline) return -1;
      return new Date(a.deadline) - new Date(b.deadline);
    });
  } else if (kriteria === 'terbaru') {
    dataList.sort(function (a, b) {
      return b.id - a.id;
    });
  }

  simpanKeStorage(dataList);
  tampilkanData();
  tampilToast('🔃 Diurutkan berdasarkan ' + kriteria, 'toast-info');
}

// ─────────────────────────────────────────────────────────────
// TAMPIL MODAL LAPORAN
// CPMK042 — Perulangan, Percabangan
// ─────────────────────────────────────────────────────────────
function tampilLaporan() {
  const dataList = bacaData();
  const total    = dataList.length;

  // PERULANGAN: Kumpulkan statistik selesai dan terlambat
  let selesai = 0, terlambat = 0;
  const hariIni = new Date();
  hariIni.setHours(0, 0, 0, 0);

  for (let i = 0; i < dataList.length; i++) {
    const t = dataList[i];
    if (t.status === 'selesai') selesai++;
    // PERCABANGAN: Cek apakah deadline sudah lewat dan belum selesai
    if (t.deadline && t.status !== 'selesai') {
      const dl = new Date(t.deadline + 'T00:00:00');
      if (dl < hariIni) terlambat++;
    }
  }

  const aktif  = total - selesai;
  const persen = total > 0 ? Math.round((selesai / total) * 100) : 0;

  // SEQUENCE: Render konten modal laporan ke DOM
  document.getElementById('laporanIsi').innerHTML = `
    <div class="row g-3 mb-3">
      <div class="col-6 col-md-3">
        <div class="laporan-stat-card" style="border-color: var(--primary)">
          <div class="laporan-stat-angka" style="color: var(--primary)">${total}</div>
          <div class="laporan-stat-label">Total Tugas</div>
        </div>
      </div>
      <div class="col-6 col-md-3">
        <div class="laporan-stat-card" style="border-color: var(--success)">
          <div class="laporan-stat-angka" style="color: var(--success)">${selesai}</div>
          <div class="laporan-stat-label">Selesai</div>
        </div>
      </div>
      <div class="col-6 col-md-3">
        <div class="laporan-stat-card" style="border-color: var(--warning)">
          <div class="laporan-stat-angka" style="color: var(--warning)">${aktif}</div>
          <div class="laporan-stat-label">Aktif</div>
        </div>
      </div>
      <div class="col-6 col-md-3">
        <div class="laporan-stat-card" style="border-color: var(--danger)">
          <div class="laporan-stat-angka" style="color: var(--danger)">${terlambat}</div>
          <div class="laporan-stat-label">Terlambat</div>
        </div>
      </div>
    </div>
    <div class="mb-3">
      <div class="d-flex justify-content-between mb-1">
        <span class="fw-semibold">Progress Keseluruhan</span>
        <span class="fw-bold">${persen}%</span>
      </div>
      <div class="progress" style="height:18px;border-radius:9px;">
        <div class="progress-bar bg-success progress-bar-striped progress-bar-animated"
          style="width:${persen}%" role="progressbar"></div>
      </div>
    </div>
    <hr>
    <h6 class="fw-bold mb-2">Daftar Tugas Aktif</h6>
    <div style="max-height:200px;overflow-y:auto;">
      ${dataList.filter(t => t.status === 'aktif').length === 0
        ? '<p class="text-muted small">Tidak ada tugas aktif 🎉</p>'
        : dataList.filter(t => t.status === 'aktif').map(t =>
            `<div class="d-flex justify-content-between align-items-center py-1 border-bottom">
               <span class="small fw-semibold">${escapeHtml(t.nama)}</span>
               <span class="badge-${t.prioritas}" style="padding:.1rem .5rem;border-radius:50px;font-size:.7rem;font-weight:600">
                 ${t.prioritas}
               </span>
             </div>`
          ).join('')
      }
    </div>
  `;

  // SEQUENCE: Tampilkan modal menggunakan Bootstrap JS API
  const modal = new bootstrap.Modal(document.getElementById('modalLaporan'));
  modal.show();
}

// ─────────────────────────────────────────────────────────────
// EKSPOR DATA KE JSON
// CPMK042 — Percabangan, Sequence
// ─────────────────────────────────────────────────────────────
function eksporJSON() {
  const dataList = bacaData();
  // PERCABANGAN: Jika tidak ada data, hentikan dan beri peringatan
  if (dataList.length === 0) {
    tampilToast('⚠️ Tidak ada data untuk diekspor!', 'toast-error');
    return;
  }
  // SEQUENCE: Serialisasi data dan trigger download file
  const json = JSON.stringify(dataList, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = 'taskflow_backup_' + Date.now() + '.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  tampilToast('📥 Data berhasil diekspor!', 'toast-sukses');
}

// ─────────────────────────────────────────────────────────────
// EKSPOR DATA KE CSV
// CPMK042 — Perulangan (tiap baris data), Sequence
// ─────────────────────────────────────────────────────────────
function eksporCSV() {
  const dataList = bacaData();
  if (dataList.length === 0) {
    tampilToast('⚠️ Tidak ada data untuk diekspor!', 'toast-error');
    return;
  }

  // SEQUENCE: Buat baris header CSV
  let csv = 'ID,Nama,Deskripsi,Prioritas,Deadline,Status,Kategori,Dibuat\n';

  // PERULANGAN: Tambahkan satu baris CSV per item data
  for (let i = 0; i < dataList.length; i++) {
    const t = dataList[i];
    // SEQUENCE: Format dan gabungkan setiap kolom
    csv += [
      t.id,
      '"' + (t.nama      || '').replace(/"/g, '""') + '"',
      '"' + (t.deskripsi || '').replace(/"/g, '""') + '"',
      t.prioritas,
      t.deadline  || '',
      t.status,
      t.kategori  || 'Umum',
      t.dibuat    || ''
    ].join(',') + '\n';
  }

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = 'taskflow_' + Date.now() + '.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  tampilToast('📊 Data diekspor ke CSV!', 'toast-sukses');
}

// ─────────────────────────────────────────────────────────────
// IMPOR DATA DARI FILE JSON
// CPMK042 — Percabangan, Perulangan (cek duplikat)
// ─────────────────────────────────────────────────────────────
function imporJSON(event) {
  const file = event.target.files[0];

  // PERCABANGAN: Validasi — pastikan file dipilih dan berformat .json
  if (!file) return;
  if (!file.name.endsWith('.json')) {
    tampilToast('⚠️ File harus berformat .json!', 'toast-error');
    return;
  }

  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      // SEQUENCE: Parse konten file sebagai JSON
      const data = JSON.parse(e.target.result);
      if (!Array.isArray(data)) throw new Error('Format tidak valid');

      const existing = bacaData();
      let ditambah   = 0;

      // PERULANGAN: Cek duplikat — tambahkan hanya item yang belum ada
      for (let i = 0; i < data.length; i++) {
        const sudahAda = existing.some(function (d) { return d.id === data[i].id; });
        if (!sudahAda) {
          existing.push(data[i]);
          ditambah++;
        }
      }

      // SEQUENCE: Simpan hasil gabungan dan perbarui tampilan
      simpanKeStorage(existing);
      tampilkanData();
      tampilToast('📂 Berhasil impor ' + ditambah + ' tugas!', 'toast-sukses');
    } catch (err) {
      tampilToast('❌ File JSON tidak valid!', 'toast-error');
    }
  };
  reader.readAsText(file);
  event.target.value = ''; // Reset input agar file sama bisa diimpor lagi
}

// ─────────────────────────────────────────────────────────────
// HAPUS SEMUA DATA
// CPMK042 — Percabangan (konfirmasi ganda)
// ─────────────────────────────────────────────────────────────
function hapusSemua() {
  const dataList = bacaData();

  // PERCABANGAN: Jika tidak ada data, beri peringatan
  if (dataList.length === 0) {
    tampilToast('⚠️ Tidak ada data!', 'toast-error');
    return;
  }

  // PERCABANGAN: Konfirmasi pengguna sebelum menghapus semua
  const konfirm = confirm('⚠️ HAPUS SEMUA ' + dataList.length + ' tugas?\nTindakan ini tidak bisa dibatalkan!');
  if (konfirm) {
    // SEQUENCE: Hapus seluruh data dari Local Storage dan perbarui DOM
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    tampilkanData();
    tampilToast('🗑️ Semua data telah dihapus', 'toast-error');
  }
}
