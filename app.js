/* ==========================================================
   AI RPH GENERATOR
   app.js
   Version: 0.3 (Bulk Generation & Multi-Subject Integrated)

   Fungsi:
   - Kawalan aplikasi utama & navigasi
   - Kawalan menu mobile
   - Local Storage & Notifikasi Toast
   - Modul Jadual Waktu & Buku Teks
   - Modul Penjanaan RPH Pukal (2-Langkah) & API Gemini
   - Modul Rekod, Cetak Pukal & Auto-Refleksi
========================================================== */


/* =========================
   INITIALIZE APP
========================= */

document.addEventListener("DOMContentLoaded", () => {
    console.log("AI RPH Generator v0.3 started");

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

    const pages = {
        rpt: { title: "RPT Kumpulan B", subtitle: "Pengurusan RPT dan pemetaan kurikulum" },
        dashboard: { title: "Dashboard", subtitle: "AI RPH Generator" },
        timetable: { title: "Jadual Waktu", subtitle: "Urus jadual pengajaran anda" },
        textbook: { title: "Buku Teks", subtitle: "Muat naik dan analisis buku teks" },
        generator: { title: "Jana RPH", subtitle: "Hasilkan rancangan pengajaran harian secara pukal" },
        records: { title: "Rekod RPH", subtitle: "Senarai koleksi RPH yang telah anda jana dan simpan" },
        cetak: { title: "Cetak RPH", subtitle: "Pratonton dan cetak dokumen RPH" },
        settings: { title: "Tetapan", subtitle: "Konfigurasi aplikasi & API Key" }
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
            version: "0.3",
            timetable: [],
            textbooks: [],
            savedRPHs: [],
            apiKeys: [],
            settings: {}
        };

        localStorage.setItem("aiRPH", JSON.stringify(defaultData));
        console.log("Local Storage AI RPH created");
    }
}

function getAppData() {
    return JSON.parse(localStorage.getItem("aiRPH")) || { timetable: [], textbooks: [], savedRPHs: [], apiKeys: [], settings: {} };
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
   MODULE: TIMETABLE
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
    if (!appData.timetable) appData.timetable = [];
    appData.timetable.push(newEntry);
    saveAppData(appData);

    e.target.reset();
    renderTimetable();
    updateDashboardStats();
    showNotification("Jadual berjaya ditambah!");
}

function renderTimetable() {
    const container = document.getElementById('timetable-list');
    if (!container) return;

    const appData = getAppData();
    const timetableData = appData.timetable || [];

    container.innerHTML = '';

    if (timetableData.length === 0) {
        container.innerHTML = `
            <div class="col-span-full text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <p class="text-sm font-semibold text-slate-500">Tiada jadual waktu didaftarkan lagi.</p>
                <p class="text-xs text-slate-400 mt-1">Sila tambah jadual baharu menggunakan borang di atas.</p>
            </div>
        `;
        return;
    }

    const dayOrder = ['Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu', 'Ahad'];

    const groupedData = {};
    timetableData.forEach(item => {
        const hari = item.hari || 'Lain-lain';
        if (!groupedData[hari]) groupedData[hari] = [];
        groupedData[hari].push(item);
    });

    const sortedDays = Object.keys(groupedData).sort((a, b) => {
        let indexA = dayOrder.indexOf(a);
        let indexB = dayOrder.indexOf(b);
        if (indexA === -1) indexA = 99;
        if (indexB === -1) indexB = 99;
        return indexA - indexB;
    });

    sortedDays.forEach(hari => {
        const items = groupedData[hari];

        const daySection = document.createElement('div');
        daySection.className = "col-span-full space-y-3 mb-6";

        daySection.innerHTML = `
            <div class="flex items-center gap-2 border-b border-slate-200 pb-2">
                <span class="w-3 h-3 rounded-full bg-blue-600"></span>
                <h4 class="font-bold text-slate-800 text-sm md:text-base uppercase tracking-wider">
                    📅 ${hari}
                </h4>
                <span class="text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                    ${items.length} Kelas
                </span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                ${items.map(item => `
                    <div class="bg-slate-50 rounded-2xl p-4 border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-3 relative group">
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
   MODULE: TEXTBOOK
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

    e.target.reset();
    if (fileLabel) fileLabel.innerText = 'Klik atau seret fail PDF / Imej ke sini';
    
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

    // 1. Statistik Jadual Waktu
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

    // 2. Statistik Buku Teks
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

    // 3. Statistik Rekod RPH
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
   SETTINGS & API KEY MANAGEMENT
========================= */

function initializeSettings() {
    loadApiKeysUI();
}

function loadApiKeysUI() {
    const textarea = document.getElementById('setting-api-keys');
    if (!textarea) return;

    const appData = getAppData();
    let keys = appData.apiKeys || [];
    if (keys.length === 0 && appData.apiKey) {
        keys = [appData.apiKey];
        appData.apiKeys = keys;
        saveAppData(appData);
    }

    textarea.value = keys.join('\n');
    updateApiKeyUICount();
}

function saveApiKeys() {
    const textarea = document.getElementById('setting-api-keys');
    if (!textarea) return;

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
    appData.activeKeyIndex = 0;
    saveAppData(appData);

    updateApiKeyUICount();
    if (typeof showNotification === 'function') {
        showNotification(`🎉 ${keys.length} API Key berjaya disimpan!`);
    } else {
        alert(`${keys.length} API Key berjaya disimpan!`);
    }
}
window.saveApiKeys = saveApiKeys;

function updateApiKeyUICount() {
    const countBadge = document.getElementById('api-key-count');
    if (!countBadge) return;
    
    const appData = getAppData();
    const keys = appData.apiKeys || (appData.apiKey ? [appData.apiKey] : []);
    countBadge.innerText = `${keys.length} API Key Disimpan`;
}

function getActiveApiKey() {
    const appData = getAppData();
    const keys = appData.apiKeys || (appData.apiKey ? [appData.apiKey] : []);

    if (keys.length === 0) return null;

    let currentIndex = appData.activeKeyIndex || 0;
    if (currentIndex >= keys.length) currentIndex = 0;

    return keys[currentIndex];
}

function rotateToNextApiKey() {
    const appData = getAppData();
    const keys = appData.apiKeys || (appData.apiKey ? [appData.apiKey] : []);

    if (keys.length <= 1) return getActiveApiKey();

    let nextIndex = (appData.activeKeyIndex || 0) + 1;
    if (nextIndex >= keys.length) {
        nextIndex = 0;
    }

    appData.activeKeyIndex = nextIndex;
    saveAppData(appData);

    console.warn(`🔄 Had kuota dicapai. API Key ditukar secara automatik ke Key #${nextIndex + 1}`);
    return keys[nextIndex];
}


/* =========================================================
   MODULE: BULK RPH GENERATOR (TWO-STEP FLOW)
========================================================= */

function initializeGenerator() {
    // Set tarikh mula (Hari ini) dan tarikh akhir (+4 hari) secara lalai
    const startDateInput = document.getElementById('gen-start-date');
    const endDateInput = document.getElementById('gen-end-date');

    const today = new Date();
    if (startDateInput && !startDateInput.value) {
        startDateInput.value = today.toISOString().split('T')[0];
    }

    if (endDateInput && !endDateInput.value) {
        const futureDate = new Date();
        futureDate.setDate(today.getDate() + 4);
        endDateInput.value = futureDate.toISOString().split('T')[0];
    }
}

// Helper: Tukar format YYYY-MM-DD ke Nama Hari Bahasa Melayu
function getMalayDayName(dateString) {
    const date = new Date(dateString + 'T00:00:00');
    const days = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
    return days[date.getDay()];
}

// ---------------------------------------------------------
// LANGKAH 1: Semak Jadual Waktu
// ---------------------------------------------------------
function handleCheckSchedule() {
    const startDateStr = document.getElementById('gen-start-date')?.value;
    const endDateStr = document.getElementById('gen-end-date')?.value;

    if (!startDateStr || !endDateStr) {
        alert("Sila pilih Tarikh Mula dan Tarikh Akhir.");
        return;
    }

    const startDate = new Date(startDateStr + 'T00:00:00');
    const endDate = new Date(endDateStr + 'T00:00:00');

    if (startDate > endDate) {
        alert("Tarikh Mula tidak boleh melebihi Tarikh Akhir.");
        return;
    }

    const appData = getAppData();
    const timetable = appData.timetable || [];
    const textbooks = appData.textbooks || [];

    if (timetable.length === 0) {
        alert("Tiada jadual waktu didaftarkan lagi. Sila tambah jadual waktu di halaman Jadual Waktu terlebih dahulu.");
        return;
    }

    const detectedSessions = [];
    let currDate = new Date(startDate);

    while (currDate <= endDate) {
        const year = currDate.getFullYear();
        const month = String(currDate.getMonth() + 1).padStart(2, '0');
        const day = String(currDate.getDate()).padStart(2, '0');
        
        const formattedDate = `${year}-${month}-${day}`;
        const displayDate = `${day}/${month}/${year}`;
        const malayDay = getMalayDayName(formattedDate);

        const dayClasses = timetable.filter(item => item.hari === malayDay);

        dayClasses.forEach(item => {
            detectedSessions.push({
                date: formattedDate,
                displayDate: displayDate,
                hari: malayDay,
                timetableId: item.id,
                kelas: item.kelas,
                subjek: item.subjek,
                masaMula: item.masaMula,
                masaTamat: item.masaTamat
            });
        });

        currDate.setDate(currDate.getDate() + 1);
    }

    const container = document.getElementById('step2-container');
    const listEl = document.getElementById('detected-sessions-list');
    const badgeEl = document.getElementById('detected-count-badge');

    if (detectedSessions.length === 0) {
        alert("Tiada sesi kelas ditemui dalam julat tarikh tersebut mengikut jadual waktu anda.");
        if (container) container.classList.add('hidden');
        return;
    }

    if (badgeEl) badgeEl.innerText = `${detectedSessions.length} Sesi Ditemui`;

    listEl.innerHTML = '';
    detectedSessions.forEach((session, index) => {
        const card = document.createElement('div');
        card.className = "session-card bg-slate-50 border border-slate-200 rounded-2xl p-4 md:p-5 space-y-4 shadow-sm";
        card.dataset.index = index;
        card.dataset.date = session.date;
        card.dataset.displayDate = session.displayDate;
        card.dataset.hari = session.hari;
        card.dataset.kelas = session.kelas;
        card.dataset.subjek = session.subjek;
        card.dataset.masa = `${session.masaMula} - ${session.masaTamat}`;

        let tbOptions = `<option value="">-- Pilih Buku Teks --</option>`;
        textbooks.forEach(tb => {
            const title = tb.title || `Buku Teks ${tb.id}`;
            const isMatched = title.toLowerCase().includes((session.subjek || '').toLowerCase());
            tbOptions += `<option value="${tb.id}" ${isMatched ? 'selected' : ''}>${title} (${tb.grade || ''})</option>`;
        });

        card.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div class="flex items-center gap-2">
                    <span class="px-3 py-1 rounded-lg bg-blue-100 text-blue-800 font-bold text-xs">
                        📅 ${session.displayDate} (${session.hari})
                    </span>
                    <span class="px-3 py-1 rounded-lg bg-amber-100 text-amber-800 font-bold text-xs">
                        🏫 ${session.kelas}
                    </span>
                    <span class="px-3 py-1 rounded-lg bg-purple-100 text-purple-800 font-bold text-xs">
                        📚 ${session.subjek}
                    </span>
                </div>
                <span class="text-xs font-semibold text-slate-500">
                    ⏰ ${session.masaMula} - ${session.masaTamat}
                </span>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                    <label class="block text-xs font-semibold text-slate-700 mb-1">Buku Teks Rujukan</label>
                    <select class="session-textbook w-full border border-slate-200 rounded-xl p-2.5 bg-white text-xs outline-none focus:ring-2 focus:ring-blue-500">
                        ${tbOptions}
                    </select>
                </div>

                <div>
                    <label class="block text-xs font-semibold text-slate-700 mb-1">Bab / Tajuk / Muka Surat</label>
                    <input type="text" class="session-topic w-full border border-slate-200 rounded-xl p-2.5 bg-white text-xs outline-none focus:ring-2 focus:ring-blue-500" 
                        placeholder="Contoh: Bab 1: Tajuk Utama (m/s 10-15)" required />
                </div>

                <div>
                    <label class="block text-xs font-semibold text-slate-700 mb-1">Aras Murid</label>
                    <select class="session-level w-full border border-slate-200 rounded-xl p-2.5 bg-white text-xs outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="Sederhana / Pelbagai">Sederhana / Pelbagai</option>
                        <option value="Cemerlang / Tinggi">Cemerlang / Tinggi</option>
                        <option value="Pemulihan / Galakan">Pemulihan / Galakan</option>
                    </select>
                </div>
            </div>
        `;
        listEl.appendChild(card);
    });

    if (container) container.classList.remove('hidden');
    showNotification(`🔍 Selesai! ${detectedSessions.length} sesi kelas dijumpai.`);
}

// ---------------------------------------------------------
// LANGKAH 2: Jana Semua RPH Secare Pukal
// ---------------------------------------------------------
async function handleGenerateBulkRPH() {
    const cards = document.querySelectorAll('.session-card');
    if (cards.length === 0) {
        alert("Tiada sesi kelas untuk dijana.");
        return;
    }

    const sessionsToProcess = [];
    let isValid = true;

    cards.forEach((card) => {
        const date = card.dataset.date;
        const displayDate = card.dataset.displayDate;
        const hari = card.dataset.hari;
        const kelas = card.dataset.kelas;
        const subjek = card.dataset.subjek;
        const masa = card.dataset.masa;

        const textbookId = card.querySelector('.session-textbook')?.value;
        const topic = card.querySelector('.session-topic')?.value?.trim();
        const level = card.querySelector('.session-level')?.value;

        if (!topic) {
            isValid = false;
            card.querySelector('.session-topic')?.focus();
        }

        sessionsToProcess.push({
            date, displayDate, hari, kelas, subjek, masa,
            textbookId, topic, level
        });
    });

    if (!isValid) {
        alert("Sila lengkapkan ruangan 'Bab / Tajuk / Muka Surat' untuk semua sesi kelas yang disenaraikan.");
        return;
    }

    let apiKey = getActiveApiKey();
    if (!apiKey) {
        alert("Sila masukkan sekurang-kurangnya 1 Gemini API Key di halaman Tetapan terlebih dahulu!");
        changePage('settings');
        return;
    }

    const progressContainer = document.getElementById('rph-progress-container');
    const progressStatus = document.getElementById('rph-progress-status');
    const progressCount = document.getElementById('rph-progress-count');
    const progressBar = document.getElementById('rph-progress-bar');
    const progressDetail = document.getElementById('rph-progress-detail');
    const btnGenerate = document.getElementById('btn-generate-bulk');

    if (progressContainer) progressContainer.classList.remove('hidden');
    if (btnGenerate) btnGenerate.disabled = true;

    const total = sessionsToProcess.length;
    let completed = 0;
    const appData = getAppData();
    if (!appData.savedRPHs) appData.savedRPHs = [];

    for (let i = 0; i < total; i++) {
        const session = sessionsToProcess[i];
        
        if (progressStatus) progressStatus.innerText = `⏳ Menjana RPH (${i + 1}/${total}): ${session.kelas} - ${session.subjek}...`;
        if (progressCount) progressCount.innerText = `${completed} / ${total} Selesai`;
        if (progressBar) progressBar.style.width = `${Math.round((completed / total) * 100)}%`;
        if (progressDetail) progressDetail.innerText = `Tarikh: ${session.displayDate} | Tajuk: ${session.topic}`;

        try {
            const generatedContent = await generateSingleRPHWithRetry(session);
            
            const newRPH = {
                id: Date.now() + "_" + Math.random().toString(36).substr(2, 5),
                date: session.date,
                displayDate: session.displayDate,
                hari: session.hari,
                kelas: session.kelas,
                subjek: session.subjek,
                title: `RPH: ${session.subjek} (${session.kelas})`,
                meta: `Tarikh: ${session.displayDate} (${session.hari}) | Masa: ${session.masa}`,
                sub: `Subjek: ${session.subjek} | Kelas: ${session.kelas} | Tajuk: ${session.topic}`,
                objectives: generatedContent.objectives || "",
                emk: generatedContent.emk || "",
                bbb: generatedContent.bbb || "",
                induksi: generatedContent.induksi || "",
                utama: generatedContent.utama || "",
                penutup: generatedContent.penutup || "",
                refleksi: generatedContent.refleksi || "",
                createdAt: new Date().toLocaleString('ms-MY')
            };

            appData.savedRPHs.unshift(newRPH);
            saveAppData(appData);

            completed++;
            if (progressCount) progressCount.innerText = `${completed} / ${total} Selesai`;
            if (progressBar) progressBar.style.width = `${Math.round((completed / total) * 100)}%`;

        } catch (err) {
            console.error("Gagal menjana RPH untuk sesi:", session, err);
            showNotification(`Ralat menjana RPH (${session.kelas} - ${session.subjek}): ${err.message}`, "error");
        }

        if (i < total - 1) {
            await new Promise(res => setTimeout(res, 1000));
        }
    }

    if (progressStatus) progressStatus.innerText = `🎉 Penjanaan Pukal Selesai! ${completed} RPH Berjaya Dijana.`;
    if (progressBar) progressBar.style.width = `100%`;
    if (progressDetail) progressDetail.innerText = `Semua draf RPH telah disimpan ke dalam halaman Rekod RPH.`;
    if (btnGenerate) btnGenerate.disabled = false;

    updateDashboardStats();
    showNotification(`🎉 Tahniah! ${completed} Draf RPH berjaya dijana!`);
}

// ---------------------------------------------------------
// HELPER: Panggilan Gemini API dengan Auto-Rotation
// ---------------------------------------------------------
async function generateSingleRPHWithRetry(session, retryCount = 0) {
    const maxRetries = 3;
    let apiKey = getActiveApiKey();

    if (!apiKey) throw new Error("Tiada API Key yang aktif.");

    // GABUNGKAN subjek dan kelas untuk carian yang lebih tepat
    const stringPencarian = ((session.subjek || "") + " " + (session.kelas || "")).toLowerCase();

    // 1. Kesan Subjek Inggeris, Sains & Matematik (DLP), dan shortform (bi, mt, sn)
    const isEnglish = /english|inggeris|dlp|mathematics|science|matematik|sains|\bbi\b|\bmt\b|\bsn\b/i.test(stringPencarian);
    
    // 2. Kesan Subjek Agama / Jawi beserta shortform (pai, ba, tas) menggunakan word boundary (\b)
    const isJawi = /pendidikan islam|\bpai\b|bahasa arab|\bba\b|tasmik|\btas\b|jawi|\bulum\b|quran|hadis/i.test(stringPencarian); 

    let targetLanguage = "Bahasa Melayu sepenuhnya (tulisan Rumi)";
    if (isEnglish) {
        targetLanguage = "Bahasa Inggeris sepenuhnya";
    } else if (isJawi) {
        targetLanguage = "TULISAN JAWI sepenuhnya. Dilarang sama sekali menggunakan tulisan Rumi/Latin";
    }

    const prompt = `
Sila bertindak sebagai pakar pedagogi dan kurikulum sekolah di Malaysia (KPM).
Hasilkan Rancangan Pengajaran Harian (RPH) yang ringkas, padat, dan terus kepada sasaran mengikut maklumat berikut:

- Tarikh: ${session.displayDate} (${session.hari})
- Masa / Kelas: ${session.masa} | ${session.kelas}
- Subjek: ${session.subjek}
- Tajuk / Muka Surat: ${session.topic}
- Aras Murid: ${session.level}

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

    const modelsToTry = [
        "gemini-3.8-flash",
        "gemini-3.5-flash-lite"
    ];

    let lastErrorMsg = "";

    for (const modelName of modelsToTry) {
        try {
            const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { responseMimeType: "application/json" }
                })
            });

            if (res.status === 429) {
                rotateToNextApiKey();
                if (retryCount < maxRetries) {
                    await new Promise(r => setTimeout(r, 2000));
                    return await generateSingleRPHWithRetry(session, retryCount + 1);
                }
            }

            if (res.ok) {
                const data = await res.json();
                let rawText = data.candidates[0].content.parts[0].text;
                rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
                const jsonParsed = JSON.parse(rawText);

                return {
                    objectives: formatAiField(jsonParsed.objectives),
                    emk: formatAiField(jsonParsed.emk),
                    bbb: formatAiField(jsonParsed.bbb),
                    induksi: formatAiField(jsonParsed.induksi),
                    utama: formatAiField(jsonParsed.utama),
                    penutup: formatAiField(jsonParsed.penutup),
                    refleksi: formatAiField(jsonParsed.refleksi)
                };
            } else {
                const errData = await res.json().catch(() => ({}));
                lastErrorMsg = errData.error?.message || `Status ${res.status}`;
            }
        } catch (err) {
            lastErrorMsg = err.message;
        }
    }

    throw new Error(lastErrorMsg || "Gagal berkomunikasi dengan Gemini AI.");
}


/* =========================
   HELPER FORMATTER AI
========================= */
function formatAiField(field) {
    if (!field) return "";
    if (typeof field === "string") return field;
    if (Array.isArray(field)) {
        return field.map((item, index) => {
            if (typeof item === "object" && item !== null) {
                const val = item.description || item.text || item.activity || item.langkah || item.detail || Object.values(item).join(" - ");
                return `${index + 1}. ${val}`;
            }
            return `${index + 1}. ${item}`;
        }).join("\n");
    }
    if (typeof field === "object") {
        return Object.values(field).join("\n");
    }
    return String(field);
}


/* =========================
   PENGURUSAN REKOD RPH
========================= */

function renderSavedRPHs() {
    const appData = getAppData();
    const container = document.getElementById('saved-rph-list');
    if (!container) return;

    const records = appData.savedRPHs || [];

    if (records.length === 0) {
        container.innerHTML = `
            <div class="col-span-full text-center py-12 text-slate-400">
                <span class="text-4xl block mb-2">📁</span>
                <p class="font-medium">Belum ada RPH yang disimpan.</p>
                <p class="text-xs mt-1">Jana RPH baharu dan ia akan tersimpan secara automatik di sini.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = records.map(item => `
        <div class="bg-slate-50 border border-slate-200 rounded-2xl p-5 hover:shadow-md transition flex flex-col justify-between">
            <div>
                <div class="flex justify-between items-start mb-2">
                    <span class="bg-emerald-100 text-emerald-800 text-xs font-extrabold px-2.5 py-1 rounded-md">${item.date || item.displayDate}</span>
                    <span class="text-xs text-slate-400">${item.createdAt || ''}</span>
                </div>
                <h4 class="font-bold text-slate-800 text-lg mb-1">${item.title}</h4>
                <p class="text-xs text-slate-500 mb-4 line-clamp-2">${item.sub || item.meta}</p>
            </div>
            
            <div class="flex items-center gap-2 pt-3 border-t border-slate-200">
                <button onclick="viewSavedRPH('${item.id}')" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2.5 px-3 rounded-xl transition text-center flex items-center justify-center gap-1">
                    👁️ Buka / Lihat
                </button>
                <button onclick="deleteSavedRPH('${item.id}')" class="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-bold py-2.5 px-3 rounded-xl transition">
                    🗑️
                </button>
            </div>
        </div>
    `).join('');
}

function viewSavedRPH(id) {
    const appData = getAppData();
    const item = appData.savedRPHs?.find(r => r.id == id);
    if (!item) return;

    alert(`📋 ${item.title}\n\n🎯 Objektif:\n${item.objectives}\n\n📘 Aktiviti Utama:\n${item.utama}\n\n📝 Refleksi:\n${item.refleksi}`);
}

function deleteSavedRPH(id) {
    if (!confirm("Adakah anda pasti mahu memadam RPH ini daripada rekod simpanan?")) return;

    const appData = getAppData();
    appData.savedRPHs = (appData.savedRPHs || []).filter(r => r.id != id);
    saveAppData(appData);

    renderSavedRPHs();
    updateDashboardStats();
    showNotification("RPH berjaya dipadam!");
}


/* =========================
   CETAK PUKAL & AUTO REFLEKSI
========================= */

function filterAndPreviewRPH() {
    const startDate = document.getElementById('print-start-date')?.value;
    const endDate = document.getElementById('print-end-date')?.value;

    if (!startDate || !endDate) {
        alert("Sila pilih Tarikh Mula dan Tarikh Akhir!");
        return;
    }

    const appData = getAppData();
    const allRPH = appData.savedRPHs || [];

    const filtered = allRPH.filter(item => item.date >= startDate && item.date <= endDate);

    const container = document.getElementById('printable-rph-list');
    const actionBar = document.getElementById('print-action-bar');
    const countText = document.getElementById('print-count-text');

    if (!container) return;
    container.innerHTML = "";

    if (filtered.length === 0) {
        if (actionBar) actionBar.classList.add('hidden');
        container.innerHTML = `
            <div class="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-500 no-print">
                Tiada rekod RPH dijumpai pada julat tarikh tersebut.
            </div>`;
        return;
    }

    if (actionBar) actionBar.classList.remove('hidden');
    if (countText) countText.innerText = `Dijumpai ${filtered.length} rekod RPH untuk dicetak.`;

    filtered.forEach((rph) => {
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

function openAutoRefleksiModal() {
  const appData = getAppData();
  const allRPH = appData.savedRPHs || [];
  const startDate = document.getElementById('print-start-date')?.value;
  const endDate = document.getElementById('print-end-date')?.value;

  const pending = allRPH.filter(item => {
    const inDateRange = (startDate && endDate)
      ? (item.date >= startDate && item.date <= endDate)
      : true;
    const text = String(item.refleksi || '').trim();
    const isTemplate = !text || text === '-' || /\[[^\]]*\]|____|out of/i.test(text);
    return inDateRange && isTemplate;
  });

  const container = document.getElementById('class-student-inputs');
  if (!container) return;
  container.innerHTML = '';

  if (!pending.length) {
    container.innerHTML = `
      <div class="text-center py-6">
        <p class="text-sm font-semibold text-emerald-700">🎉 Semua RPH dalam julat ini sudah mempunyai refleksi.</p>
        <p class="text-xs text-slate-500 mt-1">Tiada refleksi kosong atau templat ditemui.</p>
      </div>`;
    document.getElementById('modal-auto-refleksi')?.classList.remove('hidden');
    return;
  }

  const savedCounts = JSON.parse(localStorage.getItem('classStudentCounts') || '{}');
  const seenClasses = new Set();
  pending.forEach((rph, index) => {
    const kelas = String(rph.kelas || rph.class || 'Kelas tidak dikenal pasti').trim();
    const subjek = String(rph.subjek || rph.subject || 'Mata pelajaran').trim();
    const key = kelas.toLowerCase();
    const saved = savedCounts[key] || {};
    const total = Number(saved.total) || '';
    const isFirstClassRecord = !seenClasses.has(key);
    seenClasses.add(key);
    const dateLabel = rph.displayDate || rph.date || '-';
    const id = String(rph.id || `pending-${index}`);
    const totalField = total
      ? `<div class="rounded-xl bg-emerald-50 border border-emerald-100 p-3"><p class="text-[11px] text-emerald-700 font-semibold">Jumlah murid kelas</p><p class="text-lg font-bold text-emerald-800">${total} orang</p><p class="text-[10px] text-emerald-600">Disimpan untuk kelas ini</p></div>`
      : isFirstClassRecord
        ? `<label class="text-xs font-semibold text-slate-600">Jumlah murid kelas <span class="text-rose-500">(tetapkan sekali)</span><input type="number" min="1" max="100" placeholder="Contoh: 19" class="reflection-total mt-1 w-full border border-slate-300 rounded-xl p-2.5 text-sm" /></label>`
        : `<div class="rounded-xl bg-sky-50 border border-sky-100 p-3"><p class="text-[11px] text-sky-700 font-semibold">Jumlah murid kelas</p><p class="text-sm text-sky-800">Diambil daripada rekod sesi pertama kelas ini.</p></div>`;

    container.insertAdjacentHTML('beforeend', `
      <section class="reflection-record rounded-2xl border border-slate-200 bg-white p-4 space-y-3"
        data-id="${escapeHTML(id)}" data-class-key="${escapeHTML(key)}"
        data-class="${escapeHTML(kelas)}" data-subject="${escapeHTML(subjek)}">
        <div class="flex flex-wrap justify-between gap-2">
          <div><p class="font-bold text-sm text-slate-800">${escapeHTML(kelas)} · ${escapeHTML(subjek)}</p>
          <p class="text-xs text-slate-500 mt-1">📅 ${escapeHTML(dateLabel)} ${rph.rptWeek ? `· RPT Minggu ${escapeHTML(rph.rptWeek)}` : ''}</p></div>
          <span class="text-xs rounded-full bg-amber-50 text-amber-700 px-2.5 py-1 h-fit">Perlu refleksi</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          ${totalField}
          <label class="text-xs font-semibold text-slate-600">Murid hadir
            <input type="number" min="0" max="100" placeholder="Contoh: 18"
              class="reflection-present mt-1 w-full border border-slate-300 rounded-xl p-2.5 text-sm" />
          </label>
          <label class="text-xs font-semibold text-slate-600">Mencapai objektif
            <input type="number" min="0" max="100" placeholder="Contoh: 12"
              class="reflection-achieved mt-1 w-full border border-slate-300 rounded-xl p-2.5 text-sm" />
          </label>
        </div>
        <label class="block text-xs font-semibold text-slate-700">Gaya refleksi
          <select class="reflection-style mt-1 w-full border border-violet-200 bg-violet-50 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-violet-300">
            <option value="ringkas">Ringkas dan Profesional</option>
            <option value="formal">Formal dan Akademik</option>
            <option value="pencapaian">Berfokus kepada Pencapaian</option>
            <option value="pemulihan">Berfokus kepada Pemulihan</option>
            <option value="pengayaan">Berfokus kepada Pengayaan</option>
            <option value="terperinci">Refleksi Terperinci</option>
          </select>
        </label>
        <p class="text-[11px] text-slate-500">Jumlah murid ditetapkan sekali bagi setiap kelas. Kehadiran dan pencapaian diisi mengikut sesi. Pilihan gaya boleh berbeza bagi setiap RPH.</p>
      </section>`);
  });

  document.getElementById('modal-auto-refleksi')?.classList.remove('hidden');
}

function closeAutoRefleksiModal() {
  document.getElementById('modal-auto-refleksi')?.classList.add('hidden');
}

function buildTeacherSelectedReflection({ style, language, total, present, achieved, notAchieved, absent }) {
    const isJawi = language === 'jawi';
    const isEnglish = language === 'english';
    const absentEn = absent ? ` ${absent} student${absent === 1 ? '' : 's'} were absent.` : '';
    const absentMs = absent ? ` ${absent} orang murid tidak hadir.` : '';
    const absentJawi = absent ? ` ${absent} اورڠ موريد تيدق حاضير.` : '';
    const achievedPct = present ? Math.round((achieved / present) * 100) : 0;

    if (isJawi) {
        const a = `${achieved} درڤد ${present} اورڠ موريد يڠ حاضير تله منچڤاي اوبجيکتيف ڤمبلاجرن.`;
        const n = `${notAchieved} اورڠ موريد بلوم منچڤاي اوبجيکتيف ڤمبلاجرن.`;
        const actions = `بيمبيڠن دان لاتيهن ڤموليهـن اكن دبرکن کڤد موريد يڠ ممرلوکن.`;
        const enrichment = `اکتيۏيتي ڤڠاياءن اكن ديرانچڠ اونتوق موريد يڠ تله مڠواساءي.`;
        const variants = {
            ringkas: `${a} ${notAchieved ? n+' '+actions : enrichment}`,
            formal: `برساسرکن ڤنيلاءين ڤمبلاجرن، ${a.toLowerCase()} ${notAchieved ? n+' '+actions : enrichment}`,
            pencapaian: `${a} کباڽقن موريد تله منونجوقکن ڤڠواساءن يڠ دکهنداکي.` ,
            pemulihan: `${n} ${actions}`,
            pengayaan: `${achieved} اورڠ موريد تله منچڤاي اوبجيکتيف. ${enrichment}`,
            terperinci: `${a} ${notAchieved ? n+' '+actions : enrichment} ڤڠاجرن سوسولن اكن دسسوايکن دڠن کڤرلوان موريد.`
        };
        return (variants[style] || variants.ringkas) + absentJawi;
    }

    if (isEnglish) {
        const achievement = `${achieved} out of ${present} students present achieved the learning objectives.`;
        const support = `${notAchieved} student${notAchieved === 1 ? '' : 's'} have not yet achieved the objectives.`;
        const remedial = `They will be given focused guidance and suitable remedial activities.`;
        const enrichment = `Enrichment activities will be planned for students who have achieved the objectives.`;
        const variants = {
            ringkas: `${achievement} ${notAchieved ? support+' '+remedial : enrichment}`,
            formal: `Based on the lesson assessment, ${achievement.toLowerCase()} ${notAchieved ? support+' Appropriate follow-up support will be provided.' : enrichment}`,
            pencapaian: `${achievement} This represents ${achievedPct}% of the students present. ${notAchieved ? 'Further support will be arranged for the remaining students.' : enrichment}`,
            pemulihan: `${support} ${remedial}`,
            pengayaan: `${achievement} ${enrichment}`,
            terperinci: `${achievement} ${notAchieved ? support+' '+remedial : 'All students present achieved the intended outcomes.'} ${enrichment}`
        };
        return (variants[style] || variants.ringkas) + absentEn;
    }

    const achievement = `${achieved} daripada ${present} orang murid yang hadir telah mencapai objektif pembelajaran.`;
    const support = `${notAchieved} orang murid masih belum mencapai objektif pembelajaran.`;
    const remedial = `Mereka akan diberikan bimbingan berfokus dan aktiviti pemulihan yang bersesuaian.`;
    const enrichment = `Aktiviti pengayaan akan dirancang untuk mengukuhkan penguasaan murid.`;
    const variants = {
        ringkas: `${achievement} ${notAchieved ? support+' '+remedial : enrichment}`,
        formal: `Berdasarkan penilaian PdP, ${achievement.charAt(0).toLowerCase()+achievement.slice(1)} ${notAchieved ? 'Tindakan susulan akan diberikan kepada murid yang masih belum menguasai.' : enrichment}`,
        pencapaian: `${achievement} Kadar pencapaian ialah ${achievedPct}% daripada murid yang hadir. ${notAchieved ? 'Murid lain akan dibimbing dalam sesi seterusnya.' : enrichment}`,
        pemulihan: `${support} ${remedial}`,
        pengayaan: `${achievement} ${enrichment}`,
        terperinci: `${achievement} ${notAchieved ? support+' '+remedial : 'Kesemua murid yang hadir telah mencapai objektif pembelajaran.'} ${enrichment}`
    };
    return (variants[style] || variants.ringkas) + absentMs;
}

function applyAutoReflections() {
    const startDate = document.getElementById('print-start-date')?.value;
    const endDate = document.getElementById('print-end-date')?.value;
    if (!startDate || !endDate) {
        alert('Sila pilih Tarikh Mula dan Tarikh Akhir pada borang carian terlebih dahulu!');
        closeAutoRefleksiModal();
        return;
    }

    const records = [...document.querySelectorAll('#class-student-inputs .reflection-record')];
    if (!records.length) {
        alert('Tiada RPH yang memerlukan refleksi.');
        return;
    }

    // Sahkan semua input dahulu supaya tiada rekod disimpan separuh jalan.
    const entries = [];
    const savedCountsForValidation = JSON.parse(localStorage.getItem('classStudentCounts') || '{}');
    const totalsByClass = {};
    // Baca jumlah murid sekali sahaja bagi setiap kelas; sesi berikutnya berkongsi nilai yang sama.
    for (const card of records) {
        const key = card.dataset.classKey;
        const totalInput = card.querySelector('.reflection-total');
        if (totalInput && totalInput.value.trim() !== '') totalsByClass[key] = Number(totalInput.value);
        else if (savedCountsForValidation[key]?.total) totalsByClass[key] = Number(savedCountsForValidation[key].total);
    }
    for (const card of records) {
        const total = totalsByClass[card.dataset.classKey];
        const presentInput = card.querySelector('.reflection-present');
        const achievedInput = card.querySelector('.reflection-achieved');
        const present = presentInput && presentInput.value.trim() !== '' ? Number(presentInput.value) : NaN;
        const achieved = achievedInput && achievedInput.value.trim() !== '' ? Number(achievedInput.value) : NaN;
        if (!Number.isInteger(total) || total < 1 || total > 100 ||
            !Number.isInteger(present) || present < 0 || present > total ||
            !Number.isInteger(achieved) || achieved < 0 || achieved > present) {
            alert(`Sila semak bilangan murid bagi ${card.dataset.class} – ${card.dataset.subject}.\n\nJumlah murid kelas ditetapkan sekali; hadir mesti antara 0 hingga jumlah murid; mencapai objektif mesti antara 0 hingga bilangan hadir.`);
            return;
        }
        entries.push({
            id: card.dataset.id,
            classKey: card.dataset.classKey,
            kelas: card.dataset.class,
            subjek: card.dataset.subject,
            total, present, achieved,
            notAchieved: present - achieved,
            absent: total - present
        });
    }

    const appData = getAppData();
    const allRPH = appData.savedRPHs || [];
    const savedCounts = JSON.parse(localStorage.getItem('classStudentCounts') || '{}');
    let updatedCount = 0;

    entries.forEach(entry => {
        const rph = allRPH.find(item => String(item.id) === entry.id);
        if (!rph) return;
        const subjectText = String(rph.subjek || rph.subject || entry.subjek).toLowerCase();
        const isEnglish = /english|bahasa inggeris|\bbi\b|\bdlp\b|mathematics|matematik|science|sains/.test(subjectText);
        const isJawi = /pendidikan islam|\bpai\b|bahasa arab|\bba\b|tasmik|jawi|ulum|quran/.test(subjectText);
        const { total, present, achieved, notAchieved, absent } = entry;
        const card = records.find(el => el.dataset.id === entry.id);
        const selectedStyle = card?.querySelector('.reflection-style')?.value || 'ringkas';
        const language = isJawi ? 'jawi' : (isEnglish ? 'english' : 'malay');
        rph.refleksi = buildTeacherSelectedReflection({ style: selectedStyle, language, total, present, achieved, notAchieved, absent });

        rph.refleksiData = {
            jumlahMurid: total,
            hadir: present,
            tidakHadir: absent,
            mencapaiObjektif: achieved,
            belumMencapaiObjektif: notAchieved,
            gayaRefleksi: selectedStyle,
            disahkanGuru: true,
            updatedAt: new Date().toISOString()
        };
        savedCounts[entry.classKey] = { total };
        updatedCount++;
    });

    if (!updatedCount) {
        alert('Tiada rekod RPH yang dapat dikemas kini. Sila muat semula senarai dan cuba lagi.');
        return;
    }

    localStorage.setItem('classStudentCounts', JSON.stringify(savedCounts));
    saveAppData(appData);
    closeAutoRefleksiModal();
    alert(`Berjaya menyimpan refleksi berdasarkan data yang disahkan guru untuk ${updatedCount} rekod RPH.`);
    filterAndPreviewRPH();
}

function cetakDokumenRPH() {
  const container = document.getElementById('printable-rph-list');
  
  if (!container || !container.innerHTML.trim()) {
    alert("⚠️ Tiada rekod RPH untuk dicetak. Sila tekan 'Cari & Papar RPH' dahulu!");
    return;
  }

  const clone = container.cloneNode(true);
  const printWindow = window.open('', '_blank', 'width=950,height=800');
  
  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="ms">
    <head>
      <meta charset="UTF-8">
      <title>Cetak Dokumen RPH Pukal</title>
      <script src="https://cdn.tailwindcss.com"></script>
      <style>
        @page { size: A4 portrait; margin: 10mm 12mm; }
        @media print {
          body { padding: 0 !important; background: #ffffff !important; }
          .rph-print-card {
            page-break-after: always !important;
            break-after: page !important;
            box-shadow: none !important;
            border: 1px solid #cbd5e1 !important;
          }
          .rph-print-card:last-child { page-break-after: avoid !important; }
          .no-print { display: none !important; }
        }
        body { background: #ffffff; padding: 15px; font-family: ui-sans-serif, system-ui, sans-serif; }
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


/* =========================================================
   EDARKAN FUNGSI KE SKOP GLOBAL (UNTUK ELEMEN HTML)
========================================================= */
window.handleCheckSchedule = handleCheckSchedule;
window.handleGenerateBulkRPH = handleGenerateBulkRPH;
window.filterAndPreviewRPH = filterAndPreviewRPH;
window.openAutoRefleksiModal = openAutoRefleksiModal;
window.closeAutoRefleksiModal = closeAutoRefleksiModal;
window.applyAutoReflections = applyAutoReflections;
window.cetakDokumenRPH = cetakDokumenRPH;
window.viewSavedRPH = viewSavedRPH;
window.deleteSavedRPH = deleteSavedRPH;
window.deleteTimetable = deleteTimetable;
window.deleteTextbook = deleteTextbook;

/* ==========================================================
   AI RPH GENERATOR v0.4 - RPT KUMPULAN B INTEGRATION
   Tambahan ini mengekalkan modul asal dan menggantikan aliran
   semakan sesi serta penjanaan dengan data RPT yang disahkan.
========================================================== */

const RPT_STORAGE_VERSION = '1.1-language-awareness';

function initializeRPTModule() {
    const form = document.getElementById('form-rpt-upload');
    if (form) form.addEventListener('submit', handleRPTUpload);
    renderRPTLibrary();
}

async function handleRPTUpload(e) {
    e.preventDefault();
    const file = document.getElementById('rpt-file')?.files?.[0];
    const subject = document.getElementById('rpt-subject')?.value;
    const grade = document.getElementById('rpt-grade')?.value;
    if (!file || !subject || !grade) return alert('Sila pilih subjek, tahun dan fail RPT.');
    if (!/\.docx$/i.test(file.name)) return alert('Versi pertama modul ini menerima fail DOCX sahaja.');
    if (!window.mammoth) return alert('Pustaka pembaca DOCX belum berjaya dimuatkan. Semak sambungan internet dan muat semula halaman.');

    const status = document.getElementById('rpt-upload-status');
    if (status) status.textContent = 'Sedang membaca jadual dan mengekstrak kandungan RPT…';
    try {
        const buffer = await file.arrayBuffer();
        const result = await mammoth.convertToHtml({ arrayBuffer: buffer });
        const parsed = parseRPTHtml(result.value, { subject, grade, fileName: file.name });
        if (!parsed.weeks.length) throw new Error('Tiada minggu atau tarikh Kumpulan B dapat dikenal pasti. Pastikan fail mengandungi jadual RPT yang boleh dibaca.');
        const appData = getAppData();
        appData.rpts = appData.rpts || [];
        const id = 'rpt_' + Date.now();
        // Gantikan RPT lama bagi subjek/tahun yang sama supaya rekod parser lama
        // (contohnya hanya 1 minggu) tidak kekal sebagai rekod aktif.
        appData.rpts = appData.rpts.filter(r => !(String(r.subject).toLowerCase() === String(subject).toLowerCase() && String(r.grade).toLowerCase() === String(grade).toLowerCase()));
        appData.rpts.unshift({ id, ...parsed, uploadedAt: new Date().toLocaleString('ms-MY') });
        saveAppData(appData);
        e.target.reset();
        if (status) status.textContent = `Berjaya membaca ${parsed.weeks.length} minggu RPT. Kandungan Kumpulan B sahaja disimpan.`;
        renderRPTLibrary();
        showNotification(`RPT berjaya diproses: ${parsed.weeks.length} minggu Kumpulan B.`);
    } catch (err) {
        console.error('RPT parse error', err);
        if (status) status.textContent = 'Gagal membaca RPT: ' + err.message;
        alert('RPT tidak dapat diproses. ' + err.message);
    }
}

function parseRPTHtml(html, meta) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const tables = [...doc.querySelectorAll('table')];
    const isRBT = /rbt|reka bentuk/i.test(meta.subject);
    const weekMap = new Map();
    const datePattern = /(\d{1,2})[./-](\d{1,2})[./-](20\d{2})\s*[-–]\s*(\d{1,2})[./-](\d{1,2})[./-](20\d{2})/;
    const groupBDate = (text) => {
        const m = String(text || '').match(/(?:group\s*b|kump(?:ulan)?\s*b)\s*:?\s*([\s\S]*?)/i);
        if (!m) return null;
        const tail = String(text).slice(m.index + m[0].length);
        const d = tail.match(datePattern);
        return d ? { start: toISODate(d[1],d[2],d[3]), end: toISODate(d[4],d[5],d[6]), range: `${d[1].padStart(2,'0')}/${d[2].padStart(2,'0')}/${d[3]} – ${d[4].padStart(2,'0')}/${d[5].padStart(2,'0')}/${d[6]}` } : null;
    };
    // Nombor minggu dalam DOCX kadangkala didahului aksara pemisah
    // akibat struktur jadual/sel gabung yang ditukar oleh Mammoth.
    // Cari nombor yang berada tepat sebelum label Group A/B, bukan nombor tarikh.
    const weekFrom = (text) => {
        const normalized = String(text || '').replace(/[|\u00a0]/g, ' ').replace(/\s+/g, ' ').trim();
        let m = normalized.match(/(?:^|\s)(?:week|minggu)?\s*(\d{1,2})(?:\s*[-–]\s*\d{1,2})?\s*(?=(?:group\s*[ab]|kump(?:ulan)?\s*[ab])\s*:)/i);
        if (!m) m = normalized.match(/^\s*(?:week|minggu)\s*(\d{1,2})\b/i);
        if (!m) m = normalized.match(/^\s*(\d{1,2})\s*$/);
        return m ? Number(m[1]) : null;
    };
    const ensureWeek = (week, date) => {
        const key = `${week}|${date.start}|${date.end}`;
        if (!weekMap.has(key)) weekMap.set(key, { week, startDate: date.start, endDate: date.end, dateRange: date.range, lessons: [], topic: '', contentStandard: '', learningStandard: '', reference: '', standardPerformance: '' });
        return weekMap.get(key);
    };

    if (!isRBT) {
        // BI: jangan bergantung pada satu indeks sel. Mammoth mungkin memecahkan
        // atau menggugurkan sel gabung; cari minggu, tarikh dan lesson merentas baris.
        tables.forEach(table => {
            const rows = [...table.querySelectorAll('tr')];
            let activeWeek = null;
            let activeDate = null;
            rows.forEach((tr, index) => {
                if (index === 0) return; // kepala jadual
                const cells = [...tr.querySelectorAll('th,td')].map(c => cleanRPTText(c.textContent));
                if (!cells.length) return;
                const rowText = cells.join(' | ');
                const lessonIndex = cells.findIndex(c => /\blesson\s*:/i.test(c));
                const firstCell = cells[0] || '';

                // Minggu biasanya pada sel pertama; tarikh Group B boleh berada
                // pada sel yang sama atau sel berasingan.
                let detectedWeek = weekFrom(firstCell);
                if (detectedWeek == null && cells.length === 1) detectedWeek = weekFrom(rowText);
                let detectedDate = groupBDate(rowText);

                if (detectedWeek != null && detectedDate) {
                    activeWeek = detectedWeek;
                    activeDate = detectedDate;
                } else if (detectedWeek != null && activeDate) {
                    // Sesetengah jadual mengulang nombor minggu tetapi tidak tarikh.
                    activeWeek = detectedWeek;
                } else if (detectedDate && activeWeek != null) {
                    activeDate = detectedDate;
                }

                // Baris orientasi/cuti/revision tanpa lesson bukan minggu PdP.
                // Jangan kosongkan konteks jika baris itu membawa tarikh minggu
                // seterusnya (contohnya Orientation Week pada halaman pertama).
                if (lessonIndex < 0) return;

                let week = detectedWeek != null ? detectedWeek : activeWeek;
                let date = detectedDate || activeDate;
                if (week == null || !date) return;

                // Gunakan kedudukan sebenar sel lesson untuk mencari SK/SP dan BBM.
                const lessonCell = cells[lessonIndex] || '';
                const standardsCell = (tr.querySelectorAll('th,td')[lessonIndex + 1]?.innerHTML) || cells[lessonIndex + 1] || '';
                const referenceCell = cells[lessonIndex + 2] || cells[cells.length - 1] || '';
                const bucket = ensureWeek(week, date);
                const fields = extractRPTFields(standardsCell, meta.subject);
                const lesson = {
                    title: lessonCell,
                    contentStandard: fields.contentStandard,
                    learningStandard: fields.learningStandard,
                    reference: referenceCell
                };
                const signature = `${lesson.title}|${lesson.contentStandard}|${lesson.learningStandard}`;
                if (!bucket.lessons.some(x => x.signature === signature)) bucket.lessons.push({ ...lesson, signature });
            });
        });
    } else {
        // RBT: jadual menggunakan lajur Minggu, SK, SP, Tahap Penguasaan, Tafsiran dan Catatan.
        // Sesetengah sel Minggu mengandungi beberapa pasangan minggu/tarikh sekali gus.
        tables.forEach(table => {
            const rows = [...table.querySelectorAll('tr')];
            const heading = cleanRPTText((rows.slice(0,2).map(r => r.textContent).join(' ')));
            const module = (heading.match(/MODUL\s*:\s*[^|]+/i) || [])[0] || '';
            const unit = (heading.match(/UNIT\s*\d+\s*:\s*[^|]+/i) || [])[0] || '';
            rows.forEach((tr, index) => {
                if (index < 2) return;
                const cells = [...tr.querySelectorAll('th,td')].map(c => cleanRPTText(c.textContent));
                if (cells.length < 3) return;
                const weekCell = cells[0] || '';
                if (/orientasi|cuti|pengurusan akhir tahun|ujian akhir sesi|\buasa\b/i.test(weekCell)) return;
                const pairs = [];
                const pairRegex = /(?:^|\s)(\d{1,2})\s*(?:Kump(?:ulan)?\s*A\s*:\s*[\s\S]*?)?Kump(?:ulan)?\s*B\s*:\s*(\d{1,2})[./-](\d{1,2})[./-](20\d{2})\s*[-–]\s*(\d{1,2})[./-](\d{1,2})[./-](20\d{2})/gi;
                let pm;
                while ((pm = pairRegex.exec(weekCell)) !== null) pairs.push({ week:Number(pm[1]), start:toISODate(pm[2],pm[3],pm[4]), end:toISODate(pm[5],pm[6],pm[7]), range:`${pm[2].padStart(2,'0')}/${pm[3].padStart(2,'0')}/${pm[4]} – ${pm[5].padStart(2,'0')}/${pm[6].padStart(2,'0')}/${pm[7]}` });
                if (!pairs.length) {
                    const week = weekFrom(weekCell), date = groupBDate(weekCell);
                    if (week && date) pairs.push({ week, ...date });
                }
                if (!pairs.length) return;
                const sk = cells[1] || '';
                const sp = cells[2] || '';
                const tp = cells[3] || '';
                const tafsiran = cells[4] || '';
                const catatan = cells[5] || '';
                if (!sk && !sp) return;
                pairs.forEach(pair => {
                    const bucket = ensureWeek(pair.week, pair);
                    bucket.topic = [module, unit].filter(Boolean).join(' | ');
                    if (sk && !bucket.contentStandard.includes(sk)) bucket.contentStandard = [bucket.contentStandard, sk].filter(Boolean).join('\n');
                    if (sp && !bucket.learningStandard.includes(sp)) bucket.learningStandard = [bucket.learningStandard, sp].filter(Boolean).join('\n');
                    if (tp || tafsiran) {
                        const perf = `TP ${tp}: ${tafsiran}`.trim();
                        if (!bucket.standardPerformance.includes(perf)) bucket.standardPerformance = [bucket.standardPerformance, perf].filter(Boolean).join('\n');
                    }
                    if (catatan && !bucket.reference.includes(catatan)) bucket.reference = [bucket.reference, catatan].filter(Boolean).join('\n');
                });
            });
        });
    }

    const weeks = [...weekMap.values()].sort((a,b) => a.week-b.week || a.startDate.localeCompare(b.startDate)).map(w => {
        if (!isRBT) {
            const lessons = w.lessons;
            w.topic = lessons.map(x => x.title).join('\n');
            w.contentStandard = [...new Set(lessons.map(x=>x.contentStandard).filter(Boolean))].join('\n');
            w.learningStandard = [...new Set(lessons.map(x=>x.learningStandard).filter(Boolean))].join('\n');
            w.reference = [...new Set(lessons.map(x=>x.reference).filter(Boolean))].join('\n');
            // Kekalkan objek lesson satu per satu untuk audit dan pemadanan RPH.
            w.lessons = lessons.map(({signature, ...lesson}) => lesson);
        }
        return w;
    }).filter(w => w.startDate && w.endDate && (w.topic || w.contentStandard || w.learningStandard));

    return { subject: meta.subject, grade: meta.grade, fileName: meta.fileName, format: isRBT ? 'RBT' : 'BI', weeks, parserVersion: RPT_STORAGE_VERSION };
}

function cleanRPTText(value) { return String(value || '').replace(/\u00a0/g, ' ').replace(/[\t ]+/g, ' ').replace(/\s*\n\s*/g, ' ').trim(); }
function toISODate(d,m,y) { return `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`; }

function extractRPTFields(htmlOrText, subject) {
    // BI DOCX meletakkan SK dan SP sebagai perenggan berasingan di dalam sel.
    // Jangan ratakan innerHTML kepada textContent: sempadan perenggan penting
    // untuk membezakan pasangan Content Standard (x.x) dan Learning Standard (x.x.x).
    const holder = document.createElement('div');
    holder.innerHTML = String(htmlOrText || '');
    let paragraphs = [...holder.querySelectorAll('p, li')]
        .map(el => cleanRPTText(el.textContent))
        .filter(Boolean);
    if (!paragraphs.length) {
        paragraphs = String(htmlOrText || '').replace(/<br\s*\/?\s*>/gi, '\n').replace(/<[^>]+>/g, '\n')
            .split(/\n+/).map(cleanRPTText).filter(Boolean);
    }
    // A paragraph can be split by Word into visual line breaks. Join unnumbered
    // continuation lines to the preceding standard rather than losing the text.
    const entries = [];
    paragraphs.forEach(line => {
        const m = line.match(/^\s*(\d+(?:\.\d+){1,2})\.?\s+(.+)$/);
        if (m) entries.push({ code:m[1], depth:m[1].split('.').length, text:`${m[1]} ${m[2]}` });
        else if (entries.length) entries[entries.length-1].text += ` ${line}`;
    });
    const standards = [], learning = [];
    entries.forEach(entry => {
        if (entry.depth === 2) standards.push(entry.text);
        else if (entry.depth >= 3) learning.push(entry.text);
    });
    return {
        contentStandard: [...new Set(standards)].join('\n'),
        learningStandard: [...new Set(learning)].join('\n')
    };
}

function renderRPTLibrary() {
    const el = document.getElementById('rpt-library');
    if (!el) return;
    const rpts = getAppData().rpts || [];
    el.innerHTML = rpts.length ? rpts.map(r => `
      <article class="border border-slate-200 rounded-2xl p-4 bg-slate-50">
        <div class="flex flex-wrap justify-between gap-2"><strong class="text-slate-800">${escapeHTML(r.subject)} – ${escapeHTML(r.grade)}</strong><span class="text-xs text-emerald-700 font-bold">${r.weeks.length} minggu Kumpulan B</span></div>
        <p class="text-xs text-slate-500 mt-1">${escapeHTML(r.fileName)} · ${escapeHTML(r.uploadedAt || '')}</p>
        <p class="text-xs text-slate-600 mt-2">${r.weeks[0]?.dateRange || ''} hingga ${r.weeks[r.weeks.length-1]?.dateRange || ''}</p>
        <p class="text-xs text-slate-600 mt-1">${r.weeks.reduce((n,w)=>n+(Array.isArray(w.lessons)?w.lessons.length:0),0)} lesson disimpan dalam ${r.weeks.length} minggu.</p>
        <details class="mt-3 text-xs text-slate-600">
          <summary class="cursor-pointer font-semibold text-blue-700">Lihat pecahan minggu dan semua lesson</summary>
          <ol class="mt-2 space-y-3 list-decimal pl-5">${r.weeks.map(w => `<li><div class="font-semibold text-slate-700">Minggu ${w.week}: ${escapeHTML(w.dateRange || '')}</div>${Array.isArray(w.lessons) && w.lessons.length ? `<ol class="mt-1 ml-4 list-disc space-y-1">${w.lessons.map((lesson,i)=>`<li>${escapeHTML(lesson.title || `Lesson ${i+1}`)}${/language\s*awareness/i.test(lesson.title || '') ? `<div class="text-indigo-700 mt-0.5">SK: Tidak berkenaan — slot Language Awareness</div><div class="text-indigo-700">SP: Tidak berkenaan — slot Language Awareness</div>` : lesson.contentStandard ? `<div class="text-slate-500 mt-0.5">SK: ${escapeHTML(lesson.contentStandard)}</div>` : `<div class="text-amber-700">SK: Tidak dinyatakan dalam RPT</div>`}${/language\s*awareness/i.test(lesson.title || '') ? '' : lesson.learningStandard ? `<div class="text-slate-500">SP: ${escapeHTML(lesson.learningStandard)}</div>` : `<div class="text-amber-700">SP: Tidak dinyatakan dalam RPT</div>`}</li>`).join('')}</ol>` : `<div class="mt-1 text-amber-700">Tiada lesson direkodkan.</div>`}</li>`).join('')}</ol>
        </details>
        <button type="button" onclick="deleteRPT('${r.id}')" class="mt-3 text-xs text-red-600 font-semibold">Padam RPT</button>
      </article>`).join('') : '<p class="text-sm text-slate-400">Belum ada RPT dimuat naik.</p>';
}
function escapeHTML(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function deleteRPT(id) { if (!confirm('Padam RPT ini?')) return; const d=getAppData(); d.rpts=(d.rpts||[]).filter(x=>x.id!==id); saveAppData(d); renderRPTLibrary(); }

// Override initialize and navigation to include the RPT page.
const _oldInitializeApp = window.addEventListener;
document.addEventListener('DOMContentLoaded', () => initializeRPTModule());

// Cari padanan RPT berdasarkan subjek dan tahun/kelas.
function findRPTForSession(session) {
    const grade = getSessionYear(session);

    const sub = String(session.subjek || '').toLowerCase();
    return (getAppData().rpts || []).find(r => {
        const subject = r.subject.toLowerCase();
        const sameSubject = (sub.includes('bahasa inggeris') || sub === 'bi' || sub.includes('english')) ? /bahasa inggeris|english|\bbi\b/.test(subject)
            : (sub.includes('reka bentuk') || sub === 'rbt') ? /rbt|reka bentuk/.test(subject) : subject.includes(sub);
        const rptGradeMatch = String(r.grade || '').match(/[1-6]/);
        return sameSubject && (!grade || (rptGradeMatch && rptGradeMatch[0] === grade));
    });
}
function getWeekRPT(rpt, date) { return (rpt?.weeks || []).find(w => date >= w.startDate && date <= w.endDate); }

// Rujukan DSKP untuk Language Awareness. Senarai ini ialah kandungan yang sesuai
// mengikut tahun, bukan pemetaan mingguan; guru tetap memilih fokus sebenar.
const LA_SYLLABUS = {
  '4': {
    source: 'DSKP Bahasa Inggeris SK Tahun 4 (April 2018), Syllabus, halaman 46–47',
    grammar: 'Possessive adjectives; comparison of adjectives; adverbs of manner; be going to; because; could (past ability); much/many; prepositions; past simple; possessives (’s/s’); demonstrative and possessive pronouns; whose/why; some/any; there is/there are; verb + infinitive; verb + -ing; What is/was … like?; go for a + noun. Recycle: present simple, present continuous, one/two-syllable adjectives.'
  },
  '5': {
    source: 'DSKP Bahasa Inggeris SK Tahun 5 (2020), Syllabus, halaman 44–46',
    grammar: 'Comparative and superlative adjectives; sequencing adverbs; object pronouns; conjunctions (and/or/but/so); can for ability and permission; imperatives; will/won’t for predictions; also; time expressions; question words/phrases; will for promises; adverbs of frequency. Recycle: possessive adjectives; much/many; past simple; be going to; prepositions of place; verb + -ing; there is/there are; present continuous; because.'
  }
};
function getSessionYear(session) {
  const raw = String(session?.kelas || '').trim();
  // Terima format: Tahun 4, Darjah 5, T4, 4 Bestari, 5A, 6 Amanah.
  // Elakkan mengambil nombor rawak di tengah nama kelas.
  const patterns = [
    /\b(?:tahun|darjah|year|grade|t)\s*([1-6])\b/i,
    /^\s*([1-6])\s*(?:[A-Z]|[-/ ]|$)/i,
    /^\s*([1-6])\s*$/
  ];
  for (const pattern of patterns) {
    const match = raw.match(pattern);
    if (match) return match[1];
  }
  return '';
}
function getRPTLessonForDate(week, isoDate) {
  const lessons = Array.isArray(week?.lessons) ? week.lessons : [];
  if (!lessons.length || !isoDate) return null;
  // Dalam RPT BI, lesson disusun mengikut hari persekolahan Isnin hingga Jumaat.
  const day = new Date(`${isoDate}T00:00:00`).getDay();
  const index = day >= 1 && day <= 5 ? day - 1 : -1;
  return index >= 0 ? (lessons[index] || null) : null;
}
function isLanguageAwarenessSession(lesson) {
  const source = [lesson?.title, lesson?.topic, lesson?.focus, lesson?.contentStandard, lesson?.learningStandard, lesson?.reference]
    .filter(Boolean).join(' ');
  return /language\s*awareness/i.test(source);
}
function getRPTLessonTitle(lesson, week) {
  const raw = String(lesson?.title || '').replace(/\s+/g, ' ').trim();
  return raw || String(week?.topic || '').split('\n').filter(Boolean)[0] || '';
}

// Semakan jadual: sesi dipadankan dengan RPT Kumpulan B, guru boleh semak/edit tajuk.
const _legacyHandleCheckSchedule = handleCheckSchedule;
handleCheckSchedule = function() {
    const start = document.getElementById('gen-start-date')?.value;
    const end = document.getElementById('gen-end-date')?.value;
    if (!start || !end || start > end) return alert('Sila pilih julat tarikh yang sah.');
    const timetable = getAppData().timetable || [];
    if (!timetable.length) return alert('Sila daftar jadual waktu terlebih dahulu.');
    const sessions=[];
    for (let d=new Date(start+'T00:00:00'); d<=new Date(end+'T00:00:00'); d.setDate(d.getDate()+1)) {
        const iso=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
        const day=getMalayDayName(iso);
        timetable.filter(x=>x.hari===day).forEach(x=>sessions.push({date:iso,displayDate:iso.split('-').reverse().join('/'),hari:day,timetableId:x.id,kelas:x.kelas,subjek:x.subjek,masaMula:x.masaMula,masaTamat:x.masaTamat}));
    }
    if (!sessions.length) return alert('Tiada sesi kelas ditemui dalam julat tersebut.');
    const list=document.getElementById('detected-sessions-list');
    list.innerHTML='';
    sessions.forEach((s,i)=>{
        const rpt=findRPTForSession(s); const week=getWeekRPT(rpt,s.date); const rptLesson=getRPTLessonForDate(week,s.date);
        const card=document.createElement('article'); card.className='session-card bg-slate-50 border border-slate-200 rounded-2xl p-4 md:p-5 space-y-4';
        Object.entries({index:i,date:s.date,displayDate:s.displayDate,hari:s.hari,kelas:s.kelas,subjek:s.subjek,masa:`${s.masaMula} - ${s.masaTamat}`}).forEach(([k,v])=>card.dataset[k]=v);
        card.dataset.rptId=rpt?.id||''; card.dataset.rptWeek=week?.week||'';
        const la=isLanguageAwarenessSession(rptLesson); const year=getSessionYear(s); const laRef=LA_SYLLABUS[year]; card.dataset.languageAwareness=la?'1':'0'; card.dataset.grade=year;
        const status = !rpt ? 'RPT belum dimuat naik/padanan subjek tidak ditemui' : !week ? 'Tiada julat Kumpulan B untuk tarikh ini' : `Minggu ${week.week} · ${week.dateRange}`;
        card.innerHTML=`
          <div class="flex flex-wrap justify-between gap-2 border-b border-slate-200 pb-3"><div class="flex flex-wrap gap-2"><span class="px-3 py-1 rounded-lg bg-blue-100 text-blue-800 text-xs font-bold">${s.displayDate} (${s.hari})</span><span class="px-3 py-1 rounded-lg bg-amber-100 text-amber-800 text-xs font-bold">${escapeHTML(s.kelas)}</span><span class="px-3 py-1 rounded-lg bg-purple-100 text-purple-800 text-xs font-bold">${escapeHTML(s.subjek)}</span></div><span class="text-xs text-slate-500">${s.masaMula} – ${s.masaTamat}</span></div>
          <div class="text-xs ${week?'text-emerald-700':'text-amber-700'} font-semibold">${escapeHTML(status)}</div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div><label class="block text-xs font-semibold mb-1">Tajuk / Fokus RPT (boleh disunting)</label><textarea class="session-topic w-full border border-slate-200 rounded-xl p-3 bg-white text-xs" rows="3" placeholder="Masukkan tajuk jika tiada padanan">${escapeHTML(getRPTLessonTitle(rptLesson, week))}</textarea></div>
            <div><label class="block text-xs font-semibold mb-1">Learning Standard / Standard Pembelajaran</label><textarea class="session-ls w-full border border-slate-200 rounded-xl p-3 bg-white text-xs" rows="3" placeholder="${la?'Tidak berkenaan jika slot Language Awareness dan tiada kemahiran utama dipilih':'Masukkan SP'}">${escapeHTML(rptLesson?.learningStandard || '')}</textarea></div>
            <div><label class="block text-xs font-semibold mb-1">Content Standard / Standard Kandungan</label><textarea class="session-cs w-full border border-slate-200 rounded-xl p-3 bg-white text-xs" rows="2" placeholder="${la?'Tidak berkenaan jika slot Language Awareness dan tiada kemahiran utama dipilih':'Masukkan SK'}">${escapeHTML(rptLesson?.contentStandard || '')}</textarea></div>
            <div><label class="block text-xs font-semibold mb-1">Rujukan / BBM RPT</label><textarea class="session-reference w-full border border-slate-200 rounded-xl p-3 bg-white text-xs" rows="2">${escapeHTML(rptLesson?.reference || '')}</textarea></div>
          </div>
          ${la ? `<div class="rounded-xl border border-indigo-200 bg-indigo-50 p-3 space-y-2"><div class="text-xs font-bold text-indigo-900">Language Awareness · Tiada SK/SP khusus secara automatik</div><p class="text-xs text-indigo-800">${laRef ? `Rujukan: ${escapeHTML(laRef.source)}. Senarai grammar DSKP ialah panduan mengikut tahun, bukan agihan mingguan.` : 'Rujukan grammar DSKP untuk tahun ini belum disahkan dalam sistem.'}</p>${laRef ? `<details class="text-xs text-indigo-900"><summary class="cursor-pointer font-semibold">Lihat senarai grammar yang sesuai untuk Tahun ${year}</summary><p class="mt-2">${escapeHTML(laRef.grammar)}</p></details>` : ''}<label class="block text-xs font-semibold mb-1 text-indigo-950">Fokus Grammar / Vocabulary yang guru sahkan</label><textarea class="session-grammar w-full border border-indigo-200 rounded-xl p-3 bg-white text-xs" rows="2" placeholder="Pilih fokus berdasarkan Syllabus, Scheme of Work atau buku teks. Jangan biarkan AI meneka."></textarea><label class="block text-xs font-semibold mb-1 text-indigo-950">Kemahiran utama / sokongan (jika digunakan)</label><input class="session-skill w-full border border-indigo-200 rounded-xl p-2.5 bg-white text-xs" placeholder="Contoh: Main Skill – Reading; Complementary Skill – Speaking"></div>` : ''}
          <div><label class="block text-xs font-semibold mb-1">Aras Murid</label><select class="session-level border border-slate-200 rounded-xl p-2.5 bg-white text-xs"><option>Sederhana / Pelbagai</option><option>Cemerlang / Tinggi</option><option>Pemulihan / Galakan</option></select></div>`;
        list.appendChild(card);
    });
    document.getElementById('detected-count-badge').textContent=`${sessions.length} Sesi Ditemui`;
    document.getElementById('step2-container').classList.remove('hidden');
    showNotification('Sesi jadual dipadankan dengan RPT Kumpulan B. Sila semak setiap kad sebelum menjana.');
};

// Penjanaan menggunakan data RPT yang guru semak, bukan tajuk rekaan AI.
const _legacyGenerateBulk = handleGenerateBulkRPH;
handleGenerateBulkRPH = async function() {
    const cards=[...document.querySelectorAll('.session-card')];
    if (!cards.length) return alert('Tiada sesi untuk dijana.');
    const sessions=[];
    for (const card of cards) {
        const topic=card.querySelector('.session-topic')?.value.trim();
        const ls=card.querySelector('.session-ls')?.value.trim();
        const cs=card.querySelector('.session-cs')?.value.trim();
        const la=card.dataset.languageAwareness==='1';
        const grammar=card.querySelector('.session-grammar')?.value.trim()||'';
        const skill=card.querySelector('.session-skill')?.value.trim()||'';
        if (!topic || (!la && (!ls || !cs)) || (la && !grammar)) { alert(la ? 'Lengkapkan tajuk dan fokus Grammar/Vocabulary yang telah disahkan guru bagi setiap slot Language Awareness. SK/SP boleh dibiarkan kosong jika tiada kemahiran utama dipilih.' : 'Lengkapkan tajuk, SK dan SP bagi setiap sesi.'); return; }
        sessions.push({date:card.dataset.date,displayDate:card.dataset.displayDate,hari:card.dataset.hari,kelas:card.dataset.kelas,subjek:card.dataset.subjek,masa:card.dataset.masa,topic,learningStandard:ls,contentStandard:cs,reference:card.querySelector('.session-reference')?.value||'',level:card.querySelector('.session-level')?.value||'Sederhana / Pelbagai',rptId:card.dataset.rptId,rptWeek:card.dataset.rptWeek,languageAwareness:la,grammarFocus:grammar,integratedSkills:skill,syllabusSource:LA_SYLLABUS[card.dataset.grade]?.source||'Rujukan DSKP belum disahkan'});
    }
    if (!getActiveApiKey()) { alert('Masukkan Gemini API Key dalam Tetapan terlebih dahulu.'); changePage('settings'); return; }
    const progress=document.getElementById('rph-progress-container'), status=document.getElementById('rph-progress-status'), count=document.getElementById('rph-progress-count'), bar=document.getElementById('rph-progress-bar'), detail=document.getElementById('rph-progress-detail'), btn=document.getElementById('btn-generate-bulk');
    progress?.classList.remove('hidden'); if(btn)btn.disabled=true;
    let completed=0; const data=getAppData(); data.savedRPHs=data.savedRPHs||[];
    for(let i=0;i<sessions.length;i++){
        const s=sessions[i]; if(status)status.textContent=`Menjana RPH ${i+1}/${sessions.length}: ${s.kelas} – ${s.subjek}`; if(detail)detail.textContent=`${s.displayDate} · Minggu RPT ${s.rptWeek||'-'}`;
        try {
            const g=await generateSingleRPHWithRetry(s);
            data.savedRPHs.unshift({id:Date.now()+'_'+Math.random().toString(36).slice(2,7),date:s.date,displayDate:s.displayDate,hari:s.hari,kelas:s.kelas,subjek:s.subjek,title:`RPH: ${s.subjek} (${s.kelas})`,meta:`Tarikh: ${s.displayDate} (${s.hari}) | Masa: ${s.masa}`,sub:`Subjek: ${s.subjek} | Kelas: ${s.kelas} | Tajuk: ${s.topic}`,topic:s.topic,contentStandard:s.contentStandard,learningStandard:s.learningStandard,rptReference:s.reference,rptWeek:s.rptWeek,rptId:s.rptId,languageAwareness:s.languageAwareness||false,grammarFocus:s.grammarFocus||'',integratedSkills:s.integratedSkills||'',syllabusSource:s.syllabusSource||'',objectives:g.objectives,emk:g.emk,bbb:g.bbb,induksi:g.induksi,utama:g.utama,penutup:g.penutup,refleksi:'',createdAt:new Date().toLocaleString('ms-MY')});
            saveAppData(data); completed++;
        } catch(err){console.error(err);showNotification(`Gagal ${s.kelas} ${s.subjek}: ${err.message}`);}
        if(count)count.textContent=`${completed} / ${sessions.length} Selesai`; if(bar)bar.style.width=`${Math.round((i+1)/sessions.length*100)}%`;
        if(i<sessions.length-1)await new Promise(r=>setTimeout(r,1000));
    }
    if(status)status.textContent=`Selesai: ${completed}/${sessions.length} RPH berjaya dijana.`; if(detail)detail.textContent='Rekod RPH disimpan bersama maklumat SK, SP dan minggu RPT.'; if(btn)btn.disabled=false; updateDashboardStats(); showNotification(`${completed} RPH berjaya dijana.`);
};

// Replace Gemini prompt to ground output in exact SK/SP from the approved RPT.
const _legacyGenerateOne = generateSingleRPHWithRetry;
generateSingleRPHWithRetry = async function(session, retryCount=0) {
    const key=getActiveApiKey(); if(!key)throw new Error('Tiada API Key.');
    const search=((session.subjek||'')+' '+(session.kelas||'')).toLowerCase();
    const english=/english|inggeris|\bdlp\b|\bbi\b/.test(search);
    const language=english?'Bahasa Inggeris sepenuhnya':'Bahasa Melayu sepenuhnya (Rumi)';
    const la=!!session.languageAwareness;
    const prompt=`Anda pakar pedagogi KPM Malaysia. Hasilkan RPH berdasarkan data RPT yang telah disemak guru. Jangan cipta, ubah atau tambah kod standard.
Tarikh: ${session.displayDate} (${session.hari})\nMasa/Kelas: ${session.masa} | ${session.kelas}\nSubjek: ${session.subjek}\nMinggu RPT Kumpulan B: ${session.rptWeek||'-'}\nTajuk/Fokus: ${session.topic}\nCONTENT/STANDARD KANDUNGAN: ${session.contentStandard||'Tidak berkenaan / tidak dinyatakan'}\nLEARNING/STANDARD PEMBELAJARAN: ${session.learningStandard||'Tidak berkenaan / tidak dinyatakan'}\nRujukan/BBM RPT: ${session.reference||'-'}\nAras murid: ${session.level}\n${la ? `SLOT KHAS LANGUAGE AWARENESS. Fokus Grammar/Vocabulary yang disahkan guru: ${session.grammarFocus}. Kemahiran terintegrasi (jika ditetapkan guru): ${session.integratedSkills||'Tidak ditetapkan'}. Rujukan syllabus: ${session.syllabusSource}. DSKP Year 4/5 menyenaraikan grammar yang sesuai mengikut tahun tetapi tidak menetapkan agihan mingguan; gunakan hanya fokus yang ditaip guru. Jangan cipta kod SK/SP khusus Language Awareness. Jika tiada kemahiran utama ditetapkan, nyatakan SK/SP sebagai tidak berkenaan untuk slot ini. Grammar mesti diajar melalui konteks, contoh, latihan dan penggunaan, bukan penerangan peraturan yang panjang.` : ''}\n\nSyarat: Bahasa ${language}. ${la ? 'Objektif mesti mengukur penggunaan grammar/vocabulary dalam konteks aktiviti. Jangan cipta kod SK/SP. Kemahiran bahasa boleh diintegrasikan hanya mengikut arahan guru.' : 'Objektif mesti boleh diukur dan selari terus dengan SP. Aktiviti PdP mesti mengajar kemahiran/pengetahuan dalam SP.'} Aktiviti utama 3-4 langkah padat. Refleksi biarkan kosong untuk diisi guru. Pulangkan JSON sahaja dengan keys objectives, emk, bbb, induksi, utama, penutup, refleksi.`;
    const models=['gemini-3.8-flash','gemini-3.5-flash-lite']; let last='';
    for(const model of models){try{
        const res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json'}})});
        if(res.status===429){rotateToNextApiKey();if(retryCount<3){await new Promise(r=>setTimeout(r,1800));return generateSingleRPHWithRetry(session,retryCount+1);}}
        if(!res.ok){const e=await res.json().catch(()=>({}));last=e.error?.message||`Status ${res.status}`;continue;}
        const d=await res.json();const raw=(d.candidates?.[0]?.content?.parts||[]).map(p=>p.text||'').join('').replace(/```json|```/g,'').trim();const j=JSON.parse(raw);
        return {objectives:formatAiField(j.objectives),emk:formatAiField(j.emk),bbb:formatAiField(j.bbb),induksi:formatAiField(j.induksi),utama:formatAiField(j.utama),penutup:formatAiField(j.penutup),refleksi:''};
    }catch(e){last=e.message;}}
    throw new Error(last||'Gemini gagal menjana RPH.');
};

// Extend page title mapping and make new functions available to inline handlers.
const _oldChangePage = changePage;
changePage = function(page) { _oldChangePage(page); if(page==='rpt')renderRPTLibrary(); };
window.changePage=changePage; window.handleCheckSchedule=handleCheckSchedule; window.handleGenerateBulkRPH=handleGenerateBulkRPH; window.deleteRPT=deleteRPT;


/* =========================================================
   AI RPH WORKFLOW REFRESH — RPT FIRST (v2.0)
   Sesi jadual -> padanan RPT -> pengesahan guru -> Gemini.
========================================================= */
function getRPTLessonForDate(week, isoDate) {
    if (!week || !isoDate) return null;
    // RBT menyimpan SK/SP pada peringkat minggu, bukan dalam array lesson harian.
    if (String(week.topic || '').trim() && (!Array.isArray(week.lessons) || !week.lessons.length)) {
        return { title: week.topic, contentStandard: week.contentStandard || '', learningStandard: week.learningStandard || '', reference: week.reference || '', standardPerformance: week.standardPerformance || '' };
    }
    const lessons = Array.isArray(week.lessons) ? week.lessons : [];
    if (!lessons.length) return null;
    const start = new Date(`${week.startDate}T00:00:00`);
    const current = new Date(`${isoDate}T00:00:00`);
    const offset = Math.round((current - start) / 86400000);
    if (offset >= 0 && offset < lessons.length) return lessons[offset] || null;
    // Fallback berdasarkan hari minggu hanya jika tarikh mula RPT tidak tepat.
    const day = current.getDay();
    const index = day >= 1 && day <= 5 ? day - 1 : -1;
    return index >= 0 ? (lessons[index] || null) : null;
}

function findRPTForSession(session) {
    const grade = getSessionYear(session);
    const subjectText = String(session.subjek || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const rpts = getAppData().rpts || [];
    const matches = rpts.filter(r => {
        const storedSubject = String(r.subject || '').toLowerCase();
        const isBI = /bahasa inggeris|english|\bbi\b/.test(subjectText);
        const isRBT = /reka bentuk|\brbt\b/.test(subjectText);
        const sameSubject = isBI ? /bahasa inggeris|english|\bbi\b/.test(storedSubject)
            : isRBT ? /rbt|reka bentuk/.test(storedSubject)
            : storedSubject.includes(subjectText);
        const storedGrade = String(r.grade || '').match(/[1-6]/);
        return sameSubject && (!grade || (storedGrade && storedGrade[0] === grade));
    });
    return matches.sort((a,b) => String(b.uploadedAt || '').localeCompare(String(a.uploadedAt || '')))[0] || null;
}

function handleCheckScheduleV2() {
    const start = document.getElementById('gen-start-date')?.value;
    const end = document.getElementById('gen-end-date')?.value;
    if (!start || !end || start > end) return alert('Sila pilih julat tarikh yang sah.');
    const data = getAppData();
    const timetable = data.timetable || [];
    if (!timetable.length) return alert('Jadual waktu belum didaftarkan. Sila lengkapkan modul Jadual Waktu dahulu.');
    const sessions = [];
    for (let d = new Date(`${start}T00:00:00`); d <= new Date(`${end}T00:00:00`); d.setDate(d.getDate()+1)) {
        const iso = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
        const day = getMalayDayName(iso);
        timetable.filter(x => x.hari === day).forEach(x => sessions.push({ date: iso, displayDate: iso.split('-').reverse().join('/'), hari: day, timetableId: x.id, kelas: x.kelas, subjek: x.subjek, masaMula: x.masaMula, masaTamat: x.masaTamat }));
    }
    if (!sessions.length) { document.getElementById('step2-container')?.classList.add('hidden'); return alert('Tiada sesi pengajaran ditemui dalam julat tarikh tersebut.'); }
    const list = document.getElementById('detected-sessions-list');
    list.innerHTML = '';
    sessions.forEach((s, i) => {
        const rpt = findRPTForSession(s);
        const week = getWeekRPT(rpt, s.date);
        const lesson = getRPTLessonForDate(week, s.date);
        const year = getSessionYear(s);
        const la = isLanguageAwarenessSession(lesson);
        const laRef = LA_SYLLABUS[year];
        const matched = !!(rpt && week && lesson);
        const card = document.createElement('article');
        card.className = 'session-card session-card-v2';
        Object.entries({index:i,date:s.date,displayDate:s.displayDate,hari:s.hari,kelas:s.kelas,subjek:s.subjek,masa:`${s.masaMula} - ${s.masaTamat}`}).forEach(([k,v]) => card.dataset[k] = v || '');
        card.dataset.rptId = rpt?.id || ''; card.dataset.rptWeek = week?.week || ''; card.dataset.languageAwareness = la ? '1' : '0'; card.dataset.grade = year;
        const status = !rpt ? 'RPT belum dimuat naik untuk subjek/tahun ini' : !week ? 'Tarikh ini tiada dalam julat Kumpulan B RPT' : !lesson ? 'Rekod pelajaran untuk tarikh ini tidak dapat dipadankan' : `Padanan RPT ditemui · Minggu ${week.week}`;
        const statusClass = matched ? 'match-good' : 'match-warning';
        const topic = lesson ? getRPTLessonTitle(lesson, week) : '';
        card.innerHTML = `
          <div class="session-v2-head"><div class="flex flex-wrap gap-2 items-center"><span class="session-tag tag-date">📅 ${escapeHTML(s.displayDate)} · ${escapeHTML(s.hari)}</span><span class="session-tag tag-class">🏫 ${escapeHTML(s.kelas)}</span><span class="session-tag tag-subject">📚 ${escapeHTML(s.subjek)}</span></div><span class="text-xs font-semibold text-slate-500">⏰ ${escapeHTML(s.masaMula)} – ${escapeHTML(s.masaTamat)}</span></div>
          <div class="match-status ${statusClass}"><span>${matched ? '✓' : '!'}</span><div><b>${escapeHTML(status)}</b><small>${rpt ? `${escapeHTML(rpt.fileName || 'Fail RPT')} · ${escapeHTML(rpt.grade || '')}` : 'Muat naik RPT yang sepadan melalui menu RPT Kumpulan B.'}</small></div></div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label class="field-label">Tajuk / Fokus daripada RPT</label><textarea class="session-topic workflow-textarea" rows="3" placeholder="Tajuk akan dibaca daripada RPT">${escapeHTML(topic)}</textarea></div>
            <div><label class="field-label">Standard Pembelajaran (SP)</label><textarea class="session-ls workflow-textarea" rows="3" placeholder="SP daripada RPT">${escapeHTML(lesson?.learningStandard || '')}</textarea></div>
            <div><label class="field-label">Standard Kandungan (SK)</label><textarea class="session-cs workflow-textarea" rows="3" placeholder="SK daripada RPT">${escapeHTML(lesson?.contentStandard || '')}</textarea></div>
            <div><label class="field-label">Rujukan / BBM daripada RPT</label><textarea class="session-reference workflow-textarea" rows="3" placeholder="Rujukan atau bahan bantu mengajar">${escapeHTML(lesson?.reference || '')}</textarea></div>
          </div>
          ${la ? `<div class="la-panel-v2"><div class="font-extrabold text-indigo-900">🧩 Language Awareness · pendekatan DSKP</div><p class="text-xs text-indigo-800 mt-1">Slot ini tidak memerlukan kod SK/SP khusus jika tiada kemahiran utama yang dinyatakan. ${laRef ? `Rujukan: ${escapeHTML(laRef.source)}.` : 'Rujukan DSKP tahun ini belum disediakan.'}</p>${laRef ? `<details class="text-xs mt-2"><summary class="font-bold cursor-pointer">Lihat senarai grammar DSKP Tahun ${year}</summary><p class="mt-2 leading-relaxed">${escapeHTML(laRef.grammar)}</p></details>` : ''}<div class="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3"><div><label class="field-label">Fokus Grammar / Vocabulary disahkan guru</label><textarea class="session-grammar workflow-textarea" rows="2" placeholder="Masukkan fokus berdasarkan Scheme of Work / sumber guru"></textarea></div><div><label class="field-label">Kemahiran terintegrasi (jika ada)</label><input class="session-skill workflow-input" placeholder="Contoh: Reading + Speaking" /></div></div></div>` : ''}
          <div class="max-w-xs"><label class="field-label">Aras murid</label><select class="session-level workflow-input"><option>Sederhana / Pelbagai</option><option>Cemerlang / Tinggi</option><option>Pemulihan / Galakan</option></select></div>`;
        list.appendChild(card);
    });
    document.getElementById('detected-count-badge').textContent = `${sessions.length} sesi ditemui`;
    document.getElementById('step2-container').classList.remove('hidden');
    document.getElementById('rph-progress-container')?.classList.add('hidden');
    document.getElementById('rph-result-container')?.classList.add('hidden');
    showNotification(`${sessions.length} sesi jadual ditemui. Kandungan RPT telah dipadankan untuk semakan.`);
    document.querySelectorAll('.step-chip').forEach((el,i)=>el.classList.toggle('step-active',i<2));
}

async function handleGenerateBulkRPHV2() {
    const cards = [...document.querySelectorAll('.session-card')];
    if (!cards.length) return alert('Sila semak jadual waktu dahulu.');
    const sessions = [];
    for (const card of cards) {
        const topic = card.querySelector('.session-topic')?.value.trim() || '';
        const ls = card.querySelector('.session-ls')?.value.trim() || '';
        const cs = card.querySelector('.session-cs')?.value.trim() || '';
        const la = card.dataset.languageAwareness === '1';
        const grammar = card.querySelector('.session-grammar')?.value.trim() || '';
        if (!topic || (!la && (!ls || !cs)) || (la && !grammar)) {
            alert(la ? 'Lengkapkan tajuk dan fokus Grammar/Vocabulary bagi slot Language Awareness.' : 'Sesi belum lengkap. Pastikan tajuk, SK dan SP daripada RPT telah disemak.');
            card.scrollIntoView({behavior:'smooth',block:'center'}); return;
        }
        if (!card.dataset.rptId) { alert(`RPT tidak ditemui untuk ${card.dataset.kelas} – ${card.dataset.subjek}. Muat naik RPT yang sepadan dahulu.`); return; }
        sessions.push({date:card.dataset.date,displayDate:card.dataset.displayDate,hari:card.dataset.hari,kelas:card.dataset.kelas,subjek:card.dataset.subjek,masa:card.dataset.masa,topic,learningStandard:ls,contentStandard:cs,reference:card.querySelector('.session-reference')?.value||'',level:card.querySelector('.session-level')?.value||'Sederhana / Pelbagai',rptId:card.dataset.rptId,rptWeek:card.dataset.rptWeek,languageAwareness:la,grammarFocus:grammar,integratedSkills:card.querySelector('.session-skill')?.value||'',syllabusSource:LA_SYLLABUS[card.dataset.grade]?.source||''});
    }
    if (!getActiveApiKey()) { alert('Masukkan Gemini API Key dalam Tetapan terlebih dahulu.'); changePage('settings'); return; }
    const progress=document.getElementById('rph-progress-container'), status=document.getElementById('rph-progress-status'), count=document.getElementById('rph-progress-count'), bar=document.getElementById('rph-progress-bar'), detail=document.getElementById('rph-progress-detail'), btn=document.getElementById('btn-generate-bulk');
    progress?.classList.remove('hidden'); if(btn)btn.disabled=true;
    document.querySelectorAll('.step-chip').forEach((el,i)=>el.classList.toggle('step-active',i<3));
    let completed=0, failed=0; const data=getAppData(); data.savedRPHs=data.savedRPHs||[];
    for(let i=0;i<sessions.length;i++){
        const s=sessions[i]; if(status)status.textContent=`Menjana ${i+1}/${sessions.length}: ${s.kelas} – ${s.subjek}`; if(detail)detail.textContent=`${s.displayDate} · RPT Minggu ${s.rptWeek}`;
        try {
            const g=await generateSingleRPHWithRetry(s);
            data.savedRPHs.unshift({id:Date.now()+'_'+Math.random().toString(36).slice(2,7),date:s.date,displayDate:s.displayDate,hari:s.hari,kelas:s.kelas,subjek:s.subjek,title:`RPH: ${s.subjek} (${s.kelas})`,meta:`Tarikh: ${s.displayDate} (${s.hari}) | Masa: ${s.masa}`,sub:`Subjek: ${s.subjek} | Kelas: ${s.kelas} | Tajuk: ${s.topic}`,topic:s.topic,contentStandard:s.contentStandard,learningStandard:s.learningStandard,rptReference:s.reference,rptWeek:s.rptWeek,rptId:s.rptId,languageAwareness:s.languageAwareness,grammarFocus:s.grammarFocus,integratedSkills:s.integratedSkills,syllabusSource:s.syllabusSource,objectives:g.objectives,emk:g.emk,bbb:g.bbb,induksi:g.induksi,utama:g.utama,penutup:g.penutup,refleksi:'',createdAt:new Date().toLocaleString('ms-MY')});
            saveAppData(data); completed++;
        } catch(err) { console.error(err); failed++; showNotification(`Tidak berjaya: ${s.kelas} ${s.subjek} — ${err.message}`); }
        if(count)count.textContent=`${completed} berjaya · ${failed} gagal`; if(bar)bar.style.width=`${Math.round((i+1)/sessions.length*100)}%`;
        if(i<sessions.length-1) await new Promise(r=>setTimeout(r,900));
    }
    if(status)status.textContent=`Proses selesai · ${completed} RPH dijana${failed ? ` · ${failed} gagal` : ''}.`;
    if(detail)detail.textContent='Semua RPH yang berjaya dijana telah disimpan dalam Rekod RPH.';
    if(btn)btn.disabled=false; updateDashboardStats(); renderSavedRPHs();
    showNotification(`${completed} RPH berjaya dijana.`);
}


// Pastikan butang HTML menggunakan aliran kerja baharu.
handleCheckSchedule = handleCheckScheduleV2;
handleGenerateBulkRPH = handleGenerateBulkRPHV2;
window.handleCheckSchedule = handleCheckScheduleV2;
window.handleGenerateBulkRPH = handleGenerateBulkRPHV2;


// Dashboard kini mengutamakan status RPT, bukan buku teks.
const _updateDashboardStatsLegacyV2 = updateDashboardStats;
updateDashboardStats = function() {
    _updateDashboardStatsLegacyV2();
    const count = (getAppData().rpts || []).length;
    const value = document.getElementById('stat-textbook-count');
    const badge = document.getElementById('stat-textbook-badge');
    if (value) value.textContent = `${count} RPT`;
    if (badge) {
        badge.textContent = count ? 'Sedia' : 'Belum';
        badge.className = count ? 'text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-700' : 'text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-700';
    }
};
