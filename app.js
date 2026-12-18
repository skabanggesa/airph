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
        "gemini-1.5-flash-latest",
        "gemini-1.5-flash-8b",
        "gemini-2.0-flash",
        "gemini-2.5-flash"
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

  const filteredRPH = allRPH.filter(item => {
    const inDateRange = (startDate && endDate) 
      ? (item.date >= startDate && item.date <= endDate) 
      : true;

    const text = item.refleksi || '';
    const isStillTemplate = !text || 
                            text.trim() === '' || 
                            text.trim() === '-' ||
                            text.includes('[') || 
                            text.includes(']') ||
                            text.includes('_');

    return inDateRange && isStillTemplate;
  });

  const container = document.getElementById('class-student-inputs');
  if (!container) return;
  container.innerHTML = '';

  if (filteredRPH.length === 0) {
    container.innerHTML = `
      <div class="text-center py-6">
        <p class="text-sm font-semibold text-slate-700">🎉 Semua RPH Sudah Dijana Refleksi!</p>
        <p class="text-xs text-slate-400 mt-1">Tiada RPH ber-templat [ ... ] ditemui untuk julat tarikh yang dipilih.</p>
      </div>
    `;
    document.getElementById('modal-auto-refleksi')?.classList.remove('hidden');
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

  document.getElementById('modal-auto-refleksi')?.classList.remove('hidden');
}

function closeAutoRefleksiModal() {
  document.getElementById('modal-auto-refleksi')?.classList.add('hidden');
}

function applyAutoReflections() {
    const startDate = document.getElementById('print-start-date')?.value;
    const endDate = document.getElementById('print-end-date')?.value;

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

    localStorage.setItem('classStudentCounts', JSON.stringify(classStudentCounts));

    const appData = getAppData();
    let allRPH = appData.savedRPHs || [];
    let updatedCount = 0;

    allRPH.forEach(rph => {
        if (rph.date >= startDate && rph.date <= endDate) {
            const currentRefleksi = rph.refleksi || '';
            const isRefleksiKosong = 
                !rph.refleksi || 
                currentRefleksi.trim() === '' || 
                currentRefleksi === '-' || 
                currentRefleksi.includes('____') || 
                currentRefleksi.includes('[') ||
                currentRefleksi.includes('out of');

            if (isRefleksiKosong) {
                const className = rph.sub || rph.class || rph.subject || rph.title || 'Kelas Umum';
                const total = classStudentCounts[className] || 20;
                
                const minAchieved = Math.ceil(total * 0.75); 
                const achieved = Math.floor(Math.random() * (total - minAchieved + 1)) + minAchieved;
                const notAchieved = total - achieved;

// --- 🔍 SISTEM PENGESANAN BAHASA PINTAR (VERSI REGEX) ---
const stringPencarian = (className + " " + (rph.subject || "")).toLowerCase();

// 1. Kesan Subjek Inggeris & DLP (Semua MT & SN adalah DLP)
// \b memastikan shortform bi, mt, dan sn mesti berdiri sendiri.
const isEnglish = /english|dlp|mathematics|science|matematik|sains|\bbi\b|\bmt\b|\bsn\b/.test(stringPencarian);

// 2. Kesan Subjek Agama / Jawi
// \b memastikan 'pai' dan 'ba' mesti berdiri sendiri, tidak akan mengganggu perkataan 'mencapai' atau 'baca'.
const isJawi = /pendidikan islam|\bpai\b|bahasa arab|\bba\b|tasmik|jawi|\bulum\b|quran/.test(stringPencarian);

                // --- ✍️ MASUKKAN TEKS REFLEKSI MENGIKUT BAHASA ---
                if (isJawi) {
                    // TULISAN JAWI
                    if (notAchieved === 0) {
                        rph.refleksi = `كسموا ${total} اورڠ موريد برجاي منچڤاي اوبجيکتيف ڤمبلاجرن ڤد هاري اين. لاتيهن ڤڠاياءن تله دبريکن.`;
                    } else {
                        rph.refleksi = `سراماي ${achieved} درڤد ${total} اورڠ موريد تله برجاي منچڤاي اوبجيکتيف ڤمبلاجرن دان دبريکن لاتيهن ڤڠوکوهن. ${notAchieved} اورڠ موريد يڠ بلوم مڠواساءي تله دبريکن بيمبيڠن سوسولن.`;
                    }
                } else if (isEnglish) {
                    // BAHASA INGGERIS (ENGLISH / DLP)
                    if (notAchieved === 0) {
                        rph.refleksi = `All ${total} students successfully achieved the learning objectives today. Enrichment activities were provided.`;
                    } else {
                        rph.refleksi = `${achieved} out of ${total} students achieved the learning objectives and were given reinforcement exercises. ${notAchieved} students who needed extra guidance were given remedial exercises.`;
                    }
                } else {
                    // BAHASA MELAYU RUMI (LALAI / DEFAULT)
                    if (notAchieved === 0) {
                        rph.refleksi = `Kesemua ${total} orang murid berjaya mencapai objektif pembelajaran pada hari ini. Latihan pengayaan telah diberikan.`;
                    } else {
                        rph.refleksi = `Seramai ${achieved} daripada ${total} orang murid telah berjaya mencapai objektif pembelajaran dan diberikan latihan pengukuhan. ${notAchieved} orang murid yang belum menguasai telah diberikan bimbingan susulan.`;
                    }
                }
                updatedCount++;
            }
        }
    });

    saveAppData(appData);
    closeAutoRefleksiModal();

    if (updatedCount > 0) {
        alert(`⚡ Berjaya mengisi refleksi automatik (Sokongan Pelbagai Bahasa & Jawi) untuk ${updatedCount} rekod RPH!`);
        filterAndPreviewRPH();
    } else {
        alert("⚠️ Tiada RPH dijumpai dalam julat tarikh tersebut.");
    }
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
          <ol class="mt-2 space-y-3 list-decimal pl-5">${r.weeks.map(w => `<li><div class="font-semibold text-slate-700">Minggu ${w.week}: ${escapeHTML(w.dateRange || '')}</div>${Array.isArray(w.lessons) && w.lessons.length ? `<ol class="mt-1 ml-4 list-disc space-y-1">${w.lessons.map((lesson,i)=>`<li>${escapeHTML(lesson.title || `Lesson ${i+1}`)}${lesson.contentStandard ? `<div class="text-slate-500 mt-0.5">SK: ${escapeHTML(lesson.contentStandard)}</div>` : `<div class="text-amber-700">SK: Tidak dinyatakan dalam RPT</div>`}${lesson.learningStandard ? `<div class="text-slate-500">SP: ${escapeHTML(lesson.learningStandard)}</div>` : `<div class="text-amber-700">SP: Tidak dinyatakan dalam RPT</div>`}</li>`).join('')}</ol>` : `<div class="mt-1 text-amber-700">Tiada lesson direkodkan.</div>`}</li>`).join('')}</ol>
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
    const gradeMatch = String(session.kelas || '').match(/(?:tahun|darjah)\s*(\d)/i);
    const grade = gradeMatch ? `Tahun ${gradeMatch[1]}` : '';
    const sub = String(session.subjek || '').toLowerCase();
    return (getAppData().rpts || []).find(r => {
        const subject = r.subject.toLowerCase();
        const sameSubject = (sub.includes('bahasa inggeris') || sub === 'bi' || sub.includes('english')) ? /bahasa inggeris|english|\bbi\b/.test(subject)
            : (sub.includes('reka bentuk') || sub === 'rbt') ? /rbt|reka bentuk/.test(subject) : subject.includes(sub);
        return sameSubject && (!grade || r.grade === grade);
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
  const m = String(session.kelas || '').match(/(?:tahun|darjah)\s*(\d)/i);
  return m ? m[1] : '';
}
function isLanguageAwarenessSession(week) {
  return /language\s*awareness/i.test([week?.topic, week?.contentStandard, week?.learningStandard].filter(Boolean).join(' '));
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
        const rpt=findRPTForSession(s); const week=getWeekRPT(rpt,s.date);
        const card=document.createElement('article'); card.className='session-card bg-slate-50 border border-slate-200 rounded-2xl p-4 md:p-5 space-y-4';
        Object.entries({index:i,date:s.date,displayDate:s.displayDate,hari:s.hari,kelas:s.kelas,subjek:s.subjek,masa:`${s.masaMula} - ${s.masaTamat}`}).forEach(([k,v])=>card.dataset[k]=v);
        card.dataset.rptId=rpt?.id||''; card.dataset.rptWeek=week?.week||'';
        const la=isLanguageAwarenessSession(week); const year=getSessionYear(s); const laRef=LA_SYLLABUS[year]; card.dataset.languageAwareness=la?'1':'0'; card.dataset.grade=year;
        const status = !rpt ? 'RPT belum dimuat naik/padanan subjek tidak ditemui' : !week ? 'Tiada julat Kumpulan B untuk tarikh ini' : `Minggu ${week.week} · ${week.dateRange}`;
        card.innerHTML=`
          <div class="flex flex-wrap justify-between gap-2 border-b border-slate-200 pb-3"><div class="flex flex-wrap gap-2"><span class="px-3 py-1 rounded-lg bg-blue-100 text-blue-800 text-xs font-bold">${s.displayDate} (${s.hari})</span><span class="px-3 py-1 rounded-lg bg-amber-100 text-amber-800 text-xs font-bold">${escapeHTML(s.kelas)}</span><span class="px-3 py-1 rounded-lg bg-purple-100 text-purple-800 text-xs font-bold">${escapeHTML(s.subjek)}</span></div><span class="text-xs text-slate-500">${s.masaMula} – ${s.masaTamat}</span></div>
          <div class="text-xs ${week?'text-emerald-700':'text-amber-700'} font-semibold">${escapeHTML(status)}</div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div><label class="block text-xs font-semibold mb-1">Tajuk / Fokus RPT (boleh disunting)</label><textarea class="session-topic w-full border border-slate-200 rounded-xl p-3 bg-white text-xs" rows="3" placeholder="Masukkan tajuk jika tiada padanan">${escapeHTML(week?.topic || '')}</textarea></div>
            <div><label class="block text-xs font-semibold mb-1">Learning Standard / Standard Pembelajaran</label><textarea class="session-ls w-full border border-slate-200 rounded-xl p-3 bg-white text-xs" rows="3" placeholder="${la?'Tidak berkenaan jika slot Language Awareness dan tiada kemahiran utama dipilih':'Masukkan SP'}">${escapeHTML(week?.learningStandard || '')}</textarea></div>
            <div><label class="block text-xs font-semibold mb-1">Content Standard / Standard Kandungan</label><textarea class="session-cs w-full border border-slate-200 rounded-xl p-3 bg-white text-xs" rows="2" placeholder="${la?'Tidak berkenaan jika slot Language Awareness dan tiada kemahiran utama dipilih':'Masukkan SK'}">${escapeHTML(week?.contentStandard || '')}</textarea></div>
            <div><label class="block text-xs font-semibold mb-1">Rujukan / BBM RPT</label><textarea class="session-reference w-full border border-slate-200 rounded-xl p-3 bg-white text-xs" rows="2">${escapeHTML(week?.reference || '')}</textarea></div>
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
    const models=['gemini-2.5-flash','gemini-2.0-flash','gemini-1.5-flash-latest']; let last='';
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
