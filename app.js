/* ==========================================================
   AI RPH GENERATOR
   app.js
   Version: 0.2

   Fungsi:
   - Kawalan aplikasi utama & navigasi
   - Kawalan menu mobile
   - Local Storage & Notifikasi Toast
   - Modul Jadual Waktu
========================================================== */


/* =========================
   INITIALIZE APP
========================= */

document.addEventListener("DOMContentLoaded", () => {
    console.log("AI RPH Generator v0.2 started");

    initializeNavigation();
    initializeMobileMenu();
    initializeStorage();
    initializeTimetable();
    initializeTextbook();
    initializeGenerator();
    initializeSettings();
    updateDashboardStats();
});


/* =========================
   NAVIGATION
========================= */

function initializeNavigation() {
    const menuLinks = document.querySelectorAll(".menu a");

    menuLinks.forEach(link => {
        link.addEventListener("click", function(e) {
            e.preventDefault();

            // Reset gaya semua menu
            menuLinks.forEach(item => {
                item.classList.remove("active", "bg-blue-50", "text-blue-600", "font-semibold", "border", "border-blue-100");
                item.classList.add("text-slate-700");
            });

            // Aktifkan menu yang diklik
            this.classList.add("active", "bg-blue-50", "text-blue-600", "font-semibold", "border", "border-blue-100");
            this.classList.remove("text-slate-700");

            const page = this.dataset.page;
            if (page) {
                changePage(page);
            }

            // Tutup sidebar di paparan telefon bimbit
            closeMobileSidebar();
        });
    });
}


/* =========================
   MOBILE MENU TOGGLE
========================= */

function initializeMobileMenu() {
    const menuBtn = document.getElementById("menuBtn");
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("overlay");

    if (menuBtn && sidebar && overlay) {
        menuBtn.addEventListener("click", () => {
            sidebar.classList.toggle("-translate-x-full");
            overlay.classList.toggle("hidden");
        });

        overlay.addEventListener("click", closeMobileSidebar);
    }
}

function closeMobileSidebar() {
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("overlay");
    if (sidebar && overlay) {
        sidebar.classList.add("-translate-x-full");
        overlay.classList.add("hidden");
    }
}


/* =========================
   CHANGE PAGE
========================= */
function changePage(page) {
    const title = document.querySelector("header h2");
    const subtitle = document.querySelector("header p");

    // Pastikan kata kunci di sini menggunakan 'cetak'
    const pages = {
        dashboard: { title: "Dashboard", subtitle: "AI RPH Generator v0.1" },
        timetable: { title: "Jadual Waktu", subtitle: "Urus jadual pengajaran anda" },
        textbook: { title: "Buku Teks", subtitle: "Muat naik dan analisis buku teks" },
        generator: { title: "Jana RPH", subtitle: "Hasilkan rancangan pengajaran harian" },
        records: { title: "Rekod RPH", subtitle: "Senarai koleksi RPH yang telah anda jana dan simpan" },
        cetak: { title: "Cetak RPH", subtitle: "Pratonton dan cetak dokumen RPH" }, // <-- Guna 'cetak' di sini
        settings: { title: "Tetapan", subtitle: "Konfigurasi aplikasi" }
    };

    // 1. Kemaskini Tajuk & Sub-tajuk Header
    if (pages[page]) {
        if (title) title.innerText = pages[page].title;
        if (subtitle) subtitle.innerText = pages[page].subtitle;
    }

    // 2. Sembunyikan semua halaman kandungan
    document.querySelectorAll('.page-content').forEach(el => {
        el.classList.add('hidden');
    });

    // 3. Paparkan halaman sasaran
    const targetPage = document.getElementById(`page-${page}`);
    if (targetPage) {
        targetPage.classList.remove('hidden');
    }

    // 4. Muat semula data mengikut halaman
    if (page === 'dashboard' && typeof updateDashboardStats === 'function') {
        updateDashboardStats();
    } else if (page === 'generator' && typeof populateGeneratorDropdowns === 'function') {
        populateGeneratorDropdowns();
    } else if (page === 'records' && typeof renderSavedRPHs === 'function') {
        renderSavedRPHs();
    }
}


/* =========================
   LOCAL STORAGE FOUNDATION
========================= */

function initializeStorage() {
    if (!localStorage.getItem("aiRPH")) {
        const defaultData = {
            version: "0.2",
            timetable: [],
            textbooks: [],
            settings: {}
        };

        localStorage.setItem("aiRPH", JSON.stringify(defaultData));
        console.log("Local Storage AI RPH created");
    }
}

function getAppData() {
    return JSON.parse(localStorage.getItem("aiRPH")) || { timetable: [], textbooks: [], settings: {} };
}

function saveAppData(data) {
    localStorage.setItem("aiRPH", JSON.stringify(data));
}


/* =========================
   NOTIFICATION SYSTEM
========================= */

function showNotification(message) {
    let toast = document.createElement("div");
    toast.className = "fixed bottom-5 right-5 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl z-50 transition-all duration-300 text-sm font-medium flex items-center gap-2";
    toast.innerHTML = `<span>ℹ️</span> ${message}`;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = "0";
        setTimeout(() => toast.remove(), 300);
    }, 2200);
}


/* =========================
   MODULE v0.2: TIMETABLE
========================= */

function initializeTimetable() {
    const form = document.getElementById('form-timetable');
    if (form) {
        form.addEventListener('submit', handleTimetableSubmit);
    }
    renderTimetable();
}

function handleTimetableSubmit(e) {
    e.preventDefault();

    const hari = document.getElementById('tt-hari')?.value;
    const masaMula = document.getElementById('tt-masa-mula')?.value;
    const masaTamat = document.getElementById('tt-masa-tamat')?.value;
    const kelas = document.getElementById('tt-kelas')?.value;
    const subjek = document.getElementById('tt-subjek')?.value;

    const newEntry = {
        id: Date.now(),
        hari: hari,
        masaMula: masaMula,
        masaTamat: masaTamat,
        kelas: kelas,
        subjek: subjek
    };

    const appData = getAppData();
    appData.timetable.push(newEntry);
    saveAppData(appData);

    e.target.reset();
    renderTimetable();
    updateDashboardStats(); // <--- TAMBAH BARIS INI
    showNotification("Jadual berjaya ditambah!");
}

function renderTimetable() {
    const container = document.getElementById('timetable-list');
    if (!container) return;

    const appData = getAppData();
    const timetableData = appData.timetable || [];

    container.innerHTML = '';

    // Jika tiada jadual waktu
    if (timetableData.length === 0) {
        container.innerHTML = `
            <div class="col-span-full text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <p class="text-sm font-semibold text-slate-500">Tiada jadual waktu didaftarkan lagi.</p>
                <p class="text-xs text-slate-400 mt-1">Sila tambah jadual baharu menggunakan borang di atas.</p>
            </div>
        `;
        return;
    }

    // 1. Urutan hari standard
    const dayOrder = ['Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu', 'Ahad'];

    // 2. Kelompokkan data mengikut hari
    const groupedData = {};
    timetableData.forEach(item => {
        const hari = item.hari || 'Lain-lain';
        if (!groupedData[hari]) {
            groupedData[hari] = [];
        }
        groupedData[hari].push(item);
    });

    // 3. Isih hari mengikut urutan yang betul
    const sortedDays = Object.keys(groupedData).sort((a, b) => {
        let indexA = dayOrder.indexOf(a);
        let indexB = dayOrder.indexOf(b);
        if (indexA === -1) indexA = 99;
        if (indexB === -1) indexB = 99;
        return indexA - indexB;
    });

    // 4. Paparkan setiap hari pada BARIS BAHARU
    sortedDays.forEach(hari => {
        const items = groupedData[hari];

        const daySection = document.createElement('div');
        daySection.className = "col-span-full space-y-3 mb-6";

        daySection.innerHTML = `
            <!-- Tajuk Hari (Baris Baharu) -->
            <div class="flex items-center gap-2 border-b border-slate-200 pb-2">
                <span class="w-3 h-3 rounded-full bg-blue-600"></span>
                <h4 class="font-bold text-slate-800 text-sm md:text-base uppercase tracking-wider">
                    📅 ${hari}
                </h4>
                <span class="text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                    ${items.length} Kelas
                </span>
            </div>

            <!-- Grid Kad untuk Hari Ini -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                ${items.map(item => `
                    <div class="bg-slate-50 rounded-2xl p-4 border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-3 relative group">
                        
                        <!-- Bahagian Atas: Kelas & Butang Padam -->
                        <div class="flex items-center justify-between">
                            <span class="px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-xs border border-amber-200">
                                🏫 ${item.kelas || '-'}
                            </span>
                            <button type="button" onclick="deleteTimetable(${item.id})" 
                                class="w-8 h-8 rounded-xl bg-white group-hover:bg-red-50 text-slate-400 group-hover:text-red-500 border border-slate-200 group-hover:border-red-200 flex items-center justify-center transition cursor-pointer" 
                                title="Padam Jadual">
                                <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            </button>
                        </div>

                        <!-- Bahagian Tengah: Subjek & Masa -->
                        <div class="space-y-1">
                            <h5 class="font-bold text-slate-900 text-base truncate">📚 ${item.subjek || '-'}</h5>
                            <p class="text-xs text-slate-500 font-medium flex items-center gap-1">
                                <span>⏰</span> ${item.masaMula} - ${item.masaTamat}
                            </p>
                        </div>

                    </div>
                `).join('')}
            </div>
        `;

        container.appendChild(daySection);
    });
}

function deleteTimetable(id) {
    if (!confirm("Anda pasti mahu memadam jadual ini?")) return;

    const appData = getAppData();
    appData.timetable = appData.timetable.filter(item => item.id !== id);
    
    saveAppData(appData);
    renderTimetable();
    updateDashboardStats();
    showNotification("Jadual dipadam.");
}

/* =========================
   MODULE v0.3: TEXTBOOK
========================= */

function initializeTextbook() {
    const form = document.getElementById('form-textbook');
    const fileInput = document.getElementById('tb-file');
    const fileLabel = document.getElementById('file-label');

    if (fileInput && fileLabel) {
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                fileLabel.innerText = `Fail dipilih: ${e.target.files[0].name}`;
            }
        });
    }

    if (form) {
        form.addEventListener('submit', handleTextbookSubmit);
    }

    renderTextbooks();
}

function handleTextbookSubmit(e) {
    e.preventDefault();

    const title = document.getElementById('tb-title')?.value;
    const grade = document.getElementById('tb-grade')?.value;
    const fileInput = document.getElementById('tb-file');
    const file = fileInput?.files[0];

    if (!file) {
        showNotification("Sila pilih fail buku teks!");
        return;
    }

    // Tukar saiz fail kepada format KB / MB
    const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
    const formattedSize = fileSizeMB < 1 
        ? `${(file.size / 1024).toFixed(0)} KB` 
        : `${fileSizeMB} MB`;

    const newBook = {
        id: Date.now(),
        title: title,
        grade: grade,
        fileName: file.name,
        fileSize: formattedSize,
        uploadDate: new Date().toLocaleDateString('ms-MY')
    };

    const appData = getAppData();
    if (!appData.textbooks) appData.textbooks = [];
    appData.textbooks.push(newBook);
    saveAppData(appData);

    // Reset borang
    e.target.reset();
    document.getElementById('file-label').innerText = 'Klik atau seret fail PDF / Imej ke sini';
    
    renderTextbooks();
    updateDashboardStats();
    showNotification("Buku teks berjaya ditambah!");
}

function renderTextbooks() {
    const container = document.getElementById('textbook-list');
    if (!container) return;

    const appData = getAppData();
    const textbooks = appData.textbooks || [];

    container.innerHTML = '';

    if (textbooks.length === 0) {
        container.innerHTML = `
            <div class="col-span-full py-8 text-center text-slate-500 italic">
                Tiada buku teks dimuat naik lagi.
            </div>
        `;
        return;
    }

    textbooks.forEach((book) => {
        const card = document.createElement('div');
        card.className = "border border-slate-200 rounded-2xl p-5 hover:border-purple-300 hover:shadow-md transition bg-slate-50/50 flex flex-col justify-between";
        
        card.innerHTML = `
            <div>
                <div class="flex items-start justify-between gap-2 mb-3">
                    <div class="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                        📚
                    </div>
                    <span class="bg-purple-100 text-purple-700 text-xs font-bold px-2.5 py-1 rounded-md">
                        ${book.grade}
                    </span>
                </div>
                <h4 class="font-bold text-slate-900 mb-1 line-clamp-1">${book.title}</h4>
                <p class="text-xs text-slate-500 mb-3 flex items-center gap-1">
                    📁 <span>${book.fileName}</span> (${book.fileSize})
                </p>
            </div>
            <div class="flex items-center justify-between border-t border-slate-200 pt-3 mt-2 text-xs text-slate-400">
                <span>Dimuat naik: ${book.uploadDate}</span>
                <button onclick="deleteTextbook(${book.id})" class="text-red-500 hover:text-red-700 font-medium hover:bg-red-50 p-1.5 rounded-lg transition">
                    Padam
                </button>
            </div>
        `;
        container.appendChild(card);
    });
}

function deleteTextbook(id) {
    if (!confirm("Anda pasti mahu memadam buku teks ini?")) return;

    const appData = getAppData();
    appData.textbooks = appData.textbooks.filter(item => item.id !== id);
    
    saveAppData(appData);
    renderTextbooks();
    updateDashboardStats();
    showNotification("Buku teks dipadam.");
}

/* =========================
   DASHBOARD STATS UPDATE
========================= */

function updateDashboardStats() {
    const appData = typeof getAppData === 'function' ? getAppData() : {};

    // 1. Kemas kini Statistik Jadual Waktu
    const ttCount = appData.timetable ? appData.timetable.length : 0;
    const ttCountEl = document.getElementById('stat-timetable-count');
    const ttBadgeEl = document.getElementById('stat-timetable-badge');

    if (ttCountEl && ttBadgeEl) {
        if (ttCount > 0) {
            ttCountEl.innerText = `${ttCount} Sesi`;
            ttBadgeEl.innerText = "Aktif";
            ttBadgeEl.className = "text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-700";
        } else {
            ttCountEl.innerText = "Belum Diisi";
            ttBadgeEl.innerText = "Belum";
            ttBadgeEl.className = "text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-700";
        }
    }

    // 2. Kemas kini Statistik Buku Teks
    const tbCount = appData.textbooks ? appData.textbooks.length : 0;
    const tbCountEl = document.getElementById('stat-textbook-count');
    const tbBadgeEl = document.getElementById('stat-textbook-badge');

    if (tbCountEl && tbBadgeEl) {
        if (tbCount > 0) {
            tbCountEl.innerText = `${tbCount} Buku`;
            tbBadgeEl.innerText = "Ada";
            tbBadgeEl.className = "text-xs font-bold px-3 py-1 rounded-full bg-purple-100 text-purple-700";
        } else {
            tbCountEl.innerText = "0 Buku";
            tbBadgeEl.innerText = "Tiada";
            tbBadgeEl.className = "text-xs font-bold px-3 py-1 rounded-full bg-red-100 text-red-700";
        }
    }

    // 3. Kemas kini Statistik Rekod RPH (Membaca appData.savedRPHs)
    const rphList = appData.savedRPHs || [];
    const rphCount = rphList.length;
    const rphCountEl = document.getElementById('stat-records-count');
    const rphBadgeEl = document.getElementById('stat-records-badge');

    if (rphCountEl && rphBadgeEl) {
        if (rphCount > 0) {
            rphCountEl.innerText = `${rphCount} RPH`;
            rphBadgeEl.innerText = "Aktif";
            rphBadgeEl.className = "text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-700";
        } else {
            rphCountEl.innerText = "0 RPH";
            rphBadgeEl.innerText = "Tiada";
            rphBadgeEl.className = "text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-600";
        }
    }
}

/* =========================
   MODULE v0.4: RPH GENERATOR
========================= */

function initializeGenerator() {
    const form = document.getElementById('form-generate-rph');
    if (form) {
        form.addEventListener('submit', handleGenerateRPH);
    }
    // Set tarikh hari ini secara lalai
    const dateInput = document.getElementById('gen-date');
    if (dateInput && !dateInput.value) {
        dateInput.valueToDate = new Date();
        dateInput.value = new Date().toISOString().split('T')[0];
    }
}

function populateGeneratorDropdowns() {
    const appData = getAppData();
    
    // 1. Isi Dropdown Jadual Waktu
    const ttSelect = document.getElementById('gen-timetable-id');
    if (ttSelect) {
        ttSelect.innerHTML = '<option value="">-- Sila Pilih Kelas --</option>';
        if (appData.timetable && appData.timetable.length > 0) {
            appData.timetable.forEach(item => {
                const opt = document.createElement('option');
                opt.value = item.id;
                opt.innerText = `${item.hari} (${item.masaMula}-${item.masaTamat}) - ${item.subjek} [${item.kelas}]`;
                ttSelect.appendChild(opt);
            });
        }
    }

    // 2. Isi Dropdown Buku Teks
    const tbSelect = document.getElementById('gen-textbook-id');
    if (tbSelect) {
        tbSelect.innerHTML = '<option value="">-- Sila Pilih Buku Teks --</option>';
        if (appData.textbooks && appData.textbooks.length > 0) {
            appData.textbooks.forEach(item => {
                const opt = document.createElement('option');
                opt.value = item.id;
                opt.innerText = `${item.title} (${item.grade})`;
                tbSelect.appendChild(opt);
            });
        }
    }
}

/* =========================================================
   MODULE v0.5: GEMINI AI INTEGRATION (MULTI API KEY SUPPORT)
========================= */

// 1. Inisialisasi Halaman Tetapan API Key
function initializeSettings() {
    loadApiKeysUI();
}

// 2. Muat Paparan Senarai API Key pada Halaman Tetapan
function loadApiKeysUI() {
    const textarea = document.getElementById('setting-api-keys');
    if (!textarea) return;

    const appData = getAppData();
    
    // Migration: Sokong data simpanan lama (apiKey tunggal) atau data baharu (array apiKeys)
    let keys = appData.apiKeys || [];
    if (keys.length === 0 && appData.apiKey) {
        keys = [appData.apiKey];
        appData.apiKeys = keys;
        saveAppData(appData);
    }

    textarea.value = keys.join('\n');
    updateApiKeyUICount();
}

// 3. Simpan Senarai API Key (Dipanggil dari HTML / Form Submit)
function saveApiKeys() {
    const textarea = document.getElementById('setting-api-keys');
    if (!textarea) return;

    // Bariskan input, buang ruang kosong dan ambil key berpanjang > 0
    const keys = textarea.value
        .split('\n')
        .map(k => k.trim())
        .filter(k => k.length > 0);

    if (keys.length === 0) {
        if (typeof showNotification === 'function') {
            showNotification("Sila masukkan sekurang-kurangnya 1 API Key!", "error");
        } else {
            alert("Sila masukkan sekurang-kurangnya 1 API Key!");
        }
        return;
    }

    const appData = getAppData();
    appData.apiKeys = keys;
    appData.activeKeyIndex = 0; // Reset penunjuk ke Key pertama
    saveAppData(appData);

    updateApiKeyUICount();
    if (typeof showNotification === 'function') {
        showNotification(`🎉 ${keys.length} API Key berjaya disimpan!`);
    } else {
        alert(`${keys.length} API Key berjaya disimpan!`);
    }
}
window.saveApiKeys = saveApiKeys;

// 4. Kemaskini Lencana Bilangan Key
function updateApiKeyUICount() {
    const countBadge = document.getElementById('api-key-count');
    if (!countBadge) return;
    
    const appData = getAppData();
    const keys = appData.apiKeys || (appData.apiKey ? [appData.apiKey] : []);
    countBadge.innerText = `${keys.length} API Key Disimpan`;
}

// 5. Dapatkan API Key Semasa yang Aktif
function getActiveApiKey() {
    const appData = getAppData();
    const keys = appData.apiKeys || (appData.apiKey ? [appData.apiKey] : []);

    if (keys.length === 0) return null;

    let currentIndex = appData.activeKeyIndex || 0;
    if (currentIndex >= keys.length) currentIndex = 0;

    return keys[currentIndex];
}

// 6. Tukar ke API Key Seterusnya Secara Automatika (Jika Had Rate-Limit 429 Dicapai)
function rotateToNextApiKey() {
    const appData = getAppData();
    const keys = appData.apiKeys || (appData.apiKey ? [appData.apiKey] : []);

    if (keys.length <= 1) return getActiveApiKey();

    let nextIndex = (appData.activeKeyIndex || 0) + 1;
    if (nextIndex >= keys.length) {
        nextIndex = 0; // Pusing semula ke Key pertama
    }

    appData.activeKeyIndex = nextIndex;
    saveAppData(appData);

    console.warn(`🔄 Had kuota dicapai. API Key ditukar secara automatik ke Key #${nextIndex + 1}`);
    return keys[nextIndex];
}

async function handleGenerateRPH(e) {
    e.preventDefault();

    const appData = getAppData();
    const apiKey = appData.apiKey?.trim();

    // Semak jika API Key wujud
    if (!apiKey) {
        alert("Sila masukkan Gemini API Key di halaman 'Tetapan' terlebih dahulu!");
        changePage('settings');
        return;
    }

    const dateVal = document.getElementById('gen-date')?.value;
    const ttId = document.getElementById('gen-timetable-id')?.value;
    const tbId = document.getElementById('gen-textbook-id')?.value;
    const topicVal = document.getElementById('gen-topic')?.value;
    const levelVal = document.getElementById('gen-level')?.value;

    const selectedTT = appData.timetable?.find(item => item.id == ttId);
    const selectedTB = appData.textbooks?.find(item => item.id == tbId);

    if (!selectedTT || !selectedTB) {
        showNotification("Sila pilih Sesi Kelas dan Buku Teks!");
        return;
    }

    const btnSubmit = e.target.querySelector('button[type="submit"]');
    const originalBtnText = btnSubmit.innerHTML;

    try {
        btnSubmit.disabled = true;
        btnSubmit.innerHTML = `<span>⏳</span> AI sedang menjana RPH...`;

// 1. Pengesanan Bahasa Secara Dinamik
        const subjekLower = (selectedTT.subjek || "").toLowerCase();
        const isEnglish = /english|inggeris/i.test(subjekLower);
        
        // Tambah regex untuk mengesan subjek agama/arab (termasuk typo 'rab' anda)
        const isJawi = /arab|rab|jawi|islam|quran|hadis/i.test(subjekLower); 

        let targetLanguage = "Bahasa Melayu sepenuhnya (tulisan Rumi)";
        if (isEnglish) {
            targetLanguage = "Bahasa Inggeris sepenuhnya";
        } else if (isJawi) {
            targetLanguage = "TULISAN JAWI sepenuhnya. Dilarang sama sekali menggunakan tulisan Rumi/Latin";
        }

        // 2. Prompt Ringkas & Padat (Disesuaikan untuk Penjimatan Ruang Cetak)
        const prompt = `
Sila bertindak sebagai pakar pedagogi dan kurikulum sekolah di Malaysia (KPM).
Hasilkan Rancangan Pengajaran Harian (RPH) yang ringkas, padat, dan terus kepada sasaran mengikut maklumat berikut:

- Subjek: ${selectedTT.subjek}
- Kelas / Tingkatan: ${selectedTT.kelas}
- Tajuk / Muka Surat Buku Teks: ${topicVal} (${selectedTB.title})
- Aras Murid: ${levelVal}

PERATURAN UTAMA:
1. BAHASA: Wajib hasilkan SELURUH kandungan RPH dalam ${targetLanguage}.
2. FORMAT RINGKAS & PADAT (PENTING UNTUK CETAKAN):
   - "utama" (Aktiviti Utama) MESTI diringkaskan kepada 3 atau 4 nombor sahaja.
   - DILARANG gunakan sub-bullet (a, b, c) atau dialog/soalan contoh yang panjang.
   - Masukkan elemen Pembezaan murid dan PAK-21 secara terus dalam kurungan [...] di hujung langkah berkaitan.
3. FORMAT OUTPUT: Kembalikan jawapan strictly dalam JSON SAHAJA dengan struktur berikut:
{
  "objectives": "2 objektif pembelajaran yang spesifik dan boleh diukur",
  "emk": "Elemen Merentas Kurikulum yang sesuai",
  "bbb": "Bahan Bantu Belajar yang bersesuaian",
  "induksi": "Set Induksi ringkas (5 minit)",
  "utama": "Langkah Aktiviti Utama (Maksimum 3-4 poin padat, tiada sub-bullet)",
  "penutup": "Aktiviti Penutup ringkas (5 minit)",
  "refleksi": "Ayat templat refleksi/impak PdP"
}
`;

        // SENARAI MODEL UNTUK DICUBA SECARA AUTOMATIK
        const modelsToTry = [
            "gemini-1.5-flash-latest",
            "gemini-1.5-flash-8b",
            "gemini-2.0-flash",
            "gemini-2.5-flash"
        ];

        let response = null;
        let lastErrorMsg = "";

        // Cuba setiap model satu per satu
        for (const modelName of modelsToTry) {
            console.log(`Mencuba menjana RPH menggunakan model: ${modelName}...`);
            try {
		const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: prompt }] }],
                        generationConfig: {
                            responseMimeType: "application/json"
                        }
                    })
                });

                if (res.ok) {
                    response = res;
                    console.log(`Berjaya dijana menggunakan model: ${modelName}`);
                    break; 
                } else {
                    const errData = await res.json().catch(() => ({}));
                    lastErrorMsg = errData.error?.message || `Status ${res.status}`;
                    console.warn(`Model ${modelName} gagal: ${lastErrorMsg}`);
                }
            } catch (err) {
                lastErrorMsg = err.message;
            }
        }

        // Jika semua model gagal
        if (!response) {
            throw new Error(`Semua model AI sibuk atau kuota habis. Mesej Ralat: ${lastErrorMsg}`);
        }

        const data = await response.json();
        let rawText = data.candidates[0].content.parts[0].text;
        
        // Pembersihan tambahan jika ada markdown
        rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
        const aiResult = JSON.parse(rawText);

        // ISI DATA HASIL AI KE DALAM PAPARAN RPH
        document.getElementById('rph-out-title').innerText = `RPH: ${selectedTT.subjek} (${selectedTT.kelas})`;
        document.getElementById('rph-out-meta').innerText = `Tarikh: ${dateVal} | Masa: ${selectedTT.masaMula} - ${selectedTT.masaTamat}`;
        document.getElementById('rph-out-sub').innerText = `Subjek: ${selectedTT.subjek} | Kelas: ${selectedTT.kelas} | Rujukan: ${selectedTB.title}`;

        document.getElementById('rph-edit-objectives').value = formatAiField(aiResult.objectives);
        document.getElementById('rph-edit-emk').value = formatAiField(aiResult.emk);
        document.getElementById('rph-edit-bbb').value = formatAiField(aiResult.bbb);
        document.getElementById('rph-edit-induksi').value = formatAiField(aiResult.induksi);
        document.getElementById('rph-edit-utama').value = formatAiField(aiResult.utama);
        document.getElementById('rph-edit-penutup').value = formatAiField(aiResult.penutup);
        document.getElementById('rph-edit-refleksi').value = formatAiField(aiResult.refleksi);

        const resultContainer = document.getElementById('rph-result-container');
        if (resultContainer) {
            resultContainer.classList.remove('hidden');
            resultContainer.scrollIntoView({ behavior: 'smooth' });
        }

        showNotification("✨ RPH berjaya dijana oleh AI!");

    } catch (error) {
        console.error("AI Error:", error);
        alert(`Gagal menjana RPH: ${error.message}`);
    } finally {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = originalBtnText;
    }
}

/* =========================
   HELPER FORMATTER AI
========================= */
function formatAiField(field) {
    if (!field) return "";
    
    // Jika sudah berbentuk String biasa
    if (typeof field === "string") return field;
    
    // Jika berbentuk Array / Senarai
    if (Array.isArray(field)) {
        return field.map((item, index) => {
            if (typeof item === "object" && item !== null) {
                const val = item.description || item.text || item.activity || item.langkah || item.detail || Object.values(item).join(" - ");
                return `${index + 1}. ${val}`;
            }
            return `${index + 1}. ${item}`;
        }).join("\n"); // Menggunakan single newline supaya lebih padat
    }
    
    // Jika berbentuk Objek tunggal
    if (typeof field === "object") {
        return Object.values(field).join("\n");
    }
    
    return String(field);
}

/* =========================
   FUNGSI SIMPAN RPH (SAVE)
========================= */
function saveCurrentRPH() {
    const appData = getAppData();

    // Ambil data terkini daripada borang RPH
    const rphTitle = document.getElementById('rph-out-title')?.innerText || "RPH";
    const rphMeta = document.getElementById('rph-out-meta')?.innerText || "";
    const rphSub = document.getElementById('rph-out-sub')?.innerText || "";

    const newRPH = {
        id: Date.now(),
        date: document.getElementById('gen-date')?.value || new Date().toISOString().split('T')[0],
        title: rphTitle,
        meta: rphMeta,
        sub: rphSub,
        objectives: document.getElementById('rph-edit-objectives')?.value || "",
        emk: document.getElementById('rph-edit-emk')?.value || "",
        bbb: document.getElementById('rph-edit-bbb')?.value || "",
        induksi: document.getElementById('rph-edit-induksi')?.value || "",
        utama: document.getElementById('rph-edit-utama')?.value || "",
        penutup: document.getElementById('rph-edit-penutup')?.value || "",
        refleksi: document.getElementById('rph-edit-refleksi')?.value || "",
        createdAt: new Date().toLocaleString('ms-MY')
    };

    // Inisialisasi senarai savedRPHs jika belum wujud
    if (!appData.savedRPHs) {
        appData.savedRPHs = [];
    }

    // Tambah RPH baharu ke dalam senarai
    appData.savedRPHs.unshift(newRPH);
    
    // Simpan ke Local Storage
    saveAppData(appData);

    // Kemas kini statistik dashboard jika ada
    if (typeof updateDashboardStats === 'function') {
        updateDashboardStats();
    }

    showNotification("💾 RPH berjaya disimpan ke dalam rekod simpanan!");
}

/* =========================
   PENGURUSAN REKOD RPH
========================= */

function renderSavedRPHs() {
    const appData = getAppData();
    const container = document.getElementById('saved-rph-list');
    if (!container) return;

    const records = appData.savedRPHs || [];

    // Jika belum ada rekod
    if (records.length === 0) {
        container.innerHTML = `
            <div class="col-span-full text-center py-12 text-slate-400">
                <span class="text-4xl block mb-2">📁</span>
                <p class="font-medium">Belum ada RPH yang disimpan.</p>
                <p class="text-xs mt-1">Jana RPH baharu dan tekan 'Simpan RPH' untuk melihatnya di sini.</p>
            </div>
        `;
        return;
    }

    // Paparkan kad bagi setiap RPH tersimpan
    container.innerHTML = records.map(item => `
        <div class="bg-slate-50 border border-slate-200 rounded-2xl p-5 hover:shadow-md transition flex flex-col justify-between">
            <div>
                <div class="flex justify-between items-start mb-2">
                    <span class="bg-emerald-100 text-emerald-800 text-xs font-extrabold px-2.5 py-1 rounded-md">${item.date}</span>
                    <span class="text-xs text-slate-400">${item.createdAt || ''}</span>
                </div>
                <h4 class="font-bold text-slate-800 text-lg mb-1">${item.title}</h4>
                <p class="text-xs text-slate-500 mb-4 line-clamp-2">${item.sub || item.meta}</p>
            </div>
            
            <div class="flex items-center gap-2 pt-3 border-t border-slate-200">
                <button onclick="viewSavedRPH(${item.id})" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2.5 px-3 rounded-xl transition text-center flex items-center justify-center gap-1">
                    👁️ Buka / Cetak
                </button>
                <button onclick="deleteSavedRPH(${item.id})" class="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-bold py-2.5 px-3 rounded-xl transition">
                    🗑️
                </button>
            </div>
        </div>
    `).join('');
}

// Buka RPH yang dipilih ke dalam paparan cetak/edit
function viewSavedRPH(id) {
    const appData = getAppData();
    const item = appData.savedRPHs?.find(r => r.id === id);
    if (!item) return;

    // Tukar ke halaman generator
    changePage('generator');

    // Isikan data RPH tersimpan ke dalam paparan
    document.getElementById('rph-out-title').innerText = item.title;
    document.getElementById('rph-out-meta').innerText = item.meta;
    document.getElementById('rph-out-sub').innerText = item.sub;

    document.getElementById('rph-edit-objectives').value = item.objectives || "";
    document.getElementById('rph-edit-emk').value = item.emk || "";
    document.getElementById('rph-edit-bbb').value = item.bbb || "";
    document.getElementById('rph-edit-induksi').value = item.induksi || "";
    document.getElementById('rph-edit-utama').value = item.utama || "";
    document.getElementById('rph-edit-penutup').value = item.penutup || "";
    document.getElementById('rph-edit-refleksi').value = item.refleksi || "";

    // Paparkan kawasan RPH
    const resultContainer = document.getElementById('rph-result-container');
    if (resultContainer) {
        resultContainer.classList.remove('hidden');
        resultContainer.scrollIntoView({ behavior: 'smooth' });
    }

    showNotification("Memuatkan RPH tersimpan...");
}

// Padam RPH daripada rekod
function deleteSavedRPH(id) {
    if (!confirm("Adakah anda pasti mahu memadam RPH ini daripada rekod simpanan?")) return;

    const appData = getAppData();
    appData.savedRPHs = (appData.savedRPHs || []).filter(r => r.id !== id);
    saveAppData(appData);

    renderSavedRPHs();
    if (typeof updateDashboardStats === 'function') updateDashboardStats();
    showNotification("RPH berjaya dipadam!");
}

// Fungsi Cari & Papar RPH Mengikut Julat Tarikh
function filterAndPreviewRPH() {
    const startDate = document.getElementById('print-start-date').value;
    const endDate = document.getElementById('print-end-date').value;

    if (!startDate || !endDate) {
        alert("Sila pilih Tarikh Mula dan Tarikh Akhir!");
        return;
    }

    const appData = typeof getAppData === 'function' ? getAppData() : {};
    const allRPH = appData.savedRPHs || [];

    // Tapis RPH berdasarkan julat tarikh (Format: YYYY-MM-DD)
    const filtered = allRPH.filter(item => item.date >= startDate && item.date <= endDate);

    const container = document.getElementById('printable-rph-list');
    const actionBar = document.getElementById('print-action-bar');
    const countText = document.getElementById('print-count-text');

    container.innerHTML = ""; // Kosongkan paparan lama

    if (filtered.length === 0) {
        actionBar.classList.add('hidden');
        container.innerHTML = `
            <div class="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-500 no-print">
                Tiada rekod RPH dijumpai pada julat tarikh tersebut.
            </div>`;
        return;
    }

    // Paparkan Butang Cetak & Jumlah
    actionBar.classList.remove('hidden');
    countText.innerText = `Dijumpai ${filtered.length} rekod RPH untuk dicetak.`;

    // Bina paparan RPH
    filtered.forEach((rph, index) => {
        const rphCard = document.createElement('div');
        rphCard.className = "rph-print-card bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4";
        
        rphCard.innerHTML = `
            <div class="border-b pb-3 mb-4">
                <h2 class="text-xl font-bold text-slate-800">${rph.title || 'RANCANGAN PENGAJARAN HARIAN'}</h2>
                <p class="text-xs text-slate-500 mt-1">${rph.meta || ''} | ${rph.sub || ''}</p>
            </div>
            
            <div class="grid grid-cols-1 gap-3 text-sm">
                <div><strong>Objektif Pembelajaran:</strong><p class="whitespace-pre-line text-slate-700 mt-1">${rph.objectives || '-'}</p></div>
                <div><strong>Elemen Merentas Kurikulum (EMK):</strong><p class="whitespace-pre-line text-slate-700 mt-1">${rph.emk || '-'}</p></div>
                <div><strong>Bahan Bantu Belajar (BBB):</strong><p class="whitespace-pre-line text-slate-700 mt-1">${rph.bbb || '-'}</p></div>
                <hr class="my-2 border-slate-200">
                <div><strong>Set Induksi:</strong><p class="whitespace-pre-line text-slate-700 mt-1">${rph.induksi || '-'}</p></div>
                <div><strong>Aktiviti Utama:</strong><p class="whitespace-pre-line text-slate-700 mt-1">${rph.utama || '-'}</p></div>
                <div><strong>Penutup:</strong><p class="whitespace-pre-line text-slate-700 mt-1">${rph.penutup || '-'}</p></div>
                <hr class="my-2 border-slate-200">
                <div><strong>Refleksi:</strong><p class="whitespace-pre-line text-slate-700 mt-1">${rph.refleksi || '-'}</p></div>
            </div>
        `;
        container.appendChild(rphCard);
    });
}

// 1. Buka Modal Auto-Refleksi
function openAutoRefleksiModal() {
  const appData = typeof getAppData === 'function' ? getAppData() : {};
  const allRPH = appData.savedRPHs || [];

  const startDate = document.getElementById('print-start-date').value;
  const endDate = document.getElementById('print-end-date').value;

// TAPIS: Semak julat tarikh DAN semak sama ada refleksi masih berbentuk TEMPLAT
  const filteredRPH = allRPH.filter(item => {
    const inDateRange = (startDate && endDate) 
      ? (item.date >= startDate && item.date <= endDate) 
      : true;

    const text = item.refleksi || '';

    // Semak sama ada refleksi masih templat ([...], ____, atau kosong)
    const isStillTemplate = !text || 
                            text.trim() === '' || 
                            text.trim() === '-' ||
                            text.includes('[') || 
                            text.includes(']') ||
                            text.includes('_'); // <--- Mengesan garisan ____

    return inDateRange && isStillTemplate;
  });

  const container = document.getElementById('class-student-inputs');
  container.innerHTML = '';

  // Jika semua RPH sudah siap diisi refleksi
  if (filteredRPH.length === 0) {
    container.innerHTML = `
      <div class="text-center py-6">
        <p class="text-sm font-semibold text-slate-700">🎉 Semua RPH Sudah Dijana Refleksi!</p>
        <p class="text-xs text-slate-400 mt-1">Tiada RPH ber-templat [ ... ] ditemui untuk julat tarikh yang dipilih.</p>
      </div>
    `;
    document.getElementById('modal-auto-refleksi').classList.remove('hidden');
    return;
  }

  const savedCounts = JSON.parse(localStorage.getItem('classStudentCounts') || '{}');

  filteredRPH.forEach((rph, index) => {
    const className = rph.sub || rph.class || rph.subject || rph.title || `RPH #${index + 1}`;
    const metaInfo = rph.meta || `Tarikh: ${rph.date || '-'}`;
    
    const defaultCount = savedCounts[className] || 20;
    const rphId = rph.id || index;

    container.innerHTML += `
      <div class="flex items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
        <div class="flex-1 min-w-0 pr-2">
          <p class="font-bold text-slate-800 text-sm truncate">📚 ${className}</p>
          <p class="text-xs text-slate-500 truncate mt-0.5">${metaInfo}</p>
        </div>
        <div class="flex items-center gap-2">
          <input type="number" min="1" max="60" value="${defaultCount}" 
            data-id="${rphId}"
            data-index="${index}" 
            data-class="${className}" 
            class="class-student-count w-20 border border-slate-300 rounded-xl p-2 text-center text-sm font-bold bg-white focus:ring-2 focus:ring-amber-500 outline-none" />
          <span class="text-xs font-semibold text-slate-500">murid</span>
        </div>
      </div>
    `;
  });

  document.getElementById('modal-auto-refleksi').classList.remove('hidden');
}

// 2. Tutup Modal
function closeAutoRefleksiModal() {
  document.getElementById('modal-auto-refleksi').classList.add('hidden');
}

// 3. Proses Jana Refleksi Pukal (Membenarkan Pengantian Ayat Templat Garis Kosong)
function applyAutoReflections() {
  const startDate = document.getElementById('print-start-date').value;
  const endDate = document.getElementById('print-end-date').value;

  if (!startDate || !endDate) {
    alert("Sila pilih Tarikh Mula dan Tarikh Akhir pada borang carian terlebih dahulu!");
    closeAutoRefleksiModal();
    return;
  }

  const inputs = document.querySelectorAll('.class-student-count');
  const classStudentCounts = {};
  
  inputs.forEach(input => {
    classStudentCounts[input.dataset.class] = parseInt(input.value) || 20;
  });

  // Simpan tetapan bilangan murid untuk kegunaan akan datang
  localStorage.setItem('classStudentCounts', JSON.stringify(classStudentCounts));

  const appData = typeof getAppData === 'function' ? getAppData() : {};
  let allRPH = appData.savedRPHs || [];
  let updatedCount = 0;

  allRPH.forEach(rph => {
    if (rph.date >= startDate && rph.date <= endDate) {
      
      // SEMAKAN BAHARU: Semak sama ada kosong, "-", ATAU mengandungi garisan "____"
      const currentRefleksi = rph.refleksi || '';
      const isRefleksiKosong = 
        !rph.refleksi || 
        currentRefleksi.trim() === '' || 
        currentRefleksi === '-' || 
        currentRefleksi.includes('____') || 
        currentRefleksi.includes('out of');

      if (isRefleksiKosong) {
        
        const className = rph.sub || rph.class || rph.subject || rph.title || 'Kelas Umum';
        const total = classStudentCounts[className] || 20;
        
        // Kira murid capai objektif (75% - 100%)
        const minAchieved = Math.ceil(total * 0.75); 
        const achieved = Math.floor(Math.random() * (total - minAchieved + 1)) + minAchieved;

        // BINA AYAT REFLEKSI BAHARU DENGAN NOMBOR
        rph.refleksi = `${achieved} out of ${total} students achieved the learning objectives and were given reinforcement exercises. Students who did not achieve the learning objectives will be given remedial exercises.`;
        
        updatedCount++;
      }
    }
  });

  // Simpan semula rekod RPH yang telah dikemas kini
  if (typeof saveAppData === 'function') {
    saveAppData(appData);
  } else {
    localStorage.setItem('rphAppData', JSON.stringify(appData));
  }

  closeAutoRefleksiModal();

  if (updatedCount > 0) {
    alert(`⚡ Berjaya mengisi refleksi automatik untuk ${updatedCount} rekod RPH!`);
    filterAndPreviewRPH(); // Kemaskini paparan di skrin terus
  } else {
    alert("⚠️ Tiada RPH dijumpai dalam julat tarikh tersebut.");
  }
}

/* ==========================================================
   1. FUNGSI CETAK TUNGGAL (CETAK / SIMPAN PDF DARI JANA RPH)
   ========================================================== */
function printRPH() {
    // 1. Ambil nilai teks daripada elemen paparan & textarea
    const title = document.getElementById('rph-out-title')?.innerText || 'RANCANGAN PENGAJARAN HARIAN';
    const meta = document.getElementById('rph-out-meta')?.innerText || '';
    const sub = document.getElementById('rph-out-sub')?.innerText || '';

    const objectives = document.getElementById('rph-edit-objectives')?.value || '';
    const emk = document.getElementById('rph-edit-emk')?.value || '';
    const bbb = document.getElementById('rph-edit-bbb')?.value || '';
    const induksi = document.getElementById('rph-edit-induksi')?.value || '';
    const utama = document.getElementById('rph-edit-utama')?.value || '';
    const penutup = document.getElementById('rph-edit-penutup')?.value || '';
    const refleksi = document.getElementById('rph-edit-refleksi')?.value || '';

    // 2. Buka tetingkap cetakan khas yang bersih
    const printWindow = window.open('', '_blank', 'width=950,height=800');

    // 3. Jana HTML bersih tanpa tag <textarea> untuk cetakan sempurna
    printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="ms">
        <head>
            <meta charset="UTF-8">
            <title>${title}</title>
            <style>
                @page { 
                    size: A4 portrait; 
                    margin: 10mm 12mm; 
                }
                body { 
                    font-family: Arial, Helvetica, sans-serif; 
                    color: #000; 
                    font-size: 10pt; 
                    line-height: 1.4; 
                    margin: 0; 
                    padding: 0; 
                    background: #fff;
                }
                .header { 
                    border-bottom: 2px solid #000; 
                    padding-bottom: 6px; 
                    margin-bottom: 12px; 
                }
                .header h2 { 
                    margin: 0 0 4px 0; 
                    font-size: 14pt; 
                    font-weight: bold; 
                }
                .header p { 
                    margin: 0; 
                    font-size: 9pt; 
                    color: #333; 
                }
                .grid-2 { 
                    display: flex; 
                    gap: 10px; 
                    margin-bottom: 8px; 
                }
                .col { 
                    flex: 1; 
                }
                .card { 
                    border: 1px solid #cbd5e1; 
                    border-radius: 6px; 
                    padding: 8px 10px; 
                    margin-bottom: 8px; 
                    break-inside: auto; 
                    page-break-inside: auto; 
                }
                .card-title { 
                    font-weight: bold; 
                    font-size: 9pt; 
                    text-transform: uppercase; 
                    color: #1e293b; 
                    margin-bottom: 4px; 
                    border-bottom: 1px solid #e2e8f0; 
                    padding-bottom: 2px; 
                }
                .card-body { 
                    font-size: 9.5pt; 
                    white-space: pre-wrap; 
                    word-break: break-word; 
                }
            </style>
        </head>
        <body>
            <div class="header">
                <h2>${title}</h2>
                <p>${meta} &nbsp;|&nbsp; ${sub}</p>
            </div>

            <div class="card">
                <div class="card-title">🎯 Objektif Pembelajaran</div>
                <div class="card-body">${objectives}</div>
            </div>

            <div class="grid-2">
                <div class="col card">
                    <div class="card-title">💡 Elemen Merentas Kurikulum (EMK)</div>
                    <div class="card-body">${emk}</div>
                </div>
                <div class="col card">
                    <div class="card-title">📦 Bahan Bantu Belajar (BBB)</div>
                    <div class="card-body">${bbb}</div>
                </div>
            </div>

            <div class="card">
                <div class="card-title">🚀 Set Induksi (5 Minit)</div>
                <div class="card-body">${induksi}</div>
            </div>

            <div class="card">
                <div class="card-title">📘 Aktiviti Utama</div>
                <div class="card-body">${utama}</div>
            </div>

            <div class="card">
                <div class="card-title">🏁 Penutup (5 Minit)</div>
                <div class="card-body">${penutup}</div>
            </div>

            <div class="card">
                <div class="card-title">📝 Refleksi / Impak PdP</div>
                <div class="card-body">${refleksi}</div>
            </div>

            <script>
                setTimeout(function() {
                    window.print();
                    window.close();
                }, 300);
            </script>
        </body>
        </html>
    `);

    printWindow.document.close();
}


/* ==========================================================
   2. FUNGSI CETAK PUKAL (MENGASINGKAN RPH DARIPADA UI SISTEM)
   ========================================================== */
function cetakDokumenRPH() {
  const container = document.getElementById('printable-rph-list');
  
  if (!container || !container.innerHTML.trim()) {
    alert("⚠️ Tiada rekod RPH untuk dicetak. Sila tekan 'Cari & Papar RPH' dahulu!");
    return;
  }

  // 1. Klip (Clone) kontena untuk mengelakkan gangguan pada paparan skrin asal
  const clone = container.cloneNode(true);
  const origTextareas = container.querySelectorAll('textarea');
  const clonedTextareas = clone.querySelectorAll('textarea');

  // 2. Tukar semua <textarea> kepada <div> tulen supaya tidak tertolak ke Muka Surat 2
  clonedTextareas.forEach((ta, idx) => {
    const val = origTextareas[idx] ? origTextareas[idx].value : ta.value;
    const div = document.createElement('div');
    div.className = 'whitespace-pre-wrap text-sm text-slate-800 leading-relaxed';
    div.innerText = val;
    ta.parentNode.replaceChild(div, ta);
  });

  // 3. Buka tetingkap cetakan baharu
  const printWindow = window.open('', '_blank', 'width=950,height=800');
  
  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="ms">
    <head>
      <meta charset="UTF-8">
      <title>Cetak Dokumen RPH Pukal</title>
      <script src="https://cdn.tailwindcss.com"></script>
      <style>
        @page { 
          size: A4 portrait; 
          margin: 10mm 12mm; 
        }
        @media print {
          body { 
            padding: 0 !important; 
            background: #ffffff !important; 
          }
          .rph-print-card {
            page-break-after: always !important;
            break-after: page !important;
            break-inside: auto !important;
            box-shadow: none !important;
            border: 1px solid #cbd5e1 !important;
            margin-bottom: 0 !important;
          }
          /* Elakkan muka surat kosong di akhir dokumen */
          .rph-print-card:last-child {
            page-break-after: avoid !important;
            break-after: avoid !important;
          }
          .no-print { display: none !important; }
        }
        body {
          background-color: #ffffff !important;
          color: #000000 !important;
          padding: 15px;
          font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }
        .rph-print-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 0.75rem;
          padding: 1.25rem;
          margin-bottom: 1.5rem;
        }
      </style>
    </head>
    <body>
      <div class="max-w-4xl mx-auto space-y-6">
        ${clone.innerHTML}
      </div>

      <script>
        window.onload = function() {
          setTimeout(function() {
            window.print();
            window.close();
          }, 500);
        };
      </script>
    </body>
    </html>
  `);

  printWindow.document.close();
}
