(() => {
  const USER_STORAGE_KEY = "buku_ramadhan_user_v1";
  const DATA_STORAGE_PREFIX = "buku_ramadhan_data_v1_";
  const THEME_STORAGE_KEY = "buku_ramadhan_theme_v1";

  const FARDHU_LIST = [
    { key: "subuh", label: "Subuh" },
    { key: "dzuhur", label: "Dzuhur" },
    { key: "ashar", label: "Ashar" },
    { key: "maghrib", label: "Maghrib" },
    { key: "isya", label: "Isya" },
  ];

  const SUNNAH_KEYS = ["dhuha", "tahajud", "witir", "rawatib"];

  const RAMADHAN_QUOTES = [
    "“Barang siapa berpuasa Ramadhan karena iman dan mengharap pahala, diampuni dosanya yang telah lalu.”",
    "“Awal Ramadhan adalah rahmat, pertengahannya ampunan, dan akhirnya pembebasan dari api neraka.”",
    "“Sebaik-baik kalian adalah yang mempelajari Al-Qur'an dan mengajarkannya.”",
    "“Doa orang yang berpuasa tidak akan ditolak hingga ia berbuka.”",
    "“Sedekah paling utama adalah sedekah di bulan Ramadhan.”",
    "“Sholat tepat waktu adalah amalan yang paling dicintai Allah.”",
    "“Puasa bukan hanya menahan lapar dan dahaga, tetapi juga menjaga lisan dan hati.”",
    "“Jadikan setiap sujudmu di bulan suci sebagai penguat langkah menuju kebaikan.”",
    "“Satu huruf Al-Qur'an yang dibaca bernilai sepuluh kebaikan.”",
    "“Kesabaran adalah separuh dari iman, dan puasa adalah separuh dari kesabaran.”",
    "“Berlomba-lombalah dalam kebaikan selama pintu surga terbuka lebar.”",
    "“Sholat Dhuha membuka pintu rezeki dan menenangkan hati di pagi hari.”",
    "“Tahajud di sepertiga malam adalah waktu terbaik mengadu kepada Allah.”",
    "“Senyum kepada saudaramu adalah sedekah yang paling mudah.”",
    "“Jangan sia-siakan hari di bulan Ramadhan tanpa amal saleh.”",
    "“Hati yang bersyukur akan selalu menemukan ketenangan.”",
    "“Al-Qur'an akan datang memberi syafaat bagi pembacanya di hari kiamat.”",
    "“Perbanyak istighfar, karena Allah Maha Pengampun lagi Maha Penyayang.”",
    "“Kebaikan kecil yang dilakukan rutin lebih dicintai Allah daripada yang besar namun terputus.”",
    "“Masuklah ke sepuluh malam terakhir dengan semangat ibadah terbaikmu.”",
    "“Malam Lailatul Qadar lebih baik daripada seribu bulan.”",
    "“Doa terbaik di malam Lailatul Qadar: Allahumma innaka 'afuwwun tuhibbul 'afwa fa'fu 'anni.”",
    "“Menahan amarah saat berpuasa adalah tanda kekuatan jiwa yang sejati.”",
    "“Berbuat baiklah kepada orang tua, karena ridha Allah ada pada ridha keduanya.”",
    "“Setiap langkah menuju masjid untuk sholat berjamaah mengangkat derajatmu.”",
    "“Ilmu yang bermanfaat adalah bekal yang tak pernah habis.”",
    "“Jaga sholat lima waktu, maka Allah akan menjaga urusanmu.”",
    "“Ramadhan mengajarkan kita arti empati dan kepedulian terhadap sesama.”",
    "“Akhiri Ramadhan dengan taubat, syukur, dan semangat istiqamah.”",
    "“Taqabbalallahu minna wa minkum, semoga amal ibadah kita diterima Allah SWT.”",
  ];

  // DOM Elements
  const loginView = document.getElementById("login-view");
  const appView = document.getElementById("app-view");
  const loginForm = document.getElementById("login-form");
  const inputNama = document.getElementById("input-nama");
  const inputNisn = document.getElementById("input-nisn");
  const loginError = document.getElementById("login-error");
  const welcomeText = document.getElementById("welcome-text");
  const dailyQuoteEl = document.getElementById("daily-quote");
  const themeToggleBtn = document.getElementById("theme-toggle-btn");
  const logoutBtn = document.getElementById("logout-btn");

  const tabBtns = document.querySelectorAll(".tab-btn");
  const dailySection = document.getElementById("daily-section");
  const recapSection = document.getElementById("recap-section");

  const daySelect = document.getElementById("day-select");
  const prevDayBtn = document.getElementById("prev-day-btn");
  const nextDayBtn = document.getElementById("next-day-btn");
  const dayCardsContainer = document.getElementById("day-cards-container");
  const streakCountEl = document.getElementById("streak-count");

  const progressPercent = document.getElementById("progress-percent");
  const progressFill = document.getElementById("progress-fill");
  const progressBarRole = document.getElementById("progress-bar-role");

  const fardhuListEl = document.getElementById("fardhu-list");
  const sunnahInputs = document.querySelectorAll("[data-sunnah]");

  const tarawihRadios = document.querySelectorAll('input[name="tarawih-status"]');
  const tarawihRakaatWrap = document.getElementById("tarawih-rakaat-wrap");
  const tarawihRakaatInput = document.getElementById("tarawih-rakaat");

  const puasaRadios = document.querySelectorAll('input[name="puasa-status"]');
  const puasaAlasanWrap = document.getElementById("puasa-alasan-wrap");
  const puasaAlasanInput = document.getElementById("puasa-alasan");

  const tadarusCheck = document.getElementById("tadarus-check");
  const tadarusJuz = document.getElementById("tadarus-juz");
  const tadarusHalaman = document.getElementById("tadarus-halaman");
  const catatanMateri = document.getElementById("catatan-materi");

  const saveBtn = document.getElementById("save-btn");
  const toastEl = document.getElementById("toast");
  const recapTbody = document.getElementById("recap-tbody");

  let currentUser = null;
  let currentDay = 1;
  let allDaysData = {};
  let toastTimer = null;

  function sanitizeText(str) {
    return String(str)
      .replace(/[&<>"']/g, (ch) => {
        const map = {
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        };
        return map[ch];
      })
      .trim();
  }

  function createEmptyDay() {
    return {
      fardhu: {
        subuh: "",
        dzuhur: "",
        ashar: "",
        maghrib: "",
        isya: "",
      },
      sunnah: {
        dhuha: false,
        tahajud: false,
        witir: false,
        rawatib: false,
      },
      tarawih: {
        status: "",
        rakaat: "",
      },
      puasa: {
        status: "",
        alasan: "",
      },
      tadarus: {
        done: false,
        juz: "",
        halaman: "",
      },
      materi: "",
    };
  }

  function triggerPop(el) {
    if (!el) return;
    el.classList.remove("pop-animate");
    void el.offsetWidth;
    el.classList.add("pop-animate");
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2000);
  }

  function getUserDataKey(nisn) {
    return DATA_STORAGE_PREFIX + nisn;
  }

  function loadAllDaysData() {
    if (!currentUser) return {};
    try {
      const raw = localStorage.getItem(getUserDataKey(currentUser.nisn));
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveAllDaysData() {
    if (!currentUser) return;
    localStorage.setItem(getUserDataKey(currentUser.nisn), JSON.stringify(allDaysData));
    updateStreakUI();
  }

  function getDayData(day) {
    const key = String(day);
    if (!allDaysData[key]) {
      allDaysData[key] = createEmptyDay();
    }
    return allDaysData[key];
  }

  function isDayTouched(data) {
    const hasFardhu = FARDHU_LIST.some((f) => Boolean(data.fardhu[f.key]));
    const hasSunnah = SUNNAH_KEYS.some((k) => Boolean(data.sunnah[k]));
    const hasTarawih = Boolean(data.tarawih.status);
    const hasPuasa = Boolean(data.puasa.status);
    const hasTadarus = Boolean(data.tadarus.done || data.tadarus.juz || data.tadarus.halaman);
    const hasMateri = Boolean(data.materi && data.materi.trim());
    return hasFardhu || hasSunnah || hasTarawih || hasPuasa || hasTadarus || hasMateri;
  }

  function calculateDayProgress(dayData) {
    // Total 9 poin utama: 5 fardhu + 1 sunnah (min 1) + 1 tarawih + 1 puasa + 1 tadarus
    let score = 0;
    const total = 9;

    FARDHU_LIST.forEach((item) => {
      const val = dayData.fardhu[item.key];
      if (val === "berjamaah" || val === "sendiri") {
        score += 1;
      }
    });

    if (SUNNAH_KEYS.some((k) => dayData.sunnah[k])) {
      score += 1;
    }

    if (dayData.tarawih.status === "ikut") {
      score += 1;
    }

    if (dayData.puasa.status === "penuh") {
      score += 1;
    }

    if (dayData.tadarus.done) {
      score += 1;
    }

    return Math.round((score / total) * 100);
  }

  function calculateMaxFastingStreak() {
    let maxStreak = 0;
    let currentStreak = 0;
    for (let d = 1; d <= 30; d++) {
      const data = allDaysData[String(d)];
      if (data && data.puasa && data.puasa.status === "penuh") {
        currentStreak += 1;
        if (currentStreak > maxStreak) maxStreak = currentStreak;
      } else {
        currentStreak = 0;
      }
    }
    return maxStreak;
  }

  function updateStreakUI() {
    streakCountEl.textContent = String(calculateMaxFastingStreak());
  }

  function updateProgressUI(dayData) {
    const pct = calculateDayProgress(dayData);
    progressPercent.textContent = `${pct}%`;
    progressFill.style.width = `${pct}%`;
    progressBarRole.setAttribute("aria-valuenow", String(pct));
  }

  function renderDayOptions() {
    daySelect.innerHTML = "";
    for (let d = 1; d <= 30; d++) {
      const opt = document.createElement("option");
      opt.value = String(d);
      opt.textContent = `Hari ke-${d} Ramadhan`;
      daySelect.appendChild(opt);
    }
  }

  function renderFardhuControls() {
    fardhuListEl.innerHTML = "";
    FARDHU_LIST.forEach((item) => {
      const row = document.createElement("div");
      row.className = "fardhu-row";

      const name = document.createElement("span");
      name.className = "fardhu-name";
      name.textContent = item.label;

      const optionsWrap = document.createElement("div");
      optionsWrap.className = "fardhu-options";

      [
        { value: "berjamaah", label: "Berjamaah" },
        { value: "sendiri", label: "Sendiri" },
        { value: "tidak", label: "Tidak" },
      ].forEach((opt) => {
        const label = document.createElement("label");
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = `fardhu-${item.key}`;
        radio.value = opt.value;
        radio.addEventListener("change", () => {
          const dayData = getDayData(currentDay);
          dayData.fardhu[item.key] = opt.value;
          triggerPop(label);
          saveAllDaysData();
          updateProgressUI(dayData);
        });

        const span = document.createElement("span");
        span.textContent = opt.label;

        label.appendChild(radio);
        label.appendChild(span);
        optionsWrap.appendChild(label);
      });

      row.appendChild(name);
      row.appendChild(optionsWrap);
      fardhuListEl.appendChild(row);
    });
  }

  function loadDayIntoForm(day) {
    currentDay = day;
    daySelect.value = String(day);
    prevDayBtn.disabled = day <= 1;
    nextDayBtn.disabled = day >= 30;

    // Quote Ramadhan berganti tiap hari
    dailyQuoteEl.textContent = RAMADHAN_QUOTES[(day - 1) % RAMADHAN_QUOTES.length];

    // Animasi halus saat pindah hari
    dayCardsContainer.classList.remove("fade-in");
    void dayCardsContainer.offsetWidth;
    dayCardsContainer.classList.add("fade-in");

    const data = getDayData(day);

    // Fardhu
    FARDHU_LIST.forEach((item) => {
      const val = data.fardhu[item.key] || "";
      document.querySelectorAll(`input[name="fardhu-${item.key}"]`).forEach((r) => {
        r.checked = r.value === val;
      });
    });

    // Sunnah
    sunnahInputs.forEach((cb) => {
      const key = cb.dataset.sunnah;
      cb.checked = Boolean(data.sunnah[key]);
    });

    // Tarawih
    const tarawihStatus = data.tarawih.status || "";
    tarawihRadios.forEach((r) => {
      r.checked = r.value === tarawihStatus;
    });
    tarawihRakaatWrap.hidden = tarawihStatus !== "ikut";
    tarawihRakaatInput.value = data.tarawih.rakaat || "";

    // Puasa
    const puasaStatus = data.puasa.status || "";
    puasaRadios.forEach((r) => {
      r.checked = r.value === puasaStatus;
    });
    puasaAlasanWrap.hidden = puasaStatus !== "tidak";
    puasaAlasanInput.value = data.puasa.alasan || "";

    // Tadarus
    tadarusCheck.checked = Boolean(data.tadarus.done);
    tadarusJuz.value = data.tadarus.juz || "";
    tadarusHalaman.value = data.tadarus.halaman || "";

    // Materi
    catatanMateri.value = data.materi || "";

    updateProgressUI(data);
    updateStreakUI();
  }

  function renderRecapTable() {
    recapTbody.innerHTML = "";

    for (let d = 1; d <= 30; d++) {
      const data = allDaysData[String(d)];
      const tr = document.createElement("tr");
      tr.addEventListener("click", () => {
        switchTab("daily-section");
        loadDayIntoForm(d);
      });

      if (!data || !isDayTouched(data)) {
        const emptyCells = [`Hari ${d}`, "-", "-", "-", "-", "-", "-"];
        emptyCells.forEach((text) => {
          const td = document.createElement("td");
          td.textContent = text;
          tr.appendChild(td);
        });
        recapTbody.appendChild(tr);
        continue;
      }

      const fardhuFilled = FARDHU_LIST.some((f) => Boolean(data.fardhu[f.key]));
      const fardhuCount = FARDHU_LIST.filter(
        (f) => data.fardhu[f.key] === "berjamaah" || data.fardhu[f.key] === "sendiri"
      ).length;
      const fardhuText = fardhuFilled ? `${fardhuCount}/5` : "-";

      const sunnahCount = SUNNAH_KEYS.filter((k) => data.sunnah[k]).length;
      const sunnahText = sunnahCount > 0 ? `${sunnahCount}/4` : "-";

      let tarawihText = "-";
      if (data.tarawih.status === "ikut") {
        tarawihText = `Ikut${data.tarawih.rakaat ? ` (${data.tarawih.rakaat} rkt)` : ""}`;
      } else if (data.tarawih.status === "tidak") {
        tarawihText = "Tidak";
      }

      let puasaText = "-";
      if (data.puasa.status === "penuh") {
        puasaText = "Penuh";
      } else if (data.puasa.status === "tidak") {
        puasaText = "Tidak";
      }

      const tadarusText = data.tadarus.done
        ? `${data.tadarus.juz || 0} juz / ${data.tadarus.halaman || 0} hal`
        : "-";

      const pct = calculateDayProgress(data);

      const cells = [
        `Hari ${d}`,
        fardhuText,
        sunnahText,
        tarawihText,
        puasaText,
        tadarusText,
        `${pct}%`,
      ];

      cells.forEach((text) => {
        const td = document.createElement("td");
        td.textContent = text;
        tr.appendChild(td);
      });

      recapTbody.appendChild(tr);
    }
  }

  function switchTab(targetId) {
    tabBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === targetId);
    });
    dailySection.hidden = targetId !== "daily-section";
    recapSection.hidden = targetId !== "recap-section";

    if (targetId === "recap-section") {
      renderRecapTable();
    }
  }

  function applyTheme(isDark) {
    document.body.classList.toggle("dark-mode", isDark);
    themeToggleBtn.textContent = isDark ? "☀️" : "🌙";
    localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
  }

  function showApp(user) {
    currentUser = user;
    allDaysData = loadAllDaysData();

    welcomeText.textContent = `Selamat Datang, ${user.nama}`;
    loginView.hidden = true;
    appView.hidden = false;

    loadDayIntoForm(currentDay);
  }

  function showLogin() {
    currentUser = null;
    appView.hidden = true;
    loginView.hidden = false;
    loginForm.reset();
    loginError.hidden = true;
  }

  // Event Listeners: Login & Logout
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const rawNama = inputNama.value.trim();
    const rawNisn = inputNisn.value.trim();

    if (!rawNama || !rawNisn) {
      loginError.textContent = "Nama Lengkap dan NISN tidak boleh kosong.";
      loginError.hidden = false;
      return;
    }

    const cleanUser = {
      nama: sanitizeText(rawNama),
      nisn: sanitizeText(rawNisn),
    };

    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(cleanUser));
    loginError.hidden = true;
    showApp(cleanUser);
  });

  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem(USER_STORAGE_KEY);
    showLogin();
  });

  themeToggleBtn.addEventListener("click", () => {
    const isDark = !document.body.classList.contains("dark-mode");
    applyTheme(isDark);
  });

  // Event Listeners: Tabs & Day Navigation
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  daySelect.addEventListener("change", () => {
    loadDayIntoForm(Number(daySelect.value));
  });

  prevDayBtn.addEventListener("click", () => {
    if (currentDay > 1) loadDayIntoForm(currentDay - 1);
  });

  nextDayBtn.addEventListener("click", () => {
    if (currentDay < 30) loadDayIntoForm(currentDay + 1);
  });

  // Event Listeners: Sunnah
  sunnahInputs.forEach((cb) => {
    cb.addEventListener("change", () => {
      const data = getDayData(currentDay);
      data.sunnah[cb.dataset.sunnah] = cb.checked;
      triggerPop(cb.closest(".check-card"));
      saveAllDaysData();
      updateProgressUI(data);
    });
  });

  // Event Listeners: Tarawih
  tarawihRadios.forEach((r) => {
    r.addEventListener("change", () => {
      const data = getDayData(currentDay);
      data.tarawih.status = r.value;
      tarawihRakaatWrap.hidden = r.value !== "ikut";
      triggerPop(r.closest(".radio-pill"));
      saveAllDaysData();
      updateProgressUI(data);
    });
  });

  tarawihRakaatInput.addEventListener("input", () => {
    const data = getDayData(currentDay);
    data.tarawih.rakaat = sanitizeText(tarawihRakaatInput.value);
    saveAllDaysData();
  });

  // Event Listeners: Puasa
  puasaRadios.forEach((r) => {
    r.addEventListener("change", () => {
      const data = getDayData(currentDay);
      data.puasa.status = r.value;
      puasaAlasanWrap.hidden = r.value !== "tidak";
      triggerPop(r.closest(".radio-pill"));
      saveAllDaysData();
      updateProgressUI(data);
    });
  });

  puasaAlasanInput.addEventListener("input", () => {
    const data = getDayData(currentDay);
    data.puasa.alasan = sanitizeText(puasaAlasanInput.value);
    saveAllDaysData();
  });

  // Event Listeners: Tadarus
  tadarusCheck.addEventListener("change", () => {
    const data = getDayData(currentDay);
    data.tadarus.done = tadarusCheck.checked;
    triggerPop(tadarusCheck.closest(".check-inline"));
    saveAllDaysData();
    updateProgressUI(data);
  });

  tadarusJuz.addEventListener("input", () => {
    const data = getDayData(currentDay);
    data.tadarus.juz = sanitizeText(tadarusJuz.value);
    saveAllDaysData();
  });

  tadarusHalaman.addEventListener("input", () => {
    const data = getDayData(currentDay);
    data.tadarus.halaman = sanitizeText(tadarusHalaman.value);
    saveAllDaysData();
  });

  // Event Listeners: Catatan Materi
  catatanMateri.addEventListener("input", () => {
    const data = getDayData(currentDay);
    data.materi = sanitizeText(catatanMateri.value);
    saveAllDaysData();
  });

  // Tombol Simpan eksplisit
  saveBtn.addEventListener("click", () => {
    saveAllDaysData();
    showToast("✅ Tersimpan!");
  });

  // Init
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  applyTheme(savedTheme === "dark");

  renderDayOptions();
  renderFardhuControls();

  try {
    const savedUser = localStorage.getItem(USER_STORAGE_KEY);
    if (savedUser) {
      const parsed = JSON.parse(savedUser);
      if (parsed && parsed.nama && parsed.nisn) {
        showApp(parsed);
        return;
      }
    }
  } catch {
    localStorage.removeItem(USER_STORAGE_KEY);
  }

  showLogin();
})();
(() => {
  const USER_STORAGE_KEY = "buku_ramadhan_user_v1";
  const DATA_STORAGE_PREFIX = "buku_ramadhan_data_v1_";
  const THEME_STORAGE_KEY = "buku_ramadhan_theme_v1";

  const FARDHU_LIST = [
    { key: "subuh", label: "Subuh" },
    { key: "dzuhur", label: "Dzuhur" },
    { key: "ashar", label: "Ashar" },
    { key: "maghrib", label: "Maghrib" },
    { key: "isya", label: "Isya" },
  ];

  const SUNNAH_KEYS = ["dhuha", "tahajud", "witir", "rawatib"];

  const RAMADHAN_QUOTES = [
    "“Barang siapa berpuasa Ramadhan karena iman dan mengharap pahala, diampuni dosanya yang telah lalu.”",
    "“Awal Ramadhan adalah rahmat, pertengahannya ampunan, dan akhirnya pembebasan dari api neraka.”",
    "“Sebaik-baik kalian adalah yang mempelajari Al-Qur'an dan mengajarkannya.”",
    "“Doa orang yang berpuasa tidak akan ditolak hingga ia berbuka.”",
    "“Sedekah paling utama adalah sedekah di bulan Ramadhan.”",
    "“Sholat tepat waktu adalah amalan yang paling dicintai Allah.”",
    "“Puasa bukan hanya menahan lapar dan dahaga, tetapi juga menjaga lisan dan hati.”",
    "“Jadikan setiap sujudmu di bulan suci sebagai penguat langkah menuju kebaikan.”",
    "“Satu huruf Al-Qur'an yang dibaca bernilai sepuluh kebaikan.”",
    "“Kesabaran adalah separuh dari iman, dan puasa adalah separuh dari kesabaran.”",
    "“Berlomba-lombalah dalam kebaikan selama pintu surga terbuka lebar.”",
    "“Sholat Dhuha membuka pintu rezeki dan menenangkan hati di pagi hari.”",
    "“Tahajud di sepertiga malam adalah waktu terbaik mengadu kepada Allah.”",
    "“Senyum kepada saudaramu adalah sedekah yang paling mudah.”",
    "“Jangan sia-siakan hari di bulan Ramadhan tanpa amal saleh.”",
    "“Hati yang bersyukur akan selalu menemukan ketenangan.”",
    "“Al-Qur'an akan datang memberi syafaat bagi pembacanya di hari kiamat.”",
    "“Perbanyak istighfar, karena Allah Maha Pengampun lagi Maha Penyayang.”",
    "“Kebaikan kecil yang dilakukan rutin lebih dicintai Allah daripada yang besar namun terputus.”",
    "“Masuklah ke sepuluh malam terakhir dengan semangat ibadah terbaikmu.”",
    "“Malam Lailatul Qadar lebih baik daripada seribu bulan.”",
    "“Doa terbaik di malam Lailatul Qadar: Allahumma innaka 'afuwwun tuhibbul 'afwa fa'fu 'anni.”",
    "“Menahan amarah saat berpuasa adalah tanda kekuatan jiwa yang sejati.”",
    "“Berbuat baiklah kepada orang tua, karena ridha Allah ada pada ridha keduanya.”",
    "“Setiap langkah menuju masjid untuk sholat berjamaah mengangkat derajatmu.”",
    "“Ilmu yang bermanfaat adalah bekal yang tak pernah habis.”",
    "“Jaga sholat lima waktu, maka Allah akan menjaga urusanmu.”",
    "“Ramadhan mengajarkan kita arti empati dan kepedulian terhadap sesama.”",
    "“Akhiri Ramadhan dengan taubat, syukur, dan semangat istiqamah.”",
    "“Taqabbalallahu minna wa minkum, semoga amal ibadah kita diterima Allah SWT.”",
  ];

  // DOM Elements
  const loginView = document.getElementById("login-view");
  const appView = document.getElementById("app-view");
  const loginForm = document.getElementById("login-form");
  const inputNama = document.getElementById("input-nama");
  const inputNisn = document.getElementById("input-nisn");
  const loginError = document.getElementById("login-error");
  const welcomeText = document.getElementById("welcome-text");
  const dailyQuoteEl = document.getElementById("daily-quote");
  const themeToggleBtn = document.getElementById("theme-toggle-btn");
  const logoutBtn = document.getElementById("logout-btn");

  const tabBtns = document.querySelectorAll(".tab-btn");
  const dailySection = document.getElementById("daily-section");
  const recapSection = document.getElementById("recap-section");

  const daySelect = document.getElementById("day-select");
  const prevDayBtn = document.getElementById("prev-day-btn");
  const nextDayBtn = document.getElementById("next-day-btn");
  const dayCardsContainer = document.getElementById("day-cards-container");
  const streakCountEl = document.getElementById("streak-count");

  const progressPercent = document.getElementById("progress-percent");
  const progressFill = document.getElementById("progress-fill");
  const progressBarRole = document.getElementById("progress-bar-role");

  const fardhuListEl = document.getElementById("fardhu-list");
  const sunnahInputs = document.querySelectorAll("[data-sunnah]");

  const tarawihRadios = document.querySelectorAll('input[name="tarawih-status"]');
  const tarawihRakaatWrap = document.getElementById("tarawih-rakaat-wrap");
  const tarawihRakaatInput = document.getElementById("tarawih-rakaat");

  const puasaRadios = document.querySelectorAll('input[name="puasa-status"]');
  const puasaAlasanWrap = document.getElementById("puasa-alasan-wrap");
  const puasaAlasanInput = document.getElementById("puasa-alasan");

  const tadarusCheck = document.getElementById("tadarus-check");
  const tadarusJuz = document.getElementById("tadarus-juz");
  const tadarusHalaman = document.getElementById("tadarus-halaman");
  const catatanMateri = document.getElementById("catatan-materi");

  const saveBtn = document.getElementById("save-btn");
  const toastEl = document.getElementById("toast");
  const recapTbody = document.getElementById("recap-tbody");

  let currentUser = null;
  let currentDay = 1;
  let allDaysData = {};
  let toastTimer = null;

  function sanitizeText(str) {
    return String(str)
      .replace(/[&<>"']/g, (ch) => {
        const map = {
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        };
        return map[ch];
      })
      .trim();
  }

  function createEmptyDay() {
    return {
      fardhu: {
        subuh: "",
        dzuhur: "",
        ashar: "",
        maghrib: "",
        isya: "",
      },
      sunnah: {
        dhuha: false,
        tahajud: false,
        witir: false,
        rawatib: false,
      },
      tarawih: {
        status: "",
        rakaat: "",
      },
      puasa: {
        status: "",
        alasan: "",
      },
      tadarus: {
        done: false,
        juz: "",
        halaman: "",
      },
      materi: "",
    };
  }

  function triggerPop(el) {
    if (!el) return;
    el.classList.remove("pop-animate");
    void el.offsetWidth;
    el.classList.add("pop-animate");
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2000);
  }

  function getUserDataKey(nisn) {
    return DATA_STORAGE_PREFIX + nisn;
  }

  function loadAllDaysData() {
    if (!currentUser) return {};
    try {
      const raw = localStorage.getItem(getUserDataKey(currentUser.nisn));
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveAllDaysData() {
    if (!currentUser) return;
    localStorage.setItem(getUserDataKey(currentUser.nisn), JSON.stringify(allDaysData));
    updateStreakUI();
  }

  function getDayData(day) {
    const key = String(day);
    if (!allDaysData[key]) {
      allDaysData[key] = createEmptyDay();
    }
    return allDaysData[key];
  }

  function isDayTouched(data) {
    const hasFardhu = FARDHU_LIST.some((f) => Boolean(data.fardhu[f.key]));
    const hasSunnah = SUNNAH_KEYS.some((k) => Boolean(data.sunnah[k]));
    const hasTarawih = Boolean(data.tarawih.status);
    const hasPuasa = Boolean(data.puasa.status);
    const hasTadarus = Boolean(data.tadarus.done || data.tadarus.juz || data.tadarus.halaman);
    const hasMateri = Boolean(data.materi && data.materi.trim());
    return hasFardhu || hasSunnah || hasTarawih || hasPuasa || hasTadarus || hasMateri;
  }

  function calculateDayProgress(dayData) {
    // Total 9 poin utama: 5 fardhu + 1 sunnah (min 1) + 1 tarawih + 1 puasa + 1 tadarus
    let score = 0;
    const total = 9;

    FARDHU_LIST.forEach((item) => {
      const val = dayData.fardhu[item.key];
      if (val === "berjamaah" || val === "sendiri") {
        score += 1;
      }
    });

    if (SUNNAH_KEYS.some((k) => dayData.sunnah[k])) {
      score += 1;
    }

    if (dayData.tarawih.status === "ikut") {
      score += 1;
    }

    if (dayData.puasa.status === "penuh") {
      score += 1;
    }

    if (dayData.tadarus.done) {
      score += 1;
    }

    return Math.round((score / total) * 100);
  }

  function calculateMaxFastingStreak() {
    let maxStreak = 0;
    let currentStreak = 0;
    for (let d = 1; d <= 30; d++) {
      const data = allDaysData[String(d)];
      if (data && data.puasa && data.puasa.status === "penuh") {
        currentStreak += 1;
        if (currentStreak > maxStreak) maxStreak = currentStreak;
      } else {
        currentStreak = 0;
      }
    }
    return maxStreak;
  }

  function updateStreakUI() {
    streakCountEl.textContent = String(calculateMaxFastingStreak());
  }

  function updateProgressUI(dayData) {
    const pct = calculateDayProgress(dayData);
    progressPercent.textContent = `${pct}%`;
    progressFill.style.width = `${pct}%`;
    progressBarRole.setAttribute("aria-valuenow", String(pct));
  }

  function renderDayOptions() {
    daySelect.innerHTML = "";
    for (let d = 1; d <= 30; d++) {
      const opt = document.createElement("option");
      opt.value = String(d);
      opt.textContent = `Hari ke-${d} Ramadhan`;
      daySelect.appendChild(opt);
    }
  }

  function renderFardhuControls() {
    fardhuListEl.innerHTML = "";
    FARDHU_LIST.forEach((item) => {
      const row = document.createElement("div");
      row.className = "fardhu-row";

      const name = document.createElement("span");
      name.className = "fardhu-name";
      name.textContent = item.label;

      const optionsWrap = document.createElement("div");
      optionsWrap.className = "fardhu-options";

      [
        { value: "berjamaah", label: "Berjamaah" },
        { value: "sendiri", label: "Sendiri" },
        { value: "tidak", label: "Tidak" },
      ].forEach((opt) => {
        const label = document.createElement("label");
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = `fardhu-${item.key}`;
        radio.value = opt.value;
        radio.addEventListener("change", () => {
          const dayData = getDayData(currentDay);
          dayData.fardhu[item.key] = opt.value;
          triggerPop(label);
          saveAllDaysData();
          updateProgressUI(dayData);
        });

        const span = document.createElement("span");
        span.textContent = opt.label;

        label.appendChild(radio);
        label.appendChild(span);
        optionsWrap.appendChild(label);
      });

      row.appendChild(name);
      row.appendChild(optionsWrap);
      fardhuListEl.appendChild(row);
    });
  }

  function loadDayIntoForm(day) {
    currentDay = day;
    daySelect.value = String(day);
    prevDayBtn.disabled = day <= 1;
    nextDayBtn.disabled = day >= 30;

    // Quote Ramadhan berganti tiap hari
    dailyQuoteEl.textContent = RAMADHAN_QUOTES[(day - 1) % RAMADHAN_QUOTES.length];

    // Animasi halus saat pindah hari
    dayCardsContainer.classList.remove("fade-in");
    void dayCardsContainer.offsetWidth;
    dayCardsContainer.classList.add("fade-in");

    const data = getDayData(day);

    // Fardhu
    FARDHU_LIST.forEach((item) => {
      const val = data.fardhu[item.key] || "";
      document.querySelectorAll(`input[name="fardhu-${item.key}"]`).forEach((r) => {
        r.checked = r.value === val;
      });
    });

    // Sunnah
    sunnahInputs.forEach((cb) => {
      const key = cb.dataset.sunnah;
      cb.checked = Boolean(data.sunnah[key]);
    });

    // Tarawih
    const tarawihStatus = data.tarawih.status || "";
    tarawihRadios.forEach((r) => {
      r.checked = r.value === tarawihStatus;
    });
    tarawihRakaatWrap.hidden = tarawihStatus !== "ikut";
    tarawihRakaatInput.value = data.tarawih.rakaat || "";

    // Puasa
    const puasaStatus = data.puasa.status || "";
    puasaRadios.forEach((r) => {
      r.checked = r.value === puasaStatus;
    });
    puasaAlasanWrap.hidden = puasaStatus !== "tidak";
    puasaAlasanInput.value = data.puasa.alasan || "";

    // Tadarus
    tadarusCheck.checked = Boolean(data.tadarus.done);
    tadarusJuz.value = data.tadarus.juz || "";
    tadarusHalaman.value = data.tadarus.halaman || "";

    // Materi
    catatanMateri.value = data.materi || "";

    updateProgressUI(data);
    updateStreakUI();
  }

  function renderRecapTable() {
    recapTbody.innerHTML = "";

    for (let d = 1; d <= 30; d++) {
      const data = allDaysData[String(d)];
      const tr = document.createElement("tr");
      tr.addEventListener("click", () => {
        switchTab("daily-section");
        loadDayIntoForm(d);
      });

      if (!data || !isDayTouched(data)) {
        const emptyCells = [`Hari ${d}`, "-", "-", "-", "-", "-", "-"];
        emptyCells.forEach((text) => {
          const td = document.createElement("td");
          td.textContent = text;
          tr.appendChild(td);
        });
        recapTbody.appendChild(tr);
        continue;
      }

      const fardhuFilled = FARDHU_LIST.some((f) => Boolean(data.fardhu[f.key]));
      const fardhuCount = FARDHU_LIST.filter(
        (f) => data.fardhu[f.key] === "berjamaah" || data.fardhu[f.key] === "sendiri"
      ).length;
      const fardhuText = fardhuFilled ? `${fardhuCount}/5` : "-";

      const sunnahCount = SUNNAH_KEYS.filter((k) => data.sunnah[k]).length;
      const sunnahText = sunnahCount > 0 ? `${sunnahCount}/4` : "-";

      let tarawihText = "-";
      if (data.tarawih.status === "ikut") {
        tarawihText = `Ikut${data.tarawih.rakaat ? ` (${data.tarawih.rakaat} rkt)` : ""}`;
      } else if (data.tarawih.status === "tidak") {
        tarawihText = "Tidak";
      }

      let puasaText = "-";
      if (data.puasa.status === "penuh") {
        puasaText = "Penuh";
      } else if (data.puasa.status === "tidak") {
        puasaText = "Tidak";
      }

      const tadarusText = data.tadarus.done
        ? `${data.tadarus.juz || 0} juz / ${data.tadarus.halaman || 0} hal`
        : "-";

      const pct = calculateDayProgress(data);

      const cells = [
        `Hari ${d}`,
        fardhuText,
        sunnahText,
        tarawihText,
        puasaText,
        tadarusText,
        `${pct}%`,
      ];

      cells.forEach((text) => {
        const td = document.createElement("td");
        td.textContent = text;
        tr.appendChild(td);
      });

      recapTbody.appendChild(tr);
    }
  }

  function switchTab(targetId) {
    tabBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === targetId);
    });
    dailySection.hidden = targetId !== "daily-section";
    recapSection.hidden = targetId !== "recap-section";

    if (targetId === "recap-section") {
      renderRecapTable();
    }
  }

  function applyTheme(isDark) {
    document.body.classList.toggle("dark-mode", isDark);
    themeToggleBtn.textContent = isDark ? "☀️" : "🌙";
    localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
  }

  function showApp(user) {
    currentUser = user;
    allDaysData = loadAllDaysData();

    welcomeText.textContent = `Selamat Datang, ${user.nama}`;
    loginView.hidden = true;
    appView.hidden = false;

    loadDayIntoForm(currentDay);
  }

  function showLogin() {
    currentUser = null;
    appView.hidden = true;
    loginView.hidden = false;
    loginForm.reset();
    loginError.hidden = true;
  }

  // Event Listeners: Login & Logout
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const rawNama = inputNama.value.trim();
    const rawNisn = inputNisn.value.trim();

    if (!rawNama || !rawNisn) {
      loginError.textContent = "Nama Lengkap dan NISN tidak boleh kosong.";
      loginError.hidden = false;
      return;
    }

    const cleanUser = {
      nama: sanitizeText(rawNama),
      nisn: sanitizeText(rawNisn),
    };

    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(cleanUser));
    loginError.hidden = true;
    showApp(cleanUser);
  });

  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem(USER_STORAGE_KEY);
    showLogin();
  });

  themeToggleBtn.addEventListener("click", () => {
    const isDark = !document.body.classList.contains("dark-mode");
    applyTheme(isDark);
  });

  // Event Listeners: Tabs & Day Navigation
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  daySelect.addEventListener("change", () => {
    loadDayIntoForm(Number(daySelect.value));
  });

  prevDayBtn.addEventListener("click", () => {
    if (currentDay > 1) loadDayIntoForm(currentDay - 1);
  });

  nextDayBtn.addEventListener("click", () => {
    if (currentDay < 30) loadDayIntoForm(currentDay + 1);
  });

  // Event Listeners: Sunnah
  sunnahInputs.forEach((cb) => {
    cb.addEventListener("change", () => {
      const data = getDayData(currentDay);
      data.sunnah[cb.dataset.sunnah] = cb.checked;
      triggerPop(cb.closest(".check-card"));
      saveAllDaysData();
      updateProgressUI(data);
    });
  });

  // Event Listeners: Tarawih
  tarawihRadios.forEach((r) => {
    r.addEventListener("change", () => {
      const data = getDayData(currentDay);
      data.tarawih.status = r.value;
      tarawihRakaatWrap.hidden = r.value !== "ikut";
      triggerPop(r.closest(".radio-pill"));
      saveAllDaysData();
      updateProgressUI(data);
    });
  });

  tarawihRakaatInput.addEventListener("input", () => {
    const data = getDayData(currentDay);
    data.tarawih.rakaat = sanitizeText(tarawihRakaatInput.value);
    saveAllDaysData();
  });

  // Event Listeners: Puasa
  puasaRadios.forEach((r) => {
    r.addEventListener("change", () => {
      const data = getDayData(currentDay);
      data.puasa.status = r.value;
      puasaAlasanWrap.hidden = r.value !== "tidak";
      triggerPop(r.closest(".radio-pill"));
      saveAllDaysData();
      updateProgressUI(data);
    });
  });

  puasaAlasanInput.addEventListener("input", () => {
    const data = getDayData(currentDay);
    data.puasa.alasan = sanitizeText(puasaAlasanInput.value);
    saveAllDaysData();
  });

  // Event Listeners: Tadarus
  tadarusCheck.addEventListener("change", () => {
    const data = getDayData(currentDay);
    data.tadarus.done = tadarusCheck.checked;
    triggerPop(tadarusCheck.closest(".check-inline"));
    saveAllDaysData();
    updateProgressUI(data);
  });

  tadarusJuz.addEventListener("input", () => {
    const data = getDayData(currentDay);
    data.tadarus.juz = sanitizeText(tadarusJuz.value);
    saveAllDaysData();
  });

  tadarusHalaman.addEventListener("input", () => {
    const data = getDayData(currentDay);
    data.tadarus.halaman = sanitizeText(tadarusHalaman.value);
    saveAllDaysData();
  });

  // Event Listeners: Catatan Materi
  catatanMateri.addEventListener("input", () => {
    const data = getDayData(currentDay);
    data.materi = sanitizeText(catatanMateri.value);
    saveAllDaysData();
  });

  // Tombol Simpan eksplisit
  saveBtn.addEventListener("click", () => {
    saveAllDaysData();
    showToast("✅ Tersimpan!");
  });

  // Init
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  applyTheme(savedTheme === "dark");

  renderDayOptions();
  renderFardhuControls();

  try {
    const savedUser = localStorage.getItem(USER_STORAGE_KEY);
    if (savedUser) {
      const parsed = JSON.parse(savedUser);
      if (parsed && parsed.nama && parsed.nisn) {
        showApp(parsed);
        return;
      }
    }
  } catch {
    localStorage.removeItem(USER_STORAGE_KEY);
  }

  showLogin();
})();
