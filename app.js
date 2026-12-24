/* ==========================================================
   budgy — Student Budget (Steps 1–2)
   localStorage monthly budget + CRUD + Live Chart.js Doughnut
   ========================================================== */

(function () {
  "use strict";

  const STORAGE_BUDGET_KEY = "budgy_budget_limit";
  const STORAGE_EXPENSES_KEY = "budgy_expenses";
  const STORAGE_BADGES_KEY = "budgy_unlocked_badges";
  const STORAGE_CUSTOM_CATS_KEY = "budgy_custom_categories";
  const STORAGE_RECURRING_KEY = "budgy_recurring";
  const STORAGE_GOALS_KEY = "budgy_category_goals";
  const STORAGE_FRIENDS_KEY = "budgy_friends_leaderboard";
  const DEFAULT_FRIENDS = [
    { id: "fr_alex", name: "alex", badges: 7 },
    { id: "fr_maya", name: "maya", badges: 5 },
    { id: "fr_deniz", name: "deniz", badges: 4 },
    { id: "fr_sara", name: "sara", badges: 2 },
  ];
  const STORAGE_FLAG_EDITED = "hasEditedExpense";
  const STORAGE_FLAG_CALENDAR = "hasViewedCalendar";
  const STORAGE_FLAG_CUSTOM_BUDGET = "hasCustomizedBudget";
  const DEFAULT_BUDGET = 5000;

  const DEFAULT_CATEGORIES = [
    "food",
    "transport",
    "entertainment",
    "stationery",
    "rent / dorm",
    "bills",
    "personal care",
    "clothing & accessories",
    "other",
  ];

  const EXTRA_COLOR_POOL = [
    "#2DD4BF",
    "#A78BFA",
    "#FB923C",
    "#4ADE80",
    "#38BDF8",
    "#F472B6",
    "#FACC15",
    "#FB7185",
  ];

  const BADGE_DEFS = [
    {
      id: "first-step",
      title: "first step",
      desc: "log your very first expense.",
      image: "resimler/rozet_ilk_adim.jpg",
      icon: "footprints",
    },
    {
      id: "savings-master",
      title: "savings master",
      desc: "keep your total spending under 80% of your budget at the end of the month.",
      image: "resimler/rozet_tasarruf_ustasi.jpg",
      icon: "piggy-bank",
    },
    {
      id: "consistent-tracker",
      title: "consistent tracker",
      desc: "log expenses for 3 consecutive days.",
      image: "resimler/rozet_duzenli_takipci.jpg",
      icon: "flame",
    },
    {
      id: "home-chef",
      title: "home chef",
      desc: "at month end, keep food spending under 25% of your monthly budget with at least 3 expenses logged.",
      image: "resimler/rozet_yemek_kontrolu.jpg",
      icon: "utensils",
    },
    {
      id: "data_hunter",
      title: "data hunter",
      desc: "record at least 10 total expenses.",
      image: "resimler/rozet_veri_avcisi.jpg",
      icon: "database",
    },
    {
      id: "category_master",
      title: "category master",
      desc: "use at least 4 different expense categories.",
      image: "resimler/rozet_cesitlilik_ustasi.jpg",
      icon: "layers",
    },
    {
      id: "small_steps",
      title: "small steps",
      desc: "log at least 3 expenses under ₺50.",
      image: "resimler/rozet_kucuk_adimlar.jpg",
      icon: "coins",
    },
    {
      id: "weekend_planner",
      title: "weekend planner",
      desc: "add at least 1 expense dated on a saturday or sunday.",
      image: "resimler/rozet_planli_baslangic.jpg",
      icon: "calendar-check",
    },
    {
      id: "quick_editor",
      title: "quick editor",
      desc: "edit an existing expense for the first time.",
      image: "resimler/rozet_hizli_duzenleyici.jpg",
      icon: "pencil-line",
    },
    {
      id: "calendar_explorer",
      title: "calendar explorer",
      desc: "inspect a day or monthly analysis inside calendar & analysis.",
      image: "resimler/rozet_takvim_kasifi.jpg",
      icon: "calendar-search",
    },
    {
      id: "smart_budget",
      title: "smart budget",
      desc: "customize your default monthly budget limit.",
      image: "resimler/rozet_akilli_butce.jpg",
      icon: "sliders-horizontal",
    },
    {
      id: "weekly_streak",
      title: "weekly streak",
      desc: "log expenses for 7 consecutive days.",
      image: "resimler/rozet_haftalik_seri.jpg",
      icon: "award",
    },
  ];

  const LEGACY_CATEGORY_MAP = {
    "Yemek": "food",
    "Food": "food",
    "Ulaşım": "transport",
    "Transport": "transport",
    "Eğlence": "entertainment",
    "Entertainment": "entertainment",
    "Kırtasiye": "stationery",
    "Stationery": "stationery",
    "Kira / Yurt": "rent / dorm",
    "Rent / Dorm": "rent / dorm",
    "Faturalar": "bills",
    "Bills": "bills",
    "Diğer": "other",
    "Other": "other",
  };

  const CATEGORY_STYLES = {
    "food": "bg-amber-50 text-amber-700 border-amber-200",
    "transport": "bg-sky-50 text-sky-700 border-sky-200",
    "entertainment": "bg-pink-50 text-pink-700 border-pink-200",
    "stationery": "bg-rose-50 text-rose-700 border-rose-200",
    "rent / dorm": "bg-emerald-50 text-emerald-700 border-emerald-200",
    "bills": "bg-orange-50 text-orange-700 border-orange-200",
    "personal care": "bg-teal-50 text-teal-700 border-teal-200",
    "clothing & accessories": "bg-indigo-50 text-indigo-700 border-indigo-200",
    "other": "bg-slate-100 text-slate-700 border-slate-200",
  };

  const CATEGORY_COLORS = {
    "food": "#F59E0B",
    "transport": "#0EA5E9",
    "entertainment": "#F472B6",
    "stationery": "#EC4899",
    "rent / dorm": "#10B981",
    "bills": "#FB923C",
    "personal care": "#2DD4BF",
    "clothing & accessories": "#A78BFA",
    "other": "#64748B",
  };

  let customCategories = loadCustomCategories();
  let recurringTemplates = loadRecurring();
  let categoryGoals = loadCategoryGoals();
  let friendsList = loadFriends();

  function loadFriends() {
    try {
      const raw = window.localStorage.getItem(STORAGE_FRIENDS_KEY);
      if (!raw) return DEFAULT_FRIENDS.map((f) => Object.assign({}, f));
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : DEFAULT_FRIENDS.map((f) => Object.assign({}, f));
    } catch (_err) {
      return DEFAULT_FRIENDS.map((f) => Object.assign({}, f));
    }
  }

  function saveFriends() {
    try {
      window.localStorage.setItem(STORAGE_FRIENDS_KEY, JSON.stringify(friendsList));
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function renderLeaderboard() {
    const listEl = document.getElementById("leaderboard-list");
    if (!listEl) return;

    const myName =
      cloudUser && cloudUser.email ? cloudUser.email.split("@")[0].toLowerCase() : "you";
    const rows = [
      { id: "me", name: myName, badges: unlockedBadges.size, isMe: true },
      ...friendsList.map((f) => ({
        id: f.id,
        name: String(f.name || "friend").toLowerCase(),
        badges: Math.min(BADGE_DEFS.length, Math.max(0, Number(f.badges) || 0)),
        isMe: false,
      })),
    ].sort((a, b) => b.badges - a.badges || (a.isMe ? -1 : 1));

    listEl.innerHTML = "";
    rows.forEach((row, idx) => {
      const rank = idx + 1;
      const pct = Math.round((row.badges / BADGE_DEFS.length) * 100);
      const wrap = document.createElement("div");
      wrap.className =
        "flex items-center gap-3 p-3.5 rounded-2xl border transition " +
        (row.isMe
          ? "bg-[#FCE7F3]/75 border-[#F9A8D4] shadow-sm"
          : "bg-[#FAF6E9] border-[#e6dec2]");

      const rankEl = document.createElement("span");
      rankEl.className =
        "w-8 h-8 rounded-xl flex items-center justify-center text-xs font-extrabold shrink-0 " +
        (rank === 1
          ? "bg-[#FCD34D] text-stone-900"
          : rank === 2
            ? "bg-[#E0F2FE] text-sky-900"
            : "bg-white text-stone-600 border border-[#e6dec2]");
      rankEl.textContent = "#" + rank;

      const body = document.createElement("div");
      body.className = "flex-1 min-w-0";

      const top = document.createElement("div");
      top.className = "flex items-center justify-between gap-2 mb-1.5";
      const nameWrap = document.createElement("div");
      nameWrap.className = "flex items-center gap-2 min-w-0";
      const nameEl = document.createElement("span");
      nameEl.className = "text-xs font-extrabold text-stone-900 truncate";
      nameEl.textContent = row.name;
      nameWrap.appendChild(nameEl);
      if (row.isMe) {
        const tag = document.createElement("span");
        tag.className = "px-2 py-0.5 rounded-full bg-white text-pink-700 text-[10px] font-bold border border-pink-200";
        tag.textContent = "you";
        nameWrap.appendChild(tag);
      }

      const countEl = document.createElement("span");
      countEl.className = "text-xs font-bold text-stone-700 shrink-0";
      countEl.textContent = row.badges + " / " + BADGE_DEFS.length + " badges";

      top.appendChild(nameWrap);
      top.appendChild(countEl);

      const track = document.createElement("div");
      track.className = "w-full h-2 rounded-full bg-white overflow-hidden border border-[#e6dec2]";
      const fill = document.createElement("div");
      fill.className = "h-full rounded-full transition-all duration-300 " + (row.isMe ? "bg-[#F472B6]" : "bg-emerald-500");
      fill.style.width = pct + "%";
      track.appendChild(fill);

      body.appendChild(top);
      body.appendChild(track);

      wrap.appendChild(rankEl);
      wrap.appendChild(body);

      if (!row.isMe) {
        const remBtn = document.createElement("button");
        remBtn.type = "button";
        remBtn.className = "text-[10px] font-bold text-stone-400 hover:text-rose-600 cursor-pointer shrink-0";
        remBtn.textContent = "remove";
        remBtn.addEventListener("click", () => {
          friendsList = friendsList.filter((f) => f.id !== row.id);
          saveFriends();
          renderLeaderboard();
        });
        wrap.appendChild(remBtn);
      }

      listEl.appendChild(wrap);
    });
  }

  function loadCategoryGoals() {
    try {
      const raw = window.localStorage.getItem(STORAGE_GOALS_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch (_err) {
      return {};
    }
  }

  function saveCategoryGoals() {
    try {
      window.localStorage.setItem(STORAGE_GOALS_KEY, JSON.stringify(categoryGoals));
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function populateGoalCategorySelect() {
    const select = document.getElementById("goal-category");
    if (!select) return;
    const prev = select.value;
    const cats = getAllCategories();
    select.innerHTML = "";
    cats.forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      select.appendChild(opt);
    });
    if (prev && cats.includes(prev)) select.value = prev;
  }

  function renderCategoryGoals() {
    const grid = document.getElementById("goals-grid");
    const empty = document.getElementById("goals-empty");
    if (!grid || !empty) return;

    const entries = Object.entries(categoryGoals).filter(([, limit]) => Number(limit) > 0);
    if (!entries.length) {
      empty.classList.remove("hidden");
      grid.classList.add("hidden");
      grid.innerHTML = "";
      return;
    }

    empty.classList.add("hidden");
    grid.classList.remove("hidden");
    grid.innerHTML = "";

    const monthKey = getMonthKey(new Date().getFullYear(), new Date().getMonth());
    const spentByCat = {};
    expenses.forEach((item) => {
      if (item.date && item.date.startsWith(monthKey)) {
        const key = String(item.category).toLowerCase();
        spentByCat[key] = (spentByCat[key] || 0) + (Number(item.amount) || 0);
      }
    });

    entries.forEach(([cat, limitRaw]) => {
      const limit = Number(limitRaw) || 1;
      const spent = spentByCat[cat] || 0;
      const pctRaw = (spent / limit) * 100;
      const pctClamped = Math.max(0, Math.min(100, pctRaw));
      const barColor = pctRaw >= 100 ? "bg-red-500" : pctRaw >= 80 ? "bg-amber-500" : "bg-emerald-500";
      const textColor = pctRaw >= 100 ? "text-red-600" : pctRaw >= 80 ? "text-amber-700" : "text-emerald-700";

      const card = document.createElement("div");
      card.className = "rounded-2xl bg-[#FAF6E9] border border-[#e6dec2] p-4 flex flex-col gap-2.5";

      const top = document.createElement("div");
      top.className = "flex items-center justify-between gap-2";

      const left = document.createElement("div");
      left.className = "flex items-center gap-2 min-w-0";
      const dot = document.createElement("span");
      dot.className = "w-2.5 h-2.5 rounded-full shrink-0";
      dot.style.backgroundColor = getCategoryColor(cat);
      const name = document.createElement("span");
      name.className = "text-xs font-extrabold text-stone-900 truncate";
      name.textContent = cat;
      left.appendChild(dot);
      left.appendChild(name);

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "text-[10px] font-bold text-stone-400 hover:text-rose-600 cursor-pointer transition shrink-0";
      delBtn.textContent = "remove";
      delBtn.addEventListener("click", () => {
        delete categoryGoals[cat];
        saveCategoryGoals();
        renderCategoryGoals();
      });

      top.appendChild(left);
      top.appendChild(delBtn);

      const stats = document.createElement("div");
      stats.className = "flex items-center justify-between text-[11px] font-semibold";
      const spentSpan = document.createElement("span");
      spentSpan.className = "text-stone-700";
      spentSpan.textContent = formatMoney(spent) + " / " + formatMoney(limit);
      const pctSpan = document.createElement("span");
      pctSpan.className = "font-extrabold " + textColor;
      pctSpan.textContent = Math.round(pctRaw) + "%";
      stats.appendChild(spentSpan);
      stats.appendChild(pctSpan);

      const track = document.createElement("div");
      track.className = "w-full h-2.5 rounded-full bg-white border border-[#e6dec2] overflow-hidden";
      const fill = document.createElement("div");
      fill.className = "h-full rounded-full transition-all duration-300 " + barColor;
      fill.style.width = pctClamped.toFixed(1) + "%";
      track.appendChild(fill);

      card.appendChild(top);
      card.appendChild(stats);
      card.appendChild(track);
      grid.appendChild(card);
    });
  }

  function loadRecurring() {
    try {
      const raw = window.localStorage.getItem(STORAGE_RECURRING_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_err) {
      return [];
    }
  }

  function saveRecurring() {
    try {
      window.localStorage.setItem(STORAGE_RECURRING_KEY, JSON.stringify(recurringTemplates));
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function applyMonthlyRecurring() {
    if (!recurringTemplates.length) return;
    const now = new Date();
    const year = now.getFullYear();
    const monthIdx = now.getMonth();
    const monthKey = year + "-" + String(monthIdx + 1).padStart(2, "0");
    const lastDay = new Date(year, monthIdx + 1, 0).getDate();
    let changed = false;

    recurringTemplates.forEach((tpl) => {
      const alreadyExists = expenses.some(
        (e) => e.recurringId === tpl.id && e.date && e.date.startsWith(monthKey)
      );
      if (!alreadyExists) {
        const clampedDay = Math.min(Math.max(Number(tpl.dayOfMonth) || 1, 1), lastDay);
        const dateStr = monthKey + "-" + String(clampedDay).padStart(2, "0");
        expenses.unshift({
          id: createId(),
          amount: Number(tpl.amount) || 0,
          category: normalizeCategory(tpl.category),
          note: tpl.note || tpl.category,
          date: dateStr,
          recurringId: tpl.id,
        });
        changed = true;
      }
    });

    if (changed) saveExpenses();
  }

  function renderRecurringList() {
    const section = document.getElementById("recurring-section");
    const listEl = document.getElementById("recurring-list");
    if (!section || !listEl) return;

    if (!recurringTemplates.length) {
      section.classList.add("hidden");
      listEl.innerHTML = "";
      return;
    }

    section.classList.remove("hidden");
    listEl.innerHTML = "";

    recurringTemplates.forEach((tpl) => {
      const card = document.createElement("div");
      card.className = "flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white border border-[#e6dec2]";

      const info = document.createElement("div");
      info.className = "min-w-0";
      const title = document.createElement("p");
      title.className = "text-xs font-bold text-stone-900 truncate keep-case";
      title.textContent = tpl.note || tpl.category;
      const meta = document.createElement("p");
      meta.className = "text-[10px] text-stone-500";
      meta.textContent = tpl.category + " · day " + tpl.dayOfMonth + " · " + formatMoney(tpl.amount);
      info.appendChild(title);
      info.appendChild(meta);

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-[10px] font-bold transition cursor-pointer shrink-0";
      removeBtn.textContent = "stop";
      removeBtn.addEventListener("click", () => {
        recurringTemplates = recurringTemplates.filter((item) => item.id !== tpl.id);
        saveRecurring();
        renderRecurringList();
      });

      card.appendChild(info);
      card.appendChild(removeBtn);
      listEl.appendChild(card);
    });
  }

  function loadCustomCategories() {
    try {
      const raw = window.localStorage.getItem(STORAGE_CUSTOM_CATS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.map((c) => String(c).trim().toLowerCase()).filter(Boolean)
        : [];
    } catch (_err) {
      return [];
    }
  }

  function saveCustomCategories() {
    try {
      window.localStorage.setItem(STORAGE_CUSTOM_CATS_KEY, JSON.stringify(customCategories));
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function getAllCategories() {
    return Array.from(new Set([...DEFAULT_CATEGORIES, ...customCategories]));
  }

  function getCategoryColor(cat) {
    const key = String(cat || "other").toLowerCase();
    if (CATEGORY_COLORS[key]) return CATEGORY_COLORS[key];
    let hash = 0;
    for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
    return EXTRA_COLOR_POOL[hash % EXTRA_COLOR_POOL.length];
  }

  function populateCategorySelect(selectedValue) {
    const select = document.getElementById("expense-category");
    if (!select) return;
    const prev = selectedValue || select.value;
    const cats = getAllCategories();
    select.innerHTML = "";
    cats.forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      select.appendChild(opt);
    });
    if (prev && cats.includes(prev.toLowerCase())) {
      select.value = prev.toLowerCase();
    }
  }

  const FILTER_CATEGORIES = [
    "All",
    "Food",
    "Transport",
    "Entertainment",
    "Stationery",
    "Rent / Dorm",
    "Bills",
    "Other",
  ];

  const SAVING_TIPS = {
    "Food": [
      "Weekly meal prep and bringing coffee from home in a thermos can save a lot this month.",
      "Compare unit prices on groceries and keep a short shopping list before heading to the store.",
    ],
    "Transport": [
      "Renewing your student transit pass or walking short routes can cut transport costs noticeably.",
      "Group errands into one trip to avoid paying for extra rides.",
    ],
    "Entertainment": [
      "Check student discounts and free campus events, and try the 48-hour rule before impulse buys.",
      "Audit monthly subscriptions and pause any you haven't used in the last two weeks.",
    ],
    "Other": [
      "Check student discounts and free campus events, and apply the 48-hour rule before non-essential purchases.",
    ],
    "Stationery": [
      "Borrow textbooks from the campus library or buy secondhand copies before purchasing new.",
    ],
    "Bills": [
      "Unplug idle chargers and compare student mobile/internet plans for cheaper monthly tiers.",
    ],
    "Rent / Dorm": [
      "Track shared utilities with roommates and split bulk household essentials evenly.",
    ],
  };

  let budgetLimit = loadBudget();
  let expenses = loadExpenses();
  let unlockedBadges = loadUnlockedBadges();
  let editingId = null;
  let activeFilter = "All";
  let activeBadgeFilter = "all";
  let activePage = "dashboard";
  let spendingChart = null;
  let calYear = new Date().getFullYear();
  let calMonth = new Date().getMonth(); // 0-indexed
  let selectedDateISO = todayISO();

  function getFlag(key) {
    try {
      return window.localStorage.getItem(key) === "true";
    } catch (_err) {
      return false;
    }
  }

  function setFlag(key) {
    try {
      window.localStorage.setItem(key, "true");
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function switchPage(page) {
    activePage = page === "badges" ? "badges" : "dashboard";
    const heroSection = document.getElementById("hero-section");
    const siteHeader = document.getElementById("site-header");
    const dash = document.getElementById("dashboard-view");
    const badgesPage = document.getElementById("badges-page-view");

    const showBadges = activePage === "badges";
    if (heroSection) heroSection.classList.toggle("hidden", showBadges);
    if (siteHeader) siteHeader.classList.toggle("hidden", showBadges);
    if (dash) dash.classList.toggle("hidden", showBadges);
    if (badgesPage) badgesPage.classList.toggle("hidden", !showBadges);

    if (showBadges) {
      renderBadges(false);
      window.scrollTo({ top: 0, behavior: "instant" });
    } else if (siteHeader) {
      siteHeader.scrollIntoView({ behavior: "smooth" });
    }
    refreshIcons();
  }

  const STORAGE_THEME_KEY = "budgy_theme";

  function applyTheme(themeName) {
    const valid = ["cream", "dark", "lavender", "mint"].includes(themeName) ? themeName : "cream";
    document.documentElement.setAttribute("data-theme", valid);
    try {
      window.localStorage.setItem(STORAGE_THEME_KEY, valid);
    } catch (_err) {
      // Ignore storage errors
    }
    const sel = document.getElementById("theme-select");
    if (sel) sel.value = valid;
  }

  function loadTheme() {
    try {
      return window.localStorage.getItem(STORAGE_THEME_KEY) || "cream";
    } catch (_err) {
      return "cream";
    }
  }

  const STORAGE_CURRENCY_KEY = "budgy_currency";
  const STORAGE_FX_KEY = "budgy_fx_rates";
  const DEFAULT_FX_RATES = { TRY: 1, USD: 0.0285, EUR: 0.0265, GBP: 0.0225 };
  let activeCurrency = loadCurrency();
  let fxRates = loadCachedFxRates();

  function loadCurrency() {
    try {
      const c = window.localStorage.getItem(STORAGE_CURRENCY_KEY);
      return c && ["TRY", "USD", "EUR", "GBP"].includes(c) ? c : "TRY";
    } catch (_err) {
      return "TRY";
    }
  }

  function loadCachedFxRates() {
    try {
      const raw = window.localStorage.getItem(STORAGE_FX_KEY);
      if (!raw) return Object.assign({}, DEFAULT_FX_RATES);
      const parsed = JSON.parse(raw);
      return Object.assign({}, DEFAULT_FX_RATES, parsed);
    } catch (_err) {
      return Object.assign({}, DEFAULT_FX_RATES);
    }
  }

  function fetchLiveFxRates() {
    if (typeof window.fetch !== "function") return;
    window
      .fetch("https://open.er-api.com/v6/latest/TRY")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json && json.rates && json.rates.USD && json.rates.EUR && json.rates.GBP) {
          fxRates = {
            TRY: 1,
            USD: Number(json.rates.USD),
            EUR: Number(json.rates.EUR),
            GBP: Number(json.rates.GBP),
          };
          try {
            window.localStorage.setItem(STORAGE_FX_KEY, JSON.stringify(fxRates));
          } catch (_err) {
            // Ignore storage errors
          }
          updateFxRateNote();
          renderAll(false);
        }
      })
      .catch(() => {
        // Silently stay on cached/default rates when offline
      });
  }

  function updateFxRateNote() {
    const note = document.getElementById("fx-rate-note");
    if (!note) return;
    if (activeCurrency === "TRY") {
      note.classList.add("hidden");
      return;
    }
    const rate = fxRates[activeCurrency] || 1;
    const inverse = rate > 0 ? (1 / rate).toFixed(2) : "-";
    note.textContent = "1 " + activeCurrency.toLowerCase() + " ≈ " + inverse + " try";
    note.classList.remove("hidden");
  }

  function formatMoney(valueInTry) {
    const rate = fxRates[activeCurrency] || 1;
    const converted = (Number(valueInTry) || 0) * rate;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: activeCurrency,
      maximumFractionDigits: 2,
    }).format(converted);
  }

  function normalizeCategory(cat) {
    if (!cat) return "other";
    const mapped = LEGACY_CATEGORY_MAP[cat];
    if (mapped) return mapped;
    return String(cat).trim().toLowerCase() || "other";
  }

  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function loadBudget() {
    try {
      const raw = window.localStorage.getItem(STORAGE_BUDGET_KEY);
      const val = Number(raw);
      return Number.isFinite(val) && val > 0 ? val : DEFAULT_BUDGET;
    } catch (_err) {
      return DEFAULT_BUDGET;
    }
  }

  function saveBudget(val) {
    try {
      window.localStorage.setItem(STORAGE_BUDGET_KEY, String(val));
    } catch (_err) {
      // Ignore storage errors
    }
    scheduleCloudSync();
  }

  function loadExpenses() {
    try {
      const raw = window.localStorage.getItem(STORAGE_EXPENSES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.map((item) =>
        Object.assign({}, item, { category: normalizeCategory(item.category) })
      );
    } catch (_err) {
      return [];
    }
  }

  function saveExpenses() {
    try {
      window.localStorage.setItem(STORAGE_EXPENSES_KEY, JSON.stringify(expenses));
    } catch (_err) {
      // Ignore storage errors
    }
    scheduleCloudSync();
  }

  function createId() {
    return "exp_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  /* ----------------------------------------------------------
     UI Rendering
     ---------------------------------------------------------- */
  function renderSummary() {
    const totalSpent = expenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const remaining = budgetLimit - totalSpent;
    const percentRaw = budgetLimit > 0 ? (totalSpent / budgetLimit) * 100 : 0;
    const percentClamped = Math.max(0, Math.min(100, percentRaw));

    const budgetInput = document.getElementById("budget-input");
    const summaryBudget = document.getElementById("summary-budget");
    const summarySpent = document.getElementById("summary-spent");
    const summaryRemaining = document.getElementById("summary-remaining");
    const summaryPercent = document.getElementById("summary-percent");
    const budgetBar = document.getElementById("budget-bar");

    if (budgetInput && document.activeElement !== budgetInput) {
      budgetInput.value = String(budgetLimit);
    }
    if (summaryBudget) summaryBudget.textContent = formatMoney(budgetLimit);
    if (summarySpent) summarySpent.textContent = formatMoney(totalSpent);
    if (summaryRemaining) {
      summaryRemaining.textContent = formatMoney(remaining);
      summaryRemaining.className =
        "mt-1.5 text-2xl font-extrabold " +
        (percentRaw >= 100
          ? "text-red-600"
          : percentRaw >= 80
            ? "text-amber-600"
            : "text-emerald-700");
    }
    if (summaryPercent) summaryPercent.textContent = Math.round(percentRaw) + "%";

    const alertEl = document.getElementById("budget-alert");
    const alertDot = document.getElementById("budget-alert-dot");
    const alertText = document.getElementById("budget-alert-text");
    const markerEl = document.getElementById("budget-marker");
    const motivationEl = document.getElementById("budget-motivation");

    if (budgetBar) {
      budgetBar.style.width = percentClamped.toFixed(1) + "%";
      budgetBar.classList.remove("bg-emerald-500", "bg-amber-500", "bg-red-500", "bg-brand");
      if (percentRaw >= 100) {
        budgetBar.classList.add("bg-red-500");
      } else if (percentRaw >= 50) {
        budgetBar.classList.add("bg-amber-500");
      } else {
        budgetBar.classList.add("bg-emerald-500");
      }
    }

    if (markerEl) {
      const markerLeft = Math.max(2, Math.min(98, percentClamped));
      markerEl.style.left = markerLeft.toFixed(1) + "%";
      markerEl.classList.remove("bg-emerald-500", "bg-amber-500", "bg-red-500", "animate-pulse");
      let iconName = "check";
      if (percentRaw >= 100) {
        markerEl.classList.add("bg-red-500", "animate-pulse");
        iconName = "flame";
      } else if (percentRaw >= 80) {
        markerEl.classList.add("bg-red-500");
        iconName = "alert-triangle";
      } else if (percentRaw >= 50) {
        markerEl.classList.add("bg-amber-500");
        iconName = "alert-circle";
      } else {
        markerEl.classList.add("bg-emerald-500");
        iconName = percentRaw > 0 ? "trending-down" : "check";
      }
      markerEl.innerHTML = '<i data-lucide="' + iconName + '" class="w-3 h-3"></i>';
    }

    if (motivationEl) {
      if (percentRaw === 0) {
        motivationEl.textContent = "Fresh month, full budget — you've got this.";
      } else if (percentRaw < 50) {
        motivationEl.textContent = "Doing great! Your budget is breathing easy.";
      } else if (percentRaw < 80) {
        motivationEl.textContent = "Past halfway — keep an eye on those coffees!";
      } else if (percentRaw < 100) {
        motivationEl.textContent = "Almost at the limit. Time to slow down a bit.";
      } else {
        motivationEl.textContent = "Limit exceeded. Pause non-essentials for now.";
      }
    }

    if (alertEl && alertDot && alertText) {
      alertEl.classList.remove(
        "hidden",
        "bg-amber-50",
        "border-amber-200",
        "text-amber-800",
        "bg-red-50",
        "border-red-200",
        "text-red-700"
      );
      alertDot.classList.remove("bg-amber-500", "bg-red-500");

      if (percentRaw >= 100) {
        alertEl.classList.add("bg-red-50", "border-red-200", "text-red-700");
        alertDot.classList.add("bg-red-500");
        alertText.textContent =
          "Budget exceeded by " + formatMoney(Math.abs(remaining)) + "! Consider slowing down spending.";
      } else if (percentRaw >= 80) {
        alertEl.classList.add("bg-amber-50", "border-amber-200", "text-amber-800");
        alertDot.classList.add("bg-amber-500");
        alertText.textContent =
          "Heads up — you've used " +
          Math.round(percentRaw) +
          "% of your monthly budget (" +
          formatMoney(remaining) +
          " left).";
      } else {
        alertEl.classList.add("hidden");
      }
    }
  }

  function renderFilterButtons() {
    const wrap = document.getElementById("category-filters");
    if (!wrap) return;
    wrap.innerHTML = "";

    ["all", ...getAllCategories()].forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isActive = activeFilter.toLowerCase() === cat;
      btn.className =
        "px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer border " +
        (isActive
          ? "bg-[#F472B6] text-white border-[#EC4899] shadow-sm shadow-pink-300/40"
          : "bg-[#FAF6E9] text-stone-600 border-[#e6dec2] hover:bg-[#FEF3C7] hover:text-stone-900");
      btn.textContent = cat;
      btn.setAttribute("aria-pressed", String(isActive));
      btn.addEventListener("click", () => {
        activeFilter = cat;
        renderFilterButtons();
        renderExpenses();
      });
      wrap.appendChild(btn);
    });
  }

  function renderExpenses() {
    const listEl = document.getElementById("expense-list");
    const emptyEl = document.getElementById("empty-state");
    const emptyTitle = document.getElementById("empty-state-title");
    const emptySub = document.getElementById("empty-state-sub");
    const countEl = document.getElementById("expense-count");
    if (!listEl || !emptyEl) return;

    const filtered =
      activeFilter.toLowerCase() === "all"
        ? expenses
        : expenses.filter((item) => item.category.toLowerCase() === activeFilter.toLowerCase());

    if (countEl) {
      if (activeFilter.toLowerCase() === "all") {
        countEl.textContent =
          expenses.length + " expense" + (expenses.length === 1 ? "" : "s") + " recorded";
      } else {
        countEl.textContent =
          "showing " + filtered.length + " of " + expenses.length + " in " + activeFilter;
      }
    }

    if (filtered.length === 0) {
      listEl.classList.add("hidden");
      listEl.innerHTML = "";
      emptyEl.classList.remove("hidden");
      if (emptyTitle && emptySub) {
        if (expenses.length === 0) {
          emptyTitle.textContent = "No expenses yet";
          emptySub.textContent = "Log your first expense above to start tracking your student budget.";
        } else {
          emptyTitle.textContent = "No expenses in " + activeFilter;
          emptySub.textContent = "Try selecting another category or choose All to view every entry.";
        }
      }
      return;
    }

    emptyEl.classList.add("hidden");
    listEl.classList.remove("hidden");
    listEl.innerHTML = "";

    filtered.forEach((item) => {
      const row = document.createElement("div");
      row.className = "flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5";

      const left = document.createElement("div");
      left.className = "flex items-center gap-3 min-w-0";

      const badge = document.createElement("span");
      badge.className =
        "px-2.5 py-1 rounded-xl border text-xs font-bold shrink-0 " +
        (CATEGORY_STYLES[item.category] || CATEGORY_STYLES["Other"]);
      badge.textContent = item.category;

      const textWrap = document.createElement("div");
      textWrap.className = "min-w-0";

      const title = document.createElement("p");
      title.className = "text-sm font-semibold text-slate-900 truncate keep-case";
      title.textContent = item.note || item.category;

      const date = document.createElement("p");
      date.className = "text-xs text-slate-400";
      date.textContent = item.date || "";

      textWrap.appendChild(title);
      textWrap.appendChild(date);
      left.appendChild(badge);
      left.appendChild(textWrap);

      const right = document.createElement("div");
      right.className = "flex items-center justify-between sm:justify-end gap-3 shrink-0";

      const amount = document.createElement("span");
      amount.className = "text-sm font-extrabold text-slate-900";
      amount.textContent = formatMoney(item.amount);

      const btnWrap = document.createElement("div");
      btnWrap.className = "flex items-center gap-1.5";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className =
        "px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-brand-soft text-slate-600 hover:text-brand-dark text-xs font-semibold transition cursor-pointer";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => startEdit(item.id));

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className =
        "px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold transition cursor-pointer";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", () => removeExpense(item.id));

      btnWrap.appendChild(editBtn);
      btnWrap.appendChild(delBtn);

      right.appendChild(amount);
      right.appendChild(btnWrap);

      row.appendChild(left);
      row.appendChild(right);
      listEl.appendChild(row);
    });
  }

  function renderChart() {
    const emptyEl = document.getElementById("chart-empty");
    const containerEl = document.getElementById("chart-container");
    const canvasEl = document.getElementById("spending-chart");
    const centerTotalEl = document.getElementById("chart-center-total");
    const legendEl = document.getElementById("chart-legend");
    if (!emptyEl || !containerEl || !canvasEl) return;

    if (expenses.length === 0) {
      emptyEl.classList.remove("hidden");
      containerEl.classList.add("hidden");
      if (spendingChart) {
        spendingChart.destroy();
        spendingChart = null;
      }
      if (legendEl) legendEl.innerHTML = "";
      return;
    }

    emptyEl.classList.add("hidden");
    containerEl.classList.remove("hidden");

    const totalsByCategory = {};
    let grandTotal = 0;
    expenses.forEach((item) => {
      const amt = Number(item.amount) || 0;
      if (amt <= 0) return;
      totalsByCategory[item.category] = (totalsByCategory[item.category] || 0) + amt;
      grandTotal += amt;
    });

    const entries = Object.entries(totalsByCategory).sort((a, b) => b[1] - a[1]);
    const labels = entries.map((e) => e[0]);
    const values = entries.map((e) => Number(e[1].toFixed(2)));
    const colors = labels.map((cat) => getCategoryColor(cat));

    if (centerTotalEl) centerTotalEl.textContent = formatMoney(grandTotal);

    if (legendEl) {
      legendEl.innerHTML = "";
      entries.forEach(([cat, val], idx) => {
        const pct = grandTotal > 0 ? Math.round((val / grandTotal) * 100) : 0;
        const li = document.createElement("li");
        li.className = "flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-100";

        const left = document.createElement("div");
        left.className = "flex items-center gap-2 min-w-0";
        const dot = document.createElement("span");
        dot.className = "w-2.5 h-2.5 rounded-full shrink-0";
        dot.style.backgroundColor = colors[idx];
        const name = document.createElement("span");
        name.className = "font-semibold text-slate-700 truncate";
        name.textContent = cat;
        left.appendChild(dot);
        left.appendChild(name);

        const right = document.createElement("div");
        right.className = "flex items-center gap-2 shrink-0";
        const amtEl = document.createElement("span");
        amtEl.className = "font-bold text-slate-900";
        amtEl.textContent = formatMoney(val);
        const pctEl = document.createElement("span");
        pctEl.className = "text-[11px] font-semibold text-slate-400 w-8 text-right";
        pctEl.textContent = pct + "%";
        right.appendChild(amtEl);
        right.appendChild(pctEl);

        li.appendChild(left);
        li.appendChild(right);
        legendEl.appendChild(li);
      });
    }

    if (typeof window.Chart !== "function") return;

    if (spendingChart) {
      spendingChart.data.labels = labels;
      spendingChart.data.datasets[0].data = values;
      spendingChart.data.datasets[0].backgroundColor = colors;
      spendingChart.update();
    } else {
      spendingChart = new window.Chart(canvasEl, {
        type: "doughnut",
        data: {
          labels,
          datasets: [
            {
              data: values,
              backgroundColor: colors,
              borderColor: "#ffffff",
              borderWidth: 3,
              hoverOffset: 8,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: "66%",
          animation: {
            animateRotate: true,
            animateScale: true,
            duration: 550,
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) => {
                  const val = Number(ctx.raw) || 0;
                  const pct = grandTotal > 0 ? Math.round((val / grandTotal) * 100) : 0;
                  return " " + ctx.label + ": " + formatMoney(val) + " (" + pct + "%)";
                },
              },
            },
          },
        },
      });
    }
  }

  function loadUnlockedBadges() {
    try {
      const raw = window.localStorage.getItem(STORAGE_BADGES_KEY);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch (_err) {
      return new Set();
    }
  }

  function saveUnlockedBadges() {
    try {
      window.localStorage.setItem(STORAGE_BADGES_KEY, JSON.stringify(Array.from(unlockedBadges)));
    } catch (_err) {
      // Ignore storage errors
    }
    scheduleCloudSync();
  }

  function getMaxConsecutiveDays(list) {
    const uniqueDays = Array.from(
      new Set(list.map((e) => e.date).filter(Boolean))
    ).sort();
    if (uniqueDays.length === 0) return 0;

    let maxStreak = 1;
    let streak = 1;
    for (let i = 1; i < uniqueDays.length; i++) {
      const prev = new Date(uniqueDays[i - 1] + "T00:00:00");
      const curr = new Date(uniqueDays[i] + "T00:00:00");
      const diffDays = Math.round((curr - prev) / 86400000);
      if (diffDays === 1) {
        streak += 1;
        if (streak > maxStreak) maxStreak = streak;
      } else {
        streak = 1;
      }
    }
    return maxStreak;
  }

  function showCelebrationToast(badge) {
    const region = document.getElementById("toast-region");
    if (!region || !badge) return;

    const toast = document.createElement("div");
    toast.className =
      "pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-900 text-white shadow-xl border border-brand/40 max-w-xs transition-all duration-300";

    const img = document.createElement("img");
    img.src = badge.image;
    img.alt = badge.title;
    img.className = "w-10 h-10 rounded-xl object-cover shrink-0";

    const text = document.createElement("div");
    const kicker = document.createElement("p");
    kicker.className = "text-[10px] font-bold uppercase tracking-wider text-amber-300";
    kicker.textContent = "Badge Unlocked!";
    const title = document.createElement("p");
    title.className = "text-sm font-bold leading-snug";
    title.textContent = badge.title;
    text.appendChild(kicker);
    text.appendChild(title);

    toast.appendChild(img);
    toast.appendChild(text);
    region.appendChild(toast);

    window.setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      window.setTimeout(() => toast.remove(), 300);
    }, 3600);
  }

  function isEndOfMonth() {
    return new Date().getDate() >= 28;
  }

  function evaluateSavingsMaster(forceEval) {
    const totalSpent = expenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const usagePct = budgetLimit > 0 ? (totalSpent / budgetLimit) * 100 : 0;
    const qualifies = expenses.length >= 1 && usagePct < 80;
    const canEvaluate = Boolean(forceEval) || isEndOfMonth();

    let justUnlocked = false;
    if (canEvaluate && qualifies && !unlockedBadges.has("savings-master")) {
      unlockedBadges.add("savings-master");
      saveUnlockedBadges();
      justUnlocked = true;
      const badgeDef = BADGE_DEFS.find((b) => b.id === "savings-master");
      if (badgeDef) showCelebrationToast(badgeDef);
    }

    return {
      totalSpent,
      remaining: budgetLimit - totalSpent,
      usagePct,
      qualifies,
      unlocked: unlockedBadges.has("savings-master"),
      justUnlocked,
    };
  }

  function evaluateHomeChef(forceEval) {
    const foodSpent = expenses
      .filter((item) => String(item.category).toLowerCase() === "food")
      .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const foodBudgetPct = budgetLimit > 0 ? (foodSpent / budgetLimit) * 100 : 0;
    const qualifies = expenses.length >= 3 && foodBudgetPct < 25;
    const canEvaluate = Boolean(forceEval) || isEndOfMonth();

    let justUnlocked = false;
    if (canEvaluate && qualifies && !unlockedBadges.has("home-chef")) {
      unlockedBadges.add("home-chef");
      saveUnlockedBadges();
      justUnlocked = true;
      const badgeDef = BADGE_DEFS.find((b) => b.id === "home-chef");
      if (badgeDef) showCelebrationToast(badgeDef);
    }

    return {
      foodSpent,
      foodBudgetPct,
      qualifies,
      unlocked: unlockedBadges.has("home-chef"),
      justUnlocked,
    };
  }

  let simAmount = 100;
  let simFreq = "daily";
  let wrappedSlideIndex = 0;
  let wrappedSlidesData = [];
  let authMode = "signin";
  let cloudUser = null;
  let cloudSyncTimer = null;

  function scheduleCloudSync() {
    if (!cloudUser || !window.BudgyCloud || !window.BudgyCloud.isEnabled()) return;
    if (cloudSyncTimer) window.clearTimeout(cloudSyncTimer);
    cloudSyncTimer = window.setTimeout(() => {
      window.BudgyCloud.saveUserData(cloudUser.uid, {
        budgetLimit,
        expenses,
        unlockedBadges: Array.from(unlockedBadges),
        customCategories,
        recurringTemplates,
        categoryGoals,
        hasEditedExpense: getFlag(STORAGE_FLAG_EDITED),
        hasViewedCalendar: getFlag(STORAGE_FLAG_CALENDAR),
        hasCustomizedBudget: getFlag(STORAGE_FLAG_CUSTOM_BUDGET),
      }).catch(() => {});
    }, 350);
  }

  function applyCloudData(data) {
    if (!data || typeof data !== "object") return;
    if (Number.isFinite(Number(data.budgetLimit)) && Number(data.budgetLimit) > 0) {
      budgetLimit = Number(data.budgetLimit);
      saveBudget(budgetLimit);
    }
    if (Array.isArray(data.expenses)) {
      expenses = data.expenses.map((item) =>
        Object.assign({}, item, { category: normalizeCategory(item.category) })
      );
      saveExpenses();
    }
    if (Array.isArray(data.unlockedBadges)) {
      unlockedBadges = new Set(data.unlockedBadges);
      saveUnlockedBadges();
    }
    if (Array.isArray(data.customCategories)) {
      customCategories = data.customCategories.map((c) => String(c).trim().toLowerCase()).filter(Boolean);
      saveCustomCategories();
    }
    if (Array.isArray(data.recurringTemplates)) {
      recurringTemplates = data.recurringTemplates;
      saveRecurring();
    }
    if (data.categoryGoals && typeof data.categoryGoals === "object") {
      categoryGoals = data.categoryGoals;
      saveCategoryGoals();
    }
    if (data.hasEditedExpense) setFlag(STORAGE_FLAG_EDITED);
    if (data.hasViewedCalendar) setFlag(STORAGE_FLAG_CALENDAR);
    if (data.hasCustomizedBudget) setFlag(STORAGE_FLAG_CUSTOM_BUDGET);

    populateCategorySelect();
    populateGoalCategorySelect();
    renderAll(false);
  }

  function setAuthModeUI(mode) {
    authMode = mode === "signup" ? "signup" : "signin";
    const tabIn = document.getElementById("auth-tab-signin");
    const tabUp = document.getElementById("auth-tab-signup");
    const title = document.getElementById("auth-modal-title");
    const submit = document.getElementById("auth-submit-btn");
    const err = document.getElementById("auth-error");

    if (err) err.classList.add("hidden");
    const isUp = authMode === "signup";
    if (title) title.textContent = isUp ? "create account" : "sign in";
    if (submit) submit.textContent = isUp ? "create account" : "sign in";
    if (tabIn) {
      tabIn.className = isUp
        ? "py-1.5 rounded-xl text-stone-500 text-xs font-bold cursor-pointer"
        : "py-1.5 rounded-xl bg-white text-stone-900 text-xs font-extrabold shadow-sm cursor-pointer";
    }
    if (tabUp) {
      tabUp.className = isUp
        ? "py-1.5 rounded-xl bg-white text-stone-900 text-xs font-extrabold shadow-sm cursor-pointer"
        : "py-1.5 rounded-xl text-stone-500 text-xs font-bold cursor-pointer";
    }
  }

  function updateAuthUI() {
    const label = document.getElementById("auth-btn-label");
    const formView = document.getElementById("auth-form-view");
    const accountView = document.getElementById("auth-account-view");
    const emailEl = document.getElementById("auth-user-email");
    const setupNote = document.getElementById("auth-setup-note");

    if (cloudUser) {
      if (label) label.textContent = cloudUser.email ? cloudUser.email.split("@")[0] : "account";
      if (formView) formView.classList.add("hidden");
      if (accountView) accountView.classList.remove("hidden");
      if (emailEl) emailEl.textContent = cloudUser.email || "";
    } else {
      if (label) label.textContent = "sign in";
      if (formView) formView.classList.remove("hidden");
      if (accountView) accountView.classList.add("hidden");
    }

    if (setupNote) {
      const enabled = window.BudgyCloud && window.BudgyCloud.isEnabled();
      setupNote.classList.toggle("hidden", Boolean(enabled));
    }
  }

  function openAuthModal() {
    const modal = document.getElementById("auth-modal");
    if (!modal) return;
    updateAuthUI();
    modal.classList.remove("hidden");
    refreshIcons();
  }

  function closeAuthModal() {
    const modal = document.getElementById("auth-modal");
    if (modal) modal.classList.add("hidden");
  }

  const STORAGE_DEMO_SESSION = "budgy_demo_session";
  const DEMO_EMAIL = "student@budgy.app";
  const DEMO_PASS = "demo1234";

  function loadDemoSession() {
    try {
      const raw = window.localStorage.getItem(STORAGE_DEMO_SESSION);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.email ? parsed : null;
    } catch (_err) {
      return null;
    }
  }

  function saveDemoSession(user) {
    try {
      if (user) window.localStorage.setItem(STORAGE_DEMO_SESSION, JSON.stringify(user));
      else window.localStorage.removeItem(STORAGE_DEMO_SESSION);
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function initCloudAuth() {
    const savedDemo = loadDemoSession();
    if (savedDemo) {
      cloudUser = savedDemo;
      updateAuthUI();
    }
    if (!window.BudgyCloud) return;
    window.BudgyCloud.onAuthChange(async (user) => {
      if (user) {
        cloudUser = user;
        updateAuthUI();
        try {
          const data = await window.BudgyCloud.loadUserData(cloudUser.uid);
          if (data) applyCloudData(data);
          else scheduleCloudSync();
        } catch (_err) {
          // Keep local state if cloud read fails
        }
      } else if (!loadDemoSession()) {
        cloudUser = null;
        updateAuthUI();
      }
    });
  }

  const SIM_FREQ_MULTIPLIER = {
    daily: 30,
    thrice: 13,
    weekend: 8,
  };

  function getEquivalentLabel(yearly) {
    if (yearly < 3000) return "a few nice dinners";
    if (yearly < 8000) return "a full semester of books";
    if (yearly < 18000) return "a weekend trip";
    return "a new gadget";
  }

  function renderSimulator() {
    const label = document.getElementById("sim-amount-label");
    const m1 = document.getElementById("sim-1m");
    const m6 = document.getElementById("sim-6m");
    const y1 = document.getElementById("sim-1y");
    const eq = document.getElementById("sim-equivalent");
    const pctEl = document.getElementById("sim-progress-pct");
    const barEl = document.getElementById("sim-progress-bar");
    const slider = document.getElementById("sim-amount-slider");

    const perMonth = simAmount * (SIM_FREQ_MULTIPLIER[simFreq] || 30);
    const sixMonths = perMonth * 6;
    const oneYear = perMonth * 12;
    const progressPct = Math.min(100, Math.round((oneYear / 25000) * 100));

    if (slider) slider.value = String(simAmount);
    if (label) label.textContent = formatMoney(simAmount);
    if (m1) m1.textContent = formatMoney(perMonth);
    if (m6) m6.textContent = formatMoney(sixMonths);
    if (y1) y1.textContent = formatMoney(oneYear);
    if (eq) eq.textContent = getEquivalentLabel(oneYear);
    if (pctEl) pctEl.textContent = progressPct + "%";
    if (barEl) barEl.style.width = progressPct + "%";

    document.querySelectorAll(".sim-freq").forEach((btn) => {
      const active = btn.getAttribute("data-freq") === simFreq;
      btn.className =
        "sim-freq px-3 py-2 rounded-2xl text-xs font-bold border transition cursor-pointer " +
        (active
          ? "bg-[#F472B6] text-white border-[#EC4899] shadow-sm"
          : "bg-[#FAF6E9] text-stone-700 border-[#e6dec2] hover:bg-[#FEF3C7]");
    });
  }

  function renderWrappedSlide() {
    const slide = wrappedSlidesData[wrappedSlideIndex];
    if (!slide) return;

    const stepLabel = document.getElementById("wrapped-step-label");
    const titleEl = document.getElementById("wrapped-modal-title");
    const bodyEl = document.getElementById("wrapped-slide-body");
    const prevBtn = document.getElementById("wrapped-prev-btn");
    const nextLabel = document.getElementById("wrapped-next-label");
    const progress = document.getElementById("wrapped-progress");

    if (stepLabel) stepLabel.textContent = (wrappedSlideIndex + 1) + " / 4 · monthly wrapped";
    if (titleEl) titleEl.textContent = slide.title;
    if (bodyEl) {
      bodyEl.className =
        "min-h-[210px] rounded-2xl p-5 border transition-all duration-300 mb-5 " + slide.theme;
      bodyEl.innerHTML = slide.html;
    }
    if (prevBtn) prevBtn.disabled = wrappedSlideIndex === 0;
    if (nextLabel) nextLabel.textContent = wrappedSlideIndex === 3 ? "done" : "next";
    if (progress) {
      Array.from(progress.children).forEach((pip, idx) => {
        pip.className =
          "h-1.5 rounded-full transition-colors " +
          (idx <= wrappedSlideIndex ? "bg-[#F472B6]" : "bg-stone-200");
      });
    }
    refreshIcons();
  }

  function openMonthlySummary() {
    const modal = document.getElementById("summary-modal");
    if (!modal) return;

    const savingsResult = evaluateSavingsMaster(true);
    const chefResult = evaluateHomeChef(true);
    renderBadges(false);

    const now = new Date();
    const currKey = getMonthKey(now.getFullYear(), now.getMonth());
    const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevKey = getMonthKey(prevDate.getFullYear(), prevDate.getMonth());
    const monthExpenses = expenses.filter((e) => e.date && e.date.startsWith(currKey));
    const listForStats = monthExpenses.length ? monthExpenses : expenses;

    const totalSpent = savingsResult.totalSpent;
    const remaining = savingsResult.remaining;
    const usagePct = Math.round(savingsResult.usagePct);

    // Top category
    const byCat = {};
    const countByCat = {};
    listForStats.forEach((e) => {
      const k = String(e.category).toLowerCase();
      byCat[k] = (byCat[k] || 0) + (Number(e.amount) || 0);
      countByCat[k] = (countByCat[k] || 0) + 1;
    });
    const sortedCats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
    const topCatName = sortedCats.length ? sortedCats[0][0] : "none yet";
    const topCatTotal = sortedCats.length ? sortedCats[0][1] : 0;
    const topCatCount = sortedCats.length ? countByCat[topCatName] : 0;

    const prevTotals = sumByCategoryForMonth(prevKey);
    const prevTopVal = prevTotals[topCatName] || 0;
    const momText =
      sortedCats.length && prevTopVal > 0
        ? (() => {
            const diffPct = Math.round(((topCatTotal - prevTopVal) / prevTopVal) * 100);
            return diffPct > 0
              ? diffPct + "% more than last month"
              : diffPct < 0
                ? Math.abs(diffPct) + "% less than last month"
                : "same as last month";
          })()
        : "no previous month comparison yet";

    // Rhythm of the month
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const daysElapsed = Math.max(1, now.getDate());
    const byDay = {};
    monthExpenses.forEach((e) => {
      byDay[e.date] = (byDay[e.date] || 0) + (Number(e.amount) || 0);
    });
    const dayEntries = Object.entries(byDay).sort((a, b) => b[1] - a[1]);
    const peakDayText = dayEntries.length
      ? dayEntries[0][0] + " (" + formatMoney(dayEntries[0][1]) + ")"
      : "no expenses yet";
    const avgDaily = totalSpent / daysElapsed;
    const noSpendDays = Math.max(0, daysElapsed - dayEntries.length);

    // Persona
    const foodPct = budgetLimit > 0 ? ((byCat["food"] || 0) / budgetLimit) * 100 : 0;
    let persona = "the balanced planner";
    if (usagePct < 60 && expenses.length > 0) persona = "the steady saver";
    else if (foodPct >= 25) persona = "the coffee enthusiast";
    else if (usagePct >= 95) persona = "the spontaneous spender";

    const earnedList = [];
    if (savingsResult.unlocked) earnedList.push("savings master");
    if (chefResult.unlocked) earnedList.push("home chef");
    if (unlockedBadges.has("first-step")) earnedList.push("first step");
    if (unlockedBadges.has("weekly_streak")) earnedList.push("weekly streak");

    const bigComment =
      expenses.length === 0
        ? "log your first expense to build your monthly story."
        : usagePct < 80
          ? "calm, steady pacing — you stayed comfortably inside your budget."
          : usagePct < 100
            ? "close to the line — a few small tweaks next month will give extra breathing room."
            : "you went past your limit this month — fresh start ahead.";

    wrappedSlidesData = [
      {
        title: "the big picture",
        theme: "bg-[#FEF3C7]/75 border-[#FCD34D]/70",
        html:
          '<div class="grid grid-cols-3 gap-2.5 mb-4">' +
          '<div class="rounded-xl bg-white/85 p-3"><p class="text-[10px] font-bold text-stone-400">spent</p><p class="text-sm font-extrabold text-stone-900 mt-0.5">' + formatMoney(totalSpent) + '</p></div>' +
          '<div class="rounded-xl bg-white/85 p-3"><p class="text-[10px] font-bold text-stone-400">budget</p><p class="text-sm font-extrabold text-stone-900 mt-0.5">' + formatMoney(budgetLimit) + '</p></div>' +
          '<div class="rounded-xl bg-white/85 p-3"><p class="text-[10px] font-bold text-stone-400">left</p><p class="text-sm font-extrabold text-stone-900 mt-0.5">' + formatMoney(remaining) + '</p></div>' +
          '</div>' +
          '<p class="text-xs font-semibold text-stone-700 leading-relaxed">' + bigComment + '</p>' +
          '<p class="mt-3 text-[11px] font-bold text-amber-900">' + usagePct + '% of monthly budget used</p>',
      },
      {
        title: "top category",
        theme: "bg-[#FCE7F3]/80 border-[#F9A8D4]/70",
        html:
          '<p class="text-[11px] font-bold text-pink-700">most of your money went to</p>' +
          '<p class="text-3xl font-extrabold text-stone-900 mt-1">' + topCatName + '</p>' +
          '<div class="grid grid-cols-2 gap-2.5 mt-4">' +
          '<div class="rounded-xl bg-white/85 p-3"><p class="text-[10px] font-bold text-stone-400">total</p><p class="text-sm font-extrabold text-stone-900 mt-0.5">' + formatMoney(topCatTotal) + '</p></div>' +
          '<div class="rounded-xl bg-white/85 p-3"><p class="text-[10px] font-bold text-stone-400">entries</p><p class="text-sm font-extrabold text-stone-900 mt-0.5">' + topCatCount + ' expense' + (topCatCount === 1 ? '' : 's') + '</p></div>' +
          '</div>' +
          '<p class="mt-3 text-[11px] font-bold text-pink-800">' + momText + '</p>',
      },
      {
        title: "rhythm of the month",
        theme: "bg-[#E0F2FE]/80 border-[#7DD3FC]/70",
        html:
          '<div class="space-y-3">' +
          '<div class="rounded-xl bg-white/85 p-3"><p class="text-[10px] font-bold text-stone-400">biggest spending day</p><p class="text-sm font-extrabold text-stone-900 mt-0.5">' + peakDayText + '</p></div>' +
          '<div class="grid grid-cols-2 gap-2.5">' +
          '<div class="rounded-xl bg-white/85 p-3"><p class="text-[10px] font-bold text-stone-400">daily average</p><p class="text-sm font-extrabold text-stone-900 mt-0.5">' + formatMoney(avgDaily) + '</p></div>' +
          '<div class="rounded-xl bg-white/85 p-3"><p class="text-[10px] font-bold text-stone-400">no-spend days</p><p class="text-sm font-extrabold text-sky-900 mt-0.5">' + noSpendDays + ' / ' + daysInMonth + '</p></div>' +
          '</div></div>',
      },
      {
        title: "your money persona & badges",
        theme: "bg-[#FAF6E9] border-[#e6dec2]",
        html:
          '<p class="text-[11px] font-bold text-stone-500">this month you are</p>' +
          '<p class="text-2xl font-extrabold text-stone-900 mt-1">' + persona + '</p>' +
          '<div class="mt-4 pt-3 border-t border-[#e6dec2]">' +
          '<p class="text-[10px] font-bold text-stone-400 mb-2">badges earned</p>' +
          (earnedList.length
            ? '<div class="flex flex-wrap gap-1.5">' +
              earnedList.map((b) => '<span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">' + b + '</span>').join("") +
              '</div>'
            : '<p class="text-xs text-stone-500">keep logging expenses under budget to unlock month-end badges.</p>') +
          '</div>',
      },
    ];

    wrappedSlideIndex = 0;
    renderWrappedSlide();
    modal.classList.remove("hidden");
  }

  function closeMonthlySummary() {
    const modal = document.getElementById("summary-modal");
    if (modal) modal.classList.add("hidden");
  }

  function buildBadgeStates() {
    const totalSpent = expenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const foodSpent = expenses
      .filter((item) => String(item.category).toLowerCase() === "food")
      .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const streak = getMaxConsecutiveDays(expenses);
    const usagePct = budgetLimit > 0 ? (totalSpent / budgetLimit) * 100 : 0;
    const foodBudgetPct = budgetLimit > 0 ? (foodSpent / budgetLimit) * 100 : 0;
    const uniqueCats = new Set(expenses.map((e) => e.category)).size;
    const smallCount = expenses.filter((e) => Number(e.amount) < 50).length;
    const hasWeekend = expenses.some((e) => {
      if (!e.date) return false;
      const d = new Date(e.date + "T00:00:00").getDay();
      return d === 0 || d === 6;
    });

    const savingsUnlockedNow =
      unlockedBadges.has("savings-master") ||
      (isEndOfMonth() && expenses.length >= 1 && usagePct < 80);

    const homeChefUnlockedNow =
      unlockedBadges.has("home-chef") ||
      (isEndOfMonth() && expenses.length >= 3 && foodBudgetPct < 25);

    return {
      "first-step": {
        unlocked: expenses.length >= 1,
        progress: Math.min(expenses.length, 1) + " / 1 expense",
      },
      "savings-master": {
        unlocked: savingsUnlockedNow,
        progress: unlockedBadges.has("savings-master")
          ? "earned at month-end (" + Math.round(usagePct) + "% used)"
          : isEndOfMonth()
            ? Math.round(usagePct) + "% of budget used (target < 80%)"
            : "unlocks on the 28th+ or via end month",
      },
      "consistent-tracker": {
        unlocked: streak >= 3,
        progress: Math.min(streak, 3) + " / 3 consecutive days",
      },
      "home-chef": {
        unlocked: homeChefUnlockedNow,
        progress: unlockedBadges.has("home-chef")
          ? "earned at month-end (food " + Math.round(foodBudgetPct) + "% of budget)"
          : isEndOfMonth()
            ? Math.min(expenses.length, 3) + "/3 expenses · food " + Math.round(foodBudgetPct) + "% (< 25%)"
            : "unlocks on the 28th+ or via end month",
      },
      data_hunter: {
        unlocked: expenses.length >= 10,
        progress: Math.min(expenses.length, 10) + " / 10 expenses",
      },
      category_master: {
        unlocked: uniqueCats >= 4,
        progress: Math.min(uniqueCats, 4) + " / 4 categories",
      },
      small_steps: {
        unlocked: smallCount >= 3,
        progress: Math.min(smallCount, 3) + " / 3 expenses under ₺50",
      },
      weekend_planner: {
        unlocked: hasWeekend,
        progress: hasWeekend ? "weekend expense logged" : "0 / 1 weekend expense",
      },
      quick_editor: {
        unlocked: getFlag(STORAGE_FLAG_EDITED),
        progress: getFlag(STORAGE_FLAG_EDITED) ? "first edit completed" : "0 / 1 edited expense",
      },
      calendar_explorer: {
        unlocked: getFlag(STORAGE_FLAG_CALENDAR),
        progress: getFlag(STORAGE_FLAG_CALENDAR) ? "calendar explored" : "open a day in calendar",
      },
      smart_budget: {
        unlocked: getFlag(STORAGE_FLAG_CUSTOM_BUDGET),
        progress: getFlag(STORAGE_FLAG_CUSTOM_BUDGET) ? "custom budget saved" : "change default limit",
      },
      weekly_streak: {
        unlocked: streak >= 7,
        progress: Math.min(streak, 7) + " / 7 consecutive days",
      },
    };
  }

  function createBadgeCard(badge, st, isUnlocked, compact) {
    const card = document.createElement("article");
    card.className =
      "rounded-2xl border p-4 transition flex flex-col gap-3 " +
      (isUnlocked
        ? "bg-emerald-50/50 border-emerald-200 shadow-sm"
        : "bg-slate-50 border-slate-200/80 opacity-75");

    const top = document.createElement("div");
    top.className = "flex items-center gap-3";

    const imgWrap = document.createElement("div");
    imgWrap.className =
      "w-12 h-12 rounded-2xl shrink-0 border border-white shadow-sm overflow-hidden bg-[#FEF3C7] flex items-center justify-center";

    const img = document.createElement("img");
    img.src = badge.image;
    img.alt = badge.title;
    img.className =
      "w-full h-full object-cover " + (isUnlocked ? "" : "grayscale opacity-60");
    img.onerror = () => {
      img.remove();
      imgWrap.innerHTML = '<i data-lucide="' + (badge.icon || "award") + '" class="w-5 h-5 text-amber-700"></i>';
      refreshIcons();
    };
    imgWrap.appendChild(img);

    const info = document.createElement("div");
    info.className = "min-w-0";

    const title = document.createElement("h3");
    title.className = "text-sm font-bold text-slate-900 truncate";
    title.textContent = badge.title;

    const status = document.createElement("span");
    status.className =
      "inline-block mt-0.5 text-[11px] font-bold " +
      (isUnlocked ? "text-emerald-700" : "text-slate-400");
    status.textContent = isUnlocked ? "unlocked" : "locked";

    info.appendChild(title);
    info.appendChild(status);
    top.appendChild(imgWrap);
    top.appendChild(info);
    card.appendChild(top);

    if (!compact) {
      const desc = document.createElement("p");
      desc.className = "text-xs text-slate-600 leading-relaxed";
      desc.textContent = badge.desc;
      card.appendChild(desc);
    }

    const prog = document.createElement("p");
    prog.className =
      "mt-auto text-[11px] font-semibold " +
      (isUnlocked ? "text-emerald-700" : "text-slate-500");
    prog.textContent = st ? st.progress : "";
    card.appendChild(prog);

    return card;
  }

  function renderBadgeFilters() {
    const wrap = document.getElementById("badge-filters");
    if (!wrap) return;
    wrap.innerHTML = "";
    ["all", "unlocked", "locked"].forEach((key) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const active = activeBadgeFilter === key;
      btn.className =
        "px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer " +
        (active
          ? "bg-[#F472B6] text-white border-[#EC4899] shadow-sm"
          : "bg-[#FAF6E9] text-stone-600 border-[#e6dec2] hover:bg-[#FEF3C7]");
      btn.textContent = key;
      btn.addEventListener("click", () => {
        activeBadgeFilter = key;
        renderBadges(false);
      });
      wrap.appendChild(btn);
    });
  }

  function renderBadges(notifyNew) {
    const previewGrid = document.getElementById("badges-grid");
    const fullGrid = document.getElementById("badges-full-grid");
    const pill = document.getElementById("badge-progress-pill");
    const pageSummary = document.getElementById("badges-page-summary");
    const pagePercent = document.getElementById("badges-page-percent");
    const pageBar = document.getElementById("badges-page-bar");

    const states = buildBadgeStates();
    let unlockedCount = 0;
    let newlyUnlocked = false;

    const evaluated = BADGE_DEFS.map((badge) => {
      const st = states[badge.id];
      const isUnlocked = Boolean(st && st.unlocked) || unlockedBadges.has(badge.id);
      if (isUnlocked) {
        unlockedCount += 1;
        if (!unlockedBadges.has(badge.id)) {
          unlockedBadges.add(badge.id);
          newlyUnlocked = true;
          if (notifyNew) showCelebrationToast(badge);
        }
      }
      return { badge, st, isUnlocked };
    });

    if (newlyUnlocked) saveUnlockedBadges();

    const pct = Math.round((unlockedCount / BADGE_DEFS.length) * 100);
    if (pill) pill.textContent = unlockedCount + " / " + BADGE_DEFS.length + " unlocked";
    if (pageSummary) pageSummary.textContent = unlockedCount + " / " + BADGE_DEFS.length + " badges unlocked";
    if (pagePercent) pagePercent.textContent = pct + "%";
    if (pageBar) pageBar.style.width = pct + "%";

    // Dashboard preview: show up to 4 badges (unlocked first)
    if (previewGrid) {
      previewGrid.innerHTML = "";
      const previewItems = evaluated
        .slice()
        .sort((a, b) => Number(b.isUnlocked) - Number(a.isUnlocked))
        .slice(0, 4);
      previewItems.forEach(({ badge, st, isUnlocked }) => {
        previewGrid.appendChild(createBadgeCard(badge, st, isUnlocked, true));
      });
    }

    // Full badges page
    renderBadgeFilters();
    if (fullGrid) {
      fullGrid.innerHTML = "";
      const filtered = evaluated.filter(({ isUnlocked }) => {
        if (activeBadgeFilter === "unlocked") return isUnlocked;
        if (activeBadgeFilter === "locked") return !isUnlocked;
        return true;
      });
      filtered.forEach(({ badge, st, isUnlocked }) => {
        fullGrid.appendChild(createBadgeCard(badge, st, isUnlocked, false));
      });
    }
    renderLeaderboard();
  }

  /* ----------------------------------------------------------
     Reset All Data Modal
     ---------------------------------------------------------- */
  function openResetModal() {
    const modal = document.getElementById("reset-modal");
    if (modal) modal.classList.remove("hidden");
    refreshIcons();
  }

  function closeResetModal() {
    const modal = document.getElementById("reset-modal");
    if (modal) modal.classList.add("hidden");
  }

  function resetAllData() {
    try {
      window.localStorage.removeItem(STORAGE_BUDGET_KEY);
      window.localStorage.removeItem(STORAGE_EXPENSES_KEY);
      window.localStorage.removeItem(STORAGE_BADGES_KEY);
      window.localStorage.removeItem(STORAGE_CUSTOM_CATS_KEY);
      window.localStorage.removeItem(STORAGE_RECURRING_KEY);
      window.localStorage.removeItem(STORAGE_GOALS_KEY);
      window.localStorage.removeItem(STORAGE_FRIENDS_KEY);
      window.localStorage.removeItem(STORAGE_FLAG_EDITED);
      window.localStorage.removeItem(STORAGE_FLAG_CALENDAR);
      window.localStorage.removeItem(STORAGE_FLAG_CUSTOM_BUDGET);
    } catch (_err) {
      // Ignore storage errors
    }
    budgetLimit = DEFAULT_BUDGET;
    expenses = [];
    customCategories = [];
    recurringTemplates = [];
    categoryGoals = {};
    friendsList = DEFAULT_FRIENDS.map((f) => Object.assign({}, f));
    unlockedBadges = new Set();
    editingId = null;
    activeFilter = "all";
    populateCategorySelect();
    selectedDateISO = todayISO();
    const budgetInput = document.getElementById("budget-input");
    if (budgetInput) budgetInput.value = String(DEFAULT_BUDGET);
    resetForm();
    closeResetModal();
    renderAll(false);
  }

  /* ----------------------------------------------------------
     Calendar & Monthly Comparative Analysis
     ---------------------------------------------------------- */
  function getMonthKey(year, monthIndex) {
    return year + "-" + String(monthIndex + 1).padStart(2, "0");
  }

  function formatMonthLabel(year, monthIndex) {
    return new Date(year, monthIndex, 1).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  }

  function renderCalendar() {
    const grid = document.getElementById("calendar-grid");
    const label = document.getElementById("cal-month-label");
    if (!grid || !label) return;

    label.textContent = formatMonthLabel(calYear, calMonth);
    grid.innerHTML = "";

    const monthKey = getMonthKey(calYear, calMonth);
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const firstDayJS = new Date(calYear, calMonth, 1).getDay(); // 0=Sun
    const leadingBlanks = (firstDayJS + 6) % 7; // Mon=0

    const totalsByDay = {};
    expenses.forEach((item) => {
      if (item.date && item.date.startsWith(monthKey)) {
        totalsByDay[item.date] = (totalsByDay[item.date] || 0) + (Number(item.amount) || 0);
      }
    });

    const dailyThreshold = budgetLimit / Math.max(daysInMonth, 1);

    for (let i = 0; i < leadingBlanks; i++) {
      const blank = document.createElement("div");
      blank.className = "h-14 rounded-xl bg-transparent";
      grid.appendChild(blank);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const iso = monthKey + "-" + String(day).padStart(2, "0");
      const dayTotal = totalsByDay[iso] || 0;
      const isSelected = selectedDateISO === iso;
      const isHigh = dayTotal > dailyThreshold && dayTotal > 0;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "h-14 rounded-xl border p-1 flex flex-col items-center justify-between transition cursor-pointer " +
        (isSelected
          ? "bg-[#F472B6] text-white border-[#EC4899] shadow-sm"
          : isHigh
            ? "bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100"
            : dayTotal > 0
              ? "bg-[#FEF3C7]/70 text-stone-900 border-[#FCD34D]/60 hover:bg-[#FEF3C7]"
              : "bg-slate-50/80 text-stone-600 border-slate-100 hover:bg-slate-100");

      const num = document.createElement("span");
      num.className = "text-xs font-bold leading-none mt-0.5";
      num.textContent = String(day);
      btn.appendChild(num);

      if (dayTotal > 0) {
        const amt = document.createElement("span");
        amt.className =
          "text-[9px] font-extrabold leading-none truncate max-w-full " +
          (isSelected ? "text-white" : isHigh ? "text-rose-600" : "text-amber-800");
        amt.textContent = "₺" + Math.round(dayTotal);
        btn.appendChild(amt);
      } else {
        const spacer = document.createElement("span");
        spacer.className = "h-2";
        btn.appendChild(spacer);
      }

      btn.addEventListener("click", () => {
        selectedDateISO = iso;
        if (!getFlag(STORAGE_FLAG_CALENDAR)) {
          setFlag(STORAGE_FLAG_CALENDAR);
          renderBadges(true);
        }
        renderCalendar();
        renderSelectedDay();
      });

      grid.appendChild(btn);
    }

    renderSelectedDay();
  }

  function renderSelectedDay() {
    const titleEl = document.getElementById("selected-day-title");
    const totalEl = document.getElementById("selected-day-total");
    const listEl = document.getElementById("selected-day-list");
    if (!titleEl || !totalEl || !listEl) return;

    const dayItems = expenses.filter((e) => e.date === selectedDateISO);
    const total = dayItems.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

    try {
      const d = new Date(selectedDateISO + "T00:00:00");
      titleEl.textContent = d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch (_err) {
      titleEl.textContent = selectedDateISO;
    }

    totalEl.textContent = formatMoney(total);
    listEl.innerHTML = "";

    if (dayItems.length === 0) {
      const p = document.createElement("p");
      p.className = "text-xs text-stone-500 py-3";
      p.textContent = "No expenses logged on this day.";
      listEl.appendChild(p);
      return;
    }

    dayItems.forEach((item) => {
      const row = document.createElement("div");
      row.className = "flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-[#e6dec2]";

      const left = document.createElement("div");
      left.className = "min-w-0";
      const note = document.createElement("p");
      note.className = "text-xs font-bold text-stone-900 truncate";
      note.textContent = item.note || item.category;
      const cat = document.createElement("p");
      cat.className = "text-[10px] text-stone-500";
      cat.textContent = item.category;
      left.appendChild(note);
      left.appendChild(cat);

      const amt = document.createElement("span");
      amt.className = "text-xs font-extrabold text-stone-900 shrink-0";
      amt.textContent = formatMoney(item.amount);

      row.appendChild(left);
      row.appendChild(amt);
      listEl.appendChild(row);
    });
  }

  function sumByCategoryForMonth(monthKey) {
    const totals = {};
    expenses.forEach((item) => {
      if (item.date && item.date.startsWith(monthKey)) {
        totals[item.category] = (totals[item.category] || 0) + (Number(item.amount) || 0);
      }
    });
    return totals;
  }

  function loadDemoLastMonthData() {
    const prevDate = new Date(calYear, calMonth - 1, 1);
    const prevKey = getMonthKey(prevDate.getFullYear(), prevDate.getMonth());
    const samples = [
      { amount: 420, category: "Food", note: "Grocery run (demo)", day: "04" },
      { amount: 180, category: "Transport", note: "Student transit pass (demo)", day: "09" },
      { amount: 210, category: "Entertainment", note: "Cinema & snacks (demo)", day: "15" },
      { amount: 140, category: "Stationery", note: "Notebooks & pens (demo)", day: "19" },
      { amount: 310, category: "Food", note: "Campus cafeteria (demo)", day: "23" },
    ];

    samples.forEach((s) => {
      expenses.push({
        id: createId(),
        amount: s.amount,
        category: s.category,
        note: s.note,
        date: prevKey + "-" + s.day,
      });
    });

    saveExpenses();
    renderAll(false);
  }

  function renderMonthlyAnalysis() {
    const subEl = document.getElementById("analysis-subtitle");
    const compEl = document.getElementById("analysis-comparisons");
    const tipsEl = document.getElementById("analysis-tips");
    const demoBtn = document.getElementById("load-demo-prev-btn");
    if (!compEl || !tipsEl) return;

    const currKey = getMonthKey(calYear, calMonth);
    const prevDate = new Date(calYear, calMonth - 1, 1);
    const prevKey = getMonthKey(prevDate.getFullYear(), prevDate.getMonth());
    const currTotals = sumByCategoryForMonth(currKey);
    const prevTotals = sumByCategoryForMonth(prevKey);

    const hasPrev = Object.keys(prevTotals).length > 0;
    const prevLabel = formatMonthLabel(prevDate.getFullYear(), prevDate.getMonth());
    if (subEl) {
      subEl.textContent = "Comparing " + formatMonthLabel(calYear, calMonth) + " vs. " + prevLabel;
    }
    if (demoBtn) {
      demoBtn.classList.toggle("hidden", hasPrev);
    }

    compEl.innerHTML = "";
    tipsEl.innerHTML = "";

    if (!hasPrev) {
      const msg = document.createElement("div");
      msg.className = "col-span-full rounded-2xl bg-[#FAF6E9] border border-[#e6dec2] p-4 text-xs text-stone-600";
      msg.textContent =
        "No expenses found for " +
        prevLabel +
        ". Add data for last month or click \"Load Demo Data for Last Month\" to see category comparisons.";
      compEl.appendChild(msg);
      return;
    }

    const categories = Array.from(
      new Set([...Object.keys(currTotals), ...Object.keys(prevTotals)])
    );
    const increasedCategories = [];

    categories.forEach((cat) => {
      const curr = currTotals[cat] || 0;
      const prev = prevTotals[cat] || 0;
      const diff = curr - prev;
      const pct = prev > 0 ? Math.round((diff / prev) * 100) : curr > 0 ? 100 : 0;

      const card = document.createElement("div");
      card.className =
        "rounded-2xl border p-3.5 " +
        (diff > 0
          ? "bg-rose-50/70 border-rose-200"
          : diff < 0
            ? "bg-emerald-50/70 border-emerald-200"
            : "bg-slate-50 border-slate-200");

      const top = document.createElement("div");
      top.className = "flex items-center justify-between gap-2";
      const catEl = document.createElement("span");
      catEl.className = "text-xs font-extrabold text-stone-900";
      catEl.textContent = cat;
      const badge = document.createElement("span");
      badge.className =
        "text-[11px] font-bold " +
        (diff > 0 ? "text-rose-600" : diff < 0 ? "text-emerald-700" : "text-stone-500");
      badge.textContent = diff > 0 ? "+" + pct + "%" : diff < 0 ? pct + "%" : "0%";
      top.appendChild(catEl);
      top.appendChild(badge);

      const desc = document.createElement("p");
      desc.className = "text-[11px] text-stone-600 mt-1";
      if (diff > 0) {
        increasedCategories.push(cat);
        desc.textContent =
          "You spent " + pct + "% more on " + cat + " than last month (" + formatMoney(curr) + " vs " + formatMoney(prev) + ").";
      } else if (diff < 0) {
        desc.textContent =
          cat + " spending dropped by " + Math.abs(pct) + "% (" + formatMoney(curr) + " vs " + formatMoney(prev) + ").";
      } else {
        desc.textContent = cat + " spending stayed the same at " + formatMoney(curr) + ".";
      }

      card.appendChild(top);
      card.appendChild(desc);

      if (diff > 0) {
        const tipList = SAVING_TIPS[cat] || SAVING_TIPS["Other"];
        const toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.className =
          "mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-800 hover:text-amber-950 transition cursor-pointer";
        toggleBtn.setAttribute("aria-expanded", "false");
        toggleBtn.innerHTML =
          '<i data-lucide="lightbulb" class="w-3.5 h-3.5"></i>' +
          "<span>Show saving tip</span>" +
          '<i data-lucide="chevron-down" class="w-3.5 h-3.5 transition-transform duration-200 tip-chevron"></i>';

        const tipPanel = document.createElement("div");
        tipPanel.className =
          "overflow-hidden transition-all duration-300 max-h-0 opacity-0";
        const tipInner = document.createElement("p");
        tipInner.className =
          "mt-2 p-2.5 rounded-xl bg-[#FEF3C7]/75 border border-[#FCD34D]/70 text-[11px] text-stone-700 leading-relaxed";
        tipInner.textContent = tipList[0];
        tipPanel.appendChild(tipInner);

        toggleBtn.addEventListener("click", () => {
          const isOpen = toggleBtn.getAttribute("aria-expanded") === "true";
          toggleBtn.setAttribute("aria-expanded", String(!isOpen));
          const labelSpan = toggleBtn.querySelector("span");
          const chev = toggleBtn.querySelector(".tip-chevron");
          if (labelSpan) labelSpan.textContent = isOpen ? "Show saving tip" : "Hide saving tip";
          if (chev) chev.style.transform = isOpen ? "rotate(0deg)" : "rotate(180deg)";
          if (isOpen) {
            tipPanel.classList.add("max-h-0", "opacity-0");
            tipPanel.classList.remove("max-h-40", "opacity-100");
          } else {
            tipPanel.classList.remove("max-h-0", "opacity-0");
            tipPanel.classList.add("max-h-40", "opacity-100");
          }
        });

        card.appendChild(toggleBtn);
        card.appendChild(tipPanel);
      }

      compEl.appendChild(card);
    });
  }

  function renderAll(notifyBadges) {
    renderSummary();
    renderFilterButtons();
    renderCategoryGoals();
    renderRecurringList();
    renderExpenses();
    renderChart();
    renderCalendar();
    renderMonthlyAnalysis();
    renderBadges(Boolean(notifyBadges));
    refreshIcons();
  }

  /* ----------------------------------------------------------
     CRUD Actions
     ---------------------------------------------------------- */
  function startEdit(id) {
    const item = expenses.find((e) => e.id === id);
    if (!item) return;

    editingId = id;
    document.getElementById("expense-amount").value = String(item.amount);
    document.getElementById("expense-category").value = item.category;
    document.getElementById("expense-note").value = item.note || "";
    document.getElementById("expense-date").value = item.date || todayISO();

    document.getElementById("form-heading").textContent = "Edit Expense";
    document.getElementById("expense-submit-btn").textContent = "Save Changes";
    document.getElementById("expense-cancel-btn").classList.remove("hidden");
    document.getElementById("expense-amount").focus();
  }

  function resetForm() {
    editingId = null;
    const form = document.getElementById("expense-form");
    if (form) form.reset();
    document.getElementById("expense-date").value = todayISO();
    document.getElementById("form-heading").textContent = "Add Expense";
    document.getElementById("expense-submit-btn").textContent = "Add Expense";
    document.getElementById("expense-cancel-btn").classList.add("hidden");
  }

  function removeExpense(id) {
    expenses = expenses.filter((item) => item.id !== id);
    if (editingId === id) resetForm();
    saveExpenses();
    renderAll();
  }

  /* ----------------------------------------------------------
     Event Listeners & Bootstrap
     ---------------------------------------------------------- */
  function exportExcelCsv() {
    const monthKey = getMonthKey(calYear, calMonth);
    const monthItems = expenses.filter((e) => e.date && e.date.startsWith(monthKey));
    const list = monthItems.length ? monthItems : expenses;
    const totalSpent = list.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const remaining = budgetLimit - totalSpent;

    const escapeCsv = (val) => {
      const str = String(val === undefined || val === null ? "" : val).replace(/"/g, '""');
      return '"' + str + '"';
    };

    const rows = [
      ["date", "category", "description", "amount (try)", "recurring"],
      ...list.map((e) => [
        e.date || "",
        e.category || "",
        e.note || "",
        Number(e.amount || 0).toFixed(2),
        e.recurringId ? "yes" : "no",
      ]),
      [],
      ["summary", "monthly budget", budgetLimit.toFixed(2)],
      ["summary", "total spent", totalSpent.toFixed(2)],
      ["summary", "remaining", remaining.toFixed(2)],
    ];

    const csv = "\uFEFF" + rows.map((r) => r.map(escapeCsv).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "budgy-report-" + monthKey + ".csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function exportPdfReport() {
    const monthKey = getMonthKey(calYear, calMonth);
    const monthLabel = formatMonthLabel(calYear, calMonth).toLowerCase();
    const monthItems = expenses.filter((e) => e.date && e.date.startsWith(monthKey));
    const list = monthItems.length ? monthItems : expenses;
    const totalSpent = list.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const remaining = budgetLimit - totalSpent;
    const usagePct = budgetLimit > 0 ? Math.round((totalSpent / budgetLimit) * 100) : 0;

    const byCat = {};
    list.forEach((e) => {
      byCat[e.category] = (byCat[e.category] || 0) + (Number(e.amount) || 0);
    });

    const catRows = Object.entries(byCat)
      .sort((a, b) => b[1] - a[1])
      .map(
        ([cat, val]) =>
          "<tr><td>" + cat + "</td><td style='text-align:right'>" + formatMoney(val) + "</td></tr>"
      )
      .join("");

    const itemRows = list
      .map(
        (e) =>
          "<tr><td>" +
          (e.date || "") +
          "</td><td>" +
          (e.category || "") +
          "</td><td>" +
          String(e.note || "-").replace(/</g, "&lt;") +
          "</td><td style='text-align:right'>" +
          formatMoney(e.amount) +
          "</td></tr>"
      )
      .join("");

    const win = window.open("", "_blank", "width=820,height=700");
    if (!win) return;
    win.document.write(
      "<!DOCTYPE html><html><head><title>budgy report " +
        monthKey +
        "</title><style>" +
        "body{font-family:system-ui,-apple-system,sans-serif;color:#1c1917;padding:32px;text-transform:lowercase;}" +
        "h1{margin:0;font-size:24px;} .sub{color:#78716c;font-size:12px;margin:4px 0 20px;}" +
        ".cards{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:24px;}" +
        ".card{background:#faf6e9;border:1px solid #e6dec2;border-radius:12px;padding:12px;}" +
        ".label{font-size:11px;color:#78716c;} .val{font-size:18px;font-weight:700;margin-top:4px;}" +
        "h2{font-size:14px;margin:20px 0 8px;} table{width:100%;border-collapse:collapse;font-size:12px;}" +
        "th,td{padding:8px;border-bottom:1px solid #e7e5e4;text-align:left;} th{color:#78716c;font-weight:600;}" +
        "</style></head><body>" +
        "<h1>budgy — monthly report</h1><p class='sub'>" +
        monthLabel +
        " · " +
        usagePct +
        "% of budget used</p>" +
        "<div class='cards'>" +
        "<div class='card'><div class='label'>monthly budget</div><div class='val'>" + formatMoney(budgetLimit) + "</div></div>" +
        "<div class='card'><div class='label'>total spent</div><div class='val'>" + formatMoney(totalSpent) + "</div></div>" +
        "<div class='card'><div class='label'>remaining</div><div class='val'>" + formatMoney(remaining) + "</div></div>" +
        "</div>" +
        "<h2>category breakdown</h2><table><thead><tr><th>category</th><th style='text-align:right'>total</th></tr></thead><tbody>" +
        (catRows || "<tr><td colspan='2'>no expenses recorded</td></tr>") +
        "</tbody></table>" +
        "<h2>expenses (" + list.length + ")</h2><table><thead><tr><th>date</th><th>category</th><th>description</th><th style='text-align:right'>amount</th></tr></thead><tbody>" +
        (itemRows || "<tr><td colspan='4'>no expenses recorded</td></tr>") +
        "</tbody></table></body></html>"
    );
    win.document.close();
    win.focus();
    win.print();
  }

  function bindEvents() {
    const budgetForm = document.getElementById("budget-form");
    const budgetInput = document.getElementById("budget-input");
    const expenseForm = document.getElementById("expense-form");
    const cancelBtn = document.getElementById("expense-cancel-btn");
    const endMonthBtn = document.getElementById("end-month-btn");
    const summaryModal = document.getElementById("summary-modal");
    const authBtn = document.getElementById("auth-btn");
    const authModal = document.getElementById("auth-modal");
    const authClose = document.getElementById("auth-modal-close");
    const authTabIn = document.getElementById("auth-tab-signin");
    const authTabUp = document.getElementById("auth-tab-signup");
    const authForm = document.getElementById("auth-form");
    const authErr = document.getElementById("auth-error");
    const authSignOut = document.getElementById("auth-signout-btn");
    const authDemoBtn = document.getElementById("auth-demo-btn");

    const loginAsDemo = () => {
      const demoUser = { uid: "demo_local", email: DEMO_EMAIL, isDemo: true };
      cloudUser = demoUser;
      saveDemoSession(demoUser);
      updateAuthUI();
      closeAuthModal();
    };

    if (authDemoBtn) authDemoBtn.addEventListener("click", loginAsDemo);

    if (authBtn) authBtn.addEventListener("click", openAuthModal);
    if (authClose) authClose.addEventListener("click", closeAuthModal);
    if (authModal) {
      authModal.addEventListener("click", (e) => {
        if (e.target === authModal) closeAuthModal();
      });
    }
    if (authTabIn) authTabIn.addEventListener("click", () => setAuthModeUI("signin"));
    if (authTabUp) authTabUp.addEventListener("click", () => setAuthModeUI("signup"));
    if (authSignOut) {
      authSignOut.addEventListener("click", async () => {
        if (cloudUser && cloudUser.isDemo) {
          saveDemoSession(null);
          cloudUser = null;
          updateAuthUI();
          closeAuthModal();
          return;
        }
        if (window.BudgyCloud) await window.BudgyCloud.signOut();
        closeAuthModal();
      });
    }
    if (authForm) {
      authForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = document.getElementById("auth-email").value.trim();
        const password = document.getElementById("auth-password").value;
        if (authErr) authErr.classList.add("hidden");

        // Allow demo credentials without Firebase setup
        if (email.toLowerCase() === DEMO_EMAIL && password === DEMO_PASS) {
          authForm.reset();
          loginAsDemo();
          return;
        }

        if (!window.BudgyCloud) return;
        try {
          if (authMode === "signup") {
            await window.BudgyCloud.signUp(email, password);
          } else {
            await window.BudgyCloud.signIn(email, password);
          }
          authForm.reset();
          closeAuthModal();
        } catch (err) {
          if (authErr) {
            authErr.textContent = (err && err.message ? err.message : "authentication failed.").toLowerCase();
            authErr.classList.remove("hidden");
          }
        }
      });
    }

    const summaryCloseBtn = document.getElementById("summary-modal-close");
    const wrappedPrevBtn = document.getElementById("wrapped-prev-btn");
    const wrappedNextBtn = document.getElementById("wrapped-next-btn");
    const simSlider = document.getElementById("sim-amount-slider");

    if (wrappedPrevBtn) {
      wrappedPrevBtn.addEventListener("click", () => {
        if (wrappedSlideIndex > 0) {
          wrappedSlideIndex -= 1;
          renderWrappedSlide();
        }
      });
    }
    if (wrappedNextBtn) {
      wrappedNextBtn.addEventListener("click", () => {
        if (wrappedSlideIndex < 3) {
          wrappedSlideIndex += 1;
          renderWrappedSlide();
        } else {
          closeMonthlySummary();
        }
      });
    }

    if (simSlider) {
      simSlider.addEventListener("input", () => {
        simAmount = Number(simSlider.value) || 100;
        renderSimulator();
      });
    }
    document.querySelectorAll(".sim-freq").forEach((btn) => {
      btn.addEventListener("click", () => {
        simFreq = btn.getAttribute("data-freq") || "daily";
        renderSimulator();
      });
    });
    document.querySelectorAll(".sim-preset").forEach((btn) => {
      btn.addEventListener("click", () => {
        simAmount = Number(btn.getAttribute("data-amount")) || 100;
        renderSimulator();
      });
    });
    const summaryDoneBtn = document.getElementById("summary-modal-done");
    const resetDataBtn = document.getElementById("reset-data-btn");
    const resetModal = document.getElementById("reset-modal");
    const resetCancelBtn = document.getElementById("reset-cancel-btn");
    const resetConfirmBtn = document.getElementById("reset-confirm-btn");
    const calPrevBtn = document.getElementById("cal-prev-btn");
    const calNextBtn = document.getElementById("cal-next-btn");
    const loadDemoPrevBtn = document.getElementById("load-demo-prev-btn");
    const friendForm = document.getElementById("friend-form");

    if (friendForm) {
      friendForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const nameInput = document.getElementById("friend-name-input");
        const badgesInput = document.getElementById("friend-badges-input");
        const name = nameInput ? nameInput.value.trim().toLowerCase() : "";
        const badges = Math.min(BADGE_DEFS.length, Math.max(0, Number(badgesInput ? badgesInput.value : 0) || 0));
        if (!name) return;
        friendsList.push({ id: "fr_" + Date.now().toString(36), name, badges });
        saveFriends();
        friendForm.reset();
        renderLeaderboard();
      });
    }
    const exportExcelBtn = document.getElementById("export-excel-btn");
    const exportPdfBtn = document.getElementById("export-pdf-btn");
    const currencySelect = document.getElementById("currency-select");
    const themeSelect = document.getElementById("theme-select");

    if (themeSelect) {
      themeSelect.addEventListener("change", () => {
        applyTheme(themeSelect.value);
      });
    }

    if (currencySelect) {
      currencySelect.value = activeCurrency;
      currencySelect.addEventListener("change", () => {
        activeCurrency = currencySelect.value || "TRY";
        try {
          window.localStorage.setItem(STORAGE_CURRENCY_KEY, activeCurrency);
        } catch (_err) {
          // Ignore storage errors
        }
        updateFxRateNote();
        renderSimulator();
        renderAll(false);
      });
    }

    if (exportExcelBtn) exportExcelBtn.addEventListener("click", exportExcelCsv);
    if (exportPdfBtn) exportPdfBtn.addEventListener("click", exportPdfReport);
    const navBadgesBtn = document.getElementById("nav-badges-btn");
    const heroStartBtn = document.getElementById("hero-start-btn");
    const heroBadgesBtn = document.getElementById("hero-badges-btn");
    const backToTopBtn = document.getElementById("back-to-top-btn");
    const viewAllBadgesBtn = document.getElementById("view-all-badges-btn");
    const backToDashboardBtn = document.getElementById("back-to-dashboard-btn");

    if (heroStartBtn) {
      heroStartBtn.addEventListener("click", () => {
        const header = document.getElementById("site-header");
        if (header) header.scrollIntoView({ behavior: "smooth" });
      });
    }
    if (heroBadgesBtn) heroBadgesBtn.addEventListener("click", () => switchPage("badges"));

    if (backToTopBtn) {
      const updateBackToTop = () => {
        const show = window.scrollY > 300;
        backToTopBtn.classList.toggle("opacity-0", !show);
        backToTopBtn.classList.toggle("scale-90", !show);
        backToTopBtn.classList.toggle("pointer-events-none", !show);
        backToTopBtn.classList.toggle("opacity-100", show);
        backToTopBtn.classList.toggle("scale-100", show);
      };
      window.addEventListener("scroll", updateBackToTop, { passive: true });
      updateBackToTop();
      backToTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    const toggleCatBtn = document.getElementById("toggle-add-category-btn");
    const customCatBox = document.getElementById("custom-category-box");
    const customCatInput = document.getElementById("custom-category-input");
    const saveCustomCatBtn = document.getElementById("save-custom-category-btn");

    const goalForm = document.getElementById("goal-form");
    const goalCat = document.getElementById("goal-category");
    const goalAmount = document.getElementById("goal-amount");

    if (goalForm && goalCat && goalAmount) {
      goalForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const val = Number(goalAmount.value);
        if (!Number.isFinite(val) || val <= 0) return;
        const cat = String(goalCat.value).toLowerCase();
        categoryGoals[cat] = val;
        saveCategoryGoals();
        goalAmount.value = "";
        renderCategoryGoals();
      });
    }

    const addCustomCategory = () => {
      if (!customCatInput) return;
      const clean = customCatInput.value.trim().toLowerCase();
      if (!clean) return;
      if (!getAllCategories().includes(clean)) {
        customCategories.push(clean);
        saveCustomCategories();
      }
      populateCategorySelect(clean);
      populateGoalCategorySelect();
      renderFilterButtons();
      customCatInput.value = "";
      if (customCatBox) customCatBox.classList.add("hidden");
    };

    if (toggleCatBtn && customCatBox) {
      toggleCatBtn.addEventListener("click", () => {
        customCatBox.classList.toggle("hidden");
        if (!customCatBox.classList.contains("hidden") && customCatInput) {
          customCatInput.focus();
        }
      });
    }
    if (saveCustomCatBtn) saveCustomCatBtn.addEventListener("click", addCustomCategory);
    if (customCatInput) {
      customCatInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          addCustomCategory();
        }
      });
    }

    if (navBadgesBtn) navBadgesBtn.addEventListener("click", () => switchPage("badges"));
    if (viewAllBadgesBtn) viewAllBadgesBtn.addEventListener("click", () => switchPage("badges"));
    if (backToDashboardBtn) backToDashboardBtn.addEventListener("click", () => switchPage("dashboard"));

    if (resetDataBtn) resetDataBtn.addEventListener("click", openResetModal);
    if (resetCancelBtn) resetCancelBtn.addEventListener("click", closeResetModal);
    if (resetConfirmBtn) resetConfirmBtn.addEventListener("click", resetAllData);
    if (resetModal) {
      resetModal.addEventListener("click", (e) => {
        if (e.target === resetModal) closeResetModal();
      });
    }

    if (calPrevBtn) {
      calPrevBtn.addEventListener("click", () => {
        calMonth -= 1;
        if (calMonth < 0) {
          calMonth = 11;
          calYear -= 1;
        }
        renderCalendar();
        renderMonthlyAnalysis();
      });
    }

    if (calNextBtn) {
      calNextBtn.addEventListener("click", () => {
        calMonth += 1;
        if (calMonth > 11) {
          calMonth = 0;
          calYear += 1;
        }
        renderCalendar();
        renderMonthlyAnalysis();
      });
    }

    if (loadDemoPrevBtn) {
      loadDemoPrevBtn.addEventListener("click", loadDemoLastMonthData);
    }

    if (endMonthBtn) endMonthBtn.addEventListener("click", openMonthlySummary);
    if (summaryCloseBtn) summaryCloseBtn.addEventListener("click", closeMonthlySummary);
    if (summaryDoneBtn) summaryDoneBtn.addEventListener("click", closeMonthlySummary);
    if (summaryModal) {
      summaryModal.addEventListener("click", (e) => {
        if (e.target === summaryModal) closeMonthlySummary();
      });
    }

    if (budgetForm && budgetInput) {
      const commitBudget = () => {
        const raw = budgetInput.value.trim();
        if (raw === "") {
          budgetInput.value = String(budgetLimit);
          return;
        }
        const val = Number(raw);
        if (!Number.isFinite(val) || val <= 0) {
          budgetInput.value = String(budgetLimit);
          return;
        }
        if (val !== DEFAULT_BUDGET) {
          setFlag(STORAGE_FLAG_CUSTOM_BUDGET);
        }
        budgetLimit = val;
        saveBudget(budgetLimit);
        renderAll(true);
      };

      budgetForm.addEventListener("submit", (e) => {
        e.preventDefault();
        commitBudget();
      });

      budgetInput.addEventListener("blur", commitBudget);
    }

    if (expenseForm) {
      expenseForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const amount = Number(document.getElementById("expense-amount").value);
        const category = document.getElementById("expense-category").value;
        const note = document.getElementById("expense-note").value.trim();
        const date = document.getElementById("expense-date").value || todayISO();

        if (!Number.isFinite(amount) || amount <= 0) return;

        if (editingId) {
          setFlag(STORAGE_FLAG_EDITED);
          expenses = expenses.map((item) =>
            item.id === editingId
              ? Object.assign({}, item, { amount, category, note, date })
              : item
          );
        } else {
          const recurringChecked = Boolean(
            document.getElementById("expense-recurring") &&
              document.getElementById("expense-recurring").checked
          );
          let recurringId = null;
          if (recurringChecked) {
            const parsedDay = Number(date.split("-")[2]) || 1;
            recurringId = "rec_" + createId();
            recurringTemplates.push({
              id: recurringId,
              amount,
              category,
              note,
              dayOfMonth: parsedDay,
            });
            saveRecurring();
          }
          expenses.unshift({
            id: createId(),
            amount,
            category,
            note,
            date,
            recurringId,
          });
        }

        saveExpenses();
        resetForm();
        renderAll(true);
      });
    }

    if (cancelBtn) {
      cancelBtn.addEventListener("click", resetForm);
    }
  }

  function init() {
    applyTheme(loadTheme());
    const dateInput = document.getElementById("expense-date");
    if (dateInput) dateInput.value = todayISO();
    populateCategorySelect();
    populateGoalCategorySelect();
    applyMonthlyRecurring();
    renderSimulator();
    bindEvents();
    updateFxRateNote();
    renderAll();
    fetchLiveFxRates();
    initCloudAuth();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
