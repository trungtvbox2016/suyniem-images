
const REPORT_EMAIL = "trungtvbox2016@gmail.com";
const CACHE_PREFIX = "giole_v2_";
const DATA_VER = "20261230b";
const REMINDERS_KEY = "giole_reminders_v1";
const PINS_KEY = "giole_pins_v1";
const PAGE_SIZE = 24;

const DAY_KEYS = ["cn", "t2", "t3", "t4", "t5", "t6", "t7"];
const DAY_LABELS = {
  cn: "Chúa Nhật",
  t2: "Thứ Hai",
  t3: "Thứ Ba",
  t4: "Thứ Tư",
  t5: "Thứ Năm",
  t6: "Thứ Sáu",
  t7: "Thứ Bảy",
};

const state = {
  dioceses: [],
  churches: [],
  filtered: [],
  visibleCount: PAGE_SIZE,
  search: "",
  province: "",
  ward: "",
  dioceseId: "",
  deanery: "",
  status: "with_times",
  dayFilter: "today",
  reminders: [],
  pins: [],
  onlyPinned: false,
  userLoc: null,
  nearMeActive: false,
  activeModalData: null,
};

function loadPins() {
  try {
    const raw = localStorage.getItem(PINS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    state.pins = Array.isArray(arr) ? arr.filter((x) => typeof x === "string") : [];
  } catch {
    state.pins = [];
  }
}

function savePins() {
  try {
    localStorage.setItem(PINS_KEY, JSON.stringify(state.pins));
  } catch {}
  updatePinFilterUi();
}

function isPinned(id) {
  return state.pins.includes(id);
}

function togglePin(id) {
  const c = state.churches.find((x) => x.id === id);
  if (isPinned(id)) {
    state.pins = state.pins.filter((x) => x !== id);
    if (state.onlyPinned && state.pins.length === 0) state.onlyPinned = false;
    savePins();
    showToast("Đã bỏ ghim " + (c ? c.name : "nhà thờ") + ".");
  } else {
    state.pins = [id, ...state.pins];
    savePins();
    showToast("Đã ghim " + (c ? c.name : "nhà thờ") + " lên đầu danh sách.");
  }
  applyFilters();
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDist(km) {
  if (!Number.isFinite(km)) return "";
  if (km < 1) return Math.round(km * 1000) + " m";
  return km.toFixed(1).replace(".", ",") + " km";
}

function getChurchDist(c) {
  if (!state.userLoc || !c.lat || !c.lng) return Infinity;
  return haversineKm(state.userLoc.lat, state.userLoc.lng, Number(c.lat), Number(c.lng));
}

function updatePinFilterUi() {
  const countEl = document.getElementById("glPinCount");
  if (countEl) countEl.textContent = String(state.pins.length);
  const pinBtn = document.getElementById("glPinFilterBtn");
  if (pinBtn) pinBtn.classList.toggle("gl-active", state.onlyPinned);
  const gpsBtn = document.getElementById("glNearMeBtn");
  if (gpsBtn) gpsBtn.classList.toggle("gl-active", state.nearMeActive);
}

function setupExtraTools() {
  const firstPill = document.querySelector("#gl-app .pill");
  if (!firstPill || !firstPill.parentElement || document.getElementById("glPinFilterBtn")) return;
  const bar = firstPill.parentElement;

  const pinBtn = document.createElement("button");
  pinBtn.type = "button";
  pinBtn.id = "glPinFilterBtn";
  pinBtn.className = "gl-extra-pill";
  pinBtn.innerHTML = '⭐ Đã ghim (<span id="glPinCount">' + state.pins.length + "</span>)";
  pinBtn.addEventListener("click", () => {
    if (!state.onlyPinned && state.pins.length === 0) {
      showToast("Chưa có giáo xứ nào được ghim. Bấm ☆ Ghim trên thẻ nhà thờ để lưu.");
      return;
    }
    state.onlyPinned = !state.onlyPinned;
    updatePinFilterUi();
    applyFilters();
  });

  const gpsBtn = document.createElement("button");
  gpsBtn.type = "button";
  gpsBtn.id = "glNearMeBtn";
  gpsBtn.className = "gl-extra-pill";
  gpsBtn.textContent = "📍 Gần tôi";
  gpsBtn.addEventListener("click", () => {
    if (state.nearMeActive) {
      state.nearMeActive = false;
      gpsBtn.textContent = "📍 Gần tôi";
      updatePinFilterUi();
      applyFilters();
      showToast("Đã tắt sắp xếp theo vị trí.");
      return;
    }
    if (!navigator.geolocation) {
      showToast("Trình duyệt không hỗ trợ định vị GPS.");
      return;
    }
    gpsBtn.disabled = true;
    gpsBtn.textContent = "📍 Đang định vị…";
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        state.userLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        state.nearMeActive = true;
        gpsBtn.disabled = false;
        gpsBtn.textContent = "📍 Đang lọc gần tôi";
        updatePinFilterUi();
        applyFilters();
        showToast("Đã sắp xếp các nhà thờ gần vị trí của bạn nhất.");
      },
      (err) => {
        gpsBtn.disabled = false;
        gpsBtn.textContent = "📍 Gần tôi";
        const msg = err && err.code === 1
          ? "Bạn chưa cấp quyền vị trí (GPS) cho trình duyệt."
          : "Không lấy được vị trí GPS lúc này. Vui lòng thử lại.";
        showToast(msg);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  });

  bar.appendChild(pinBtn);
  bar.appendChild(gpsBtn);
  updatePinFilterUi();
}

// Fletro cung co id="searchInput" tren thanh tim kiem cua blog: chi lay phan tu trong app.
const $ = (id) => {
  const root = document.getElementById("gl-app") || document.querySelector(".page-wrap");
  const actual = id === "searchInput" && document.getElementById("gl-search-input") ? "gl-search-input" : id;
  if (root) {
    const el = root.querySelector('[id="' + actual + '"]');
    if (el) return el;
  }
  return document.getElementById(actual);
};

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normVi(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/\s+/g, " ")
    .trim();
}

// Current date/time in Asia/Ho_Chi_Minh (UTC+7)
function getVnNow() {
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const vnDate = new Date(utcMs + 7 * 3600000);
  return {
    nowMs: now.getTime(),
    year: vnDate.getFullYear(),
    month: vnDate.getMonth() + 1,
    day: vnDate.getDate(),
    dow: vnDate.getDay(), // 0=CN .. 6=T7
    dayKey: DAY_KEYS[vnDate.getDay()],
    hours: vnDate.getHours(),
    minutes: vnDate.getMinutes(),
    seconds: vnDate.getSeconds(),
    totalSeconds: vnDate.getHours() * 3600 + vnDate.getMinutes() * 60 + vnDate.getSeconds(),
  };
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function parseTimeToSec(hhmm) {
  const [h, m] = String(hhmm).split(":").map(Number);
  return (h || 0) * 3600 + (m || 0) * 60;
}

function formatCountdown(sec) {
  if (sec <= 0) return "Đang bắt đầu";
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (d > 0) return "Còn " + d + " ngày " + h + "g " + pad2(m) + "p";
  if (h > 0) return "Còn " + h + "g " + pad2(m) + "p " + pad2(s) + "s";
  return "Còn " + m + " phút " + pad2(s) + "s";
}

function showToast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.remove("gl-hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.add("gl-hidden"), 4200);
}

// Data fetch with localStorage cache fallback
async function fetchJsonCached(url, cacheKey) {
  try {
    const res = await fetch(url, { cache: "no-cache" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    try { localStorage.setItem(CACHE_PREFIX + cacheKey, JSON.stringify(data)); } catch {}
    return data;
  } catch (err) {
    try {
      const cached = localStorage.getItem(CACHE_PREFIX + cacheKey);
      if (cached) return JSON.parse(cached);
    } catch {}
    throw err;
  }
}

async function loadData() {
  const ASSET_BASE = "https://trungtvbox2016.github.io/suyniem-images/gio-le/";
  const index = await fetchJsonCached(ASSET_BASE + "data/dioceses.json?v=" + DATA_VER, "dioceses");
  state.dioceses = index.dioceses || [];
  const activeDioceses = state.dioceses.filter((d) => d.status === "active");
  const payloads = await Promise.all(
    activeDioceses.map((d) => fetchJsonCached(ASSET_BASE + d.dataFile.replace(/^\//, "") + "?v=" + DATA_VER, "diocese_" + d.id))
  );
  const all = [];
  for (const p of payloads) {
    for (const c of (p.churches || [])) {
      c._search = normVi([c.name, c.parishName, c.deanery, c.diocese, c.ward, c.province, c.address].join(" "));
      all.push(c);
    }
  }
  state.churches = all;
  populateFilters();
  const subEl = [...document.querySelectorAll(".gl-app p, .gl-hero p, .hero-sub, p")].find((el) => /Giai đoạn 1/i.test(el.textContent || ""));
  if (subEl && /Giai đoạn 1/i.test(subEl.textContent || "")) {
    const dioNames = state.dioceses.filter((d) => d.status === "active").map((d) => d.shortName).join(", ");
    subEl.innerHTML = "Tổng hợp từ nguồn chính thống các Giáo phận &amp; HĐGMVN · <strong>" + state.dioceses.length + " Giáo phận</strong> (" + dioNames + ")";
  }
  updateStatusPillCounts();
  applyFilters();
  renderUpcoming();
}

function populateFilters() {
  const provinces = [...new Set(state.churches.map((c) => c.province).filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi"));
  const provSel = $("provinceSelect");
  provSel.innerHTML = '<option value="">Tất cả Tỉnh / Thành</option>' +
    provinces.map((p) => '<option value="' + esc(p) + '">' + esc(p) + "</option>").join("");

  const dioSel = $("dioceseSelect");
  dioSel.innerHTML = '<option value="">Tất cả Giáo phận</option>' +
    state.dioceses.map((d) => '<option value="' + esc(d.id) + '">' + esc(d.name) + " (" + d.verifiedCount + ")</option>").join("");

  refreshDependentSelects();
}

function refreshDependentSelects() {
  const prov = state.province;
  const dio = state.dioceseId;

  const wardPool = state.churches.filter((c) => (!prov || c.province === prov) && (!dio || c.dioceseId === dio));
  const wards = [...new Set(wardPool.map((c) => c.ward).filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi"));
  const wardSel = $("wardSelect");
  const curWard = state.ward;
  wardSel.innerHTML = '<option value="">Tất cả Phường / Xã (' + wards.length + ")</option>" +
    wards.map((w) => '<option value="' + esc(w) + '"' + (w === curWard ? " selected" : "") + ">" + esc(w) + "</option>").join("");
  if (curWard && !wards.includes(curWard)) state.ward = "";

  const deanPool = state.churches.filter((c) => !dio || c.dioceseId === dio);
  const deaneries = [...new Set(deanPool.map((c) => c.deanery).filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi"));
  const deanSel = $("deanerySelect");
  const curDean = state.deanery;
  deanSel.innerHTML = '<option value="">Tất cả Giáo hạt (' + deaneries.length + ")</option>" +
    deaneries.map((d) => '<option value="' + esc(d) + '"' + (d === curDean ? " selected" : "") + ">" + esc(d) + "</option>").join("");
  if (curDean && !deaneries.includes(curDean)) state.deanery = "";
}

function updateStatusPillCounts() {
  const total = state.churches.length;
  const withTimes = state.churches.filter((c) => c.status !== "unverified").length;
  const conflict = state.churches.filter((c) => c.status === "conflict").length;
  const unverified = state.churches.filter((c) => c.status === "unverified").length;
  $("pillWithTimes").textContent = "Có giờ lễ (" + withTimes + ")";
  $("pillAll").textContent = "Tất cả (" + total + ")";
  $("pillConflict").textContent = "Đối chiếu khác biệt (" + conflict + ")";
  $("pillUnverified").textContent = "Chưa xác minh (" + unverified + ")";
}

let pendingSearch = false;
let searchDebounceTimer = null;
const searchResultNodes = [];

// Dua o tim kiem len ngay duoi tieu de va luu y, giu nguyen HTML nhung.
function setupProminentSearch() {
  const input = $("searchInput");
  const row = input && input.closest(".search-row");
  const upcoming = $("upcomingSection");
  if (!row || !upcoming || $("glSearchPanel")) return;

  const panel = document.createElement("section");
  panel.id = "glSearchPanel";
  panel.className = "gl-search-panel";
  panel.setAttribute("aria-label", "Tìm nhà thờ");

  const label = row.querySelector('label[for="searchInput"]');
  // Tach khoi o tim kiem chung cua theme Blogger.
  const appLabel = label;
  input.id = "gl-search-input";
  if (appLabel) appLabel.setAttribute("for", "gl-search-input");
  if (label) {
    label.classList.remove("sr-only");
    label.classList.add("gl-search-label");
    label.textContent = "Tìm nhanh nhà thờ";
    panel.appendChild(label);
  }

  const field = document.createElement("div");
  field.className = "gl-search-field";
  input.parentNode.insertBefore(field, input);
  field.appendChild(input);
  const icon = document.createElement("span");
  icon.className = "gl-search-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 5 5"></path></svg>';
  field.appendChild(icon);

  input.placeholder = "Gõ tên nhà thờ, giáo xứ... (không dấu cũng được)";
  input.setAttribute("aria-label", "Tìm nhà thờ, giáo xứ");
  input.setAttribute("aria-controls", "churchList");
  input.setAttribute("enterkeyhint", "search");

  row.classList.add("gl-search-row");
  panel.appendChild(row);
  const slot = document.createElement("div");
  slot.id = "glSearchResults";
  slot.className = "gl-search-results";
  panel.appendChild(slot);
  upcoming.parentNode.insertBefore(panel, upcoming);

  for (const id of ["resultsMeta", "churchList", "loadMoreWrap"]) {
    const node = $(id);
    const marker = document.createComment("gl:" + id);
    node.parentNode.insertBefore(marker, node);
    searchResultNodes.push({ node, marker });
  }
}

function placeSearchResults() {
  const slot = $("glSearchResults");
  if (!slot) return;
  const searching = normVi(state.search).length > 0;
  $("glSearchPanel").classList.toggle("gl-searching", searching);
  for (const { node, marker } of searchResultNodes) {
    if (searching) {
      if (node.parentNode !== slot) slot.appendChild(node);
    } else if (node.previousSibling !== marker) {
      marker.parentNode.insertBefore(node, marker.nextSibling);
    }
  }
}

function searchNorm(str) {
  return normVi(str).replace(/[^a-z0-9]+/g, " ").trim();
}

// Diem cang thap cang khop: ten nha tho duoc uu tien hon dia chi / giao hat.
function searchScore(c, q, tokens) {
  const strip = (s) => s.replace(/^(nha tho|giao xu|giao ho)\s+/, "");
  const shortQ = strip(q);
  let best = 100;
  for (const n of [searchNorm(c.name), searchNorm(c.parishName || c.name)]) {
    const short = strip(n);
    let score = 100;
    if (n === q || short === shortQ) score = 0;
    else if (short.startsWith(shortQ + " ")) score = 10;
    else if ((" " + n + " ").includes(" " + shortQ + " ")) score = 20;
    else if (n.includes(shortQ)) score = 30;
    else if (short.startsWith(shortQ)) score = 35;
    else if (tokens.every((t) => n.includes(t))) score = 40;
    if (score < best) best = score;
  }
  return best;
}

function applyFilters() {
  clearTimeout(searchDebounceTimer);
  searchDebounceTimer = null;
  if (pendingSearch) state.search = $("searchInput").value;
  pendingSearch = false;

  const rawQ = normVi(state.search);
  const q = searchNorm(rawQ) || rawQ;
  const tokens = q ? q.split(" ").filter(Boolean) : [];

  const matchesStatus = (c) => {
    if (state.status === "with_times" && c.status === "unverified") return false;
    if (state.status === "conflict" && c.status !== "conflict") return false;
    if (state.status === "unverified" && c.status !== "unverified") return false;
    return true;
  };

  const candidates = state.churches.filter((c) => {
    if (state.onlyPinned && !isPinned(c.id)) return false;
    if (state.province && c.province !== state.province) return false;
    if (state.ward && c.ward !== state.ward) return false;
    if (state.dioceseId && c.dioceseId !== state.dioceseId) return false;
    if (state.deanery && c.deanery !== state.deanery) return false;
    if (tokens.length === 0) return true;
    if (!c._searchNorm) c._searchNorm = searchNorm(c._search || "");
    return tokens.every((t) => c._searchNorm.includes(t));
  });

  if (tokens.length === 0) {
    state.filtered = state.onlyPinned ? candidates.slice() : candidates.filter(matchesStatus);
    if (state.nearMeActive && state.userLoc) {
      state.filtered.sort((a, b) =>
        (getChurchDist(a) - getChurchDist(b)) ||
        String(a.parishName || a.name).localeCompare(String(b.parishName || b.name), "vi")
      );
    } else if (state.pins.length > 0) {
      state.filtered.sort((a, b) =>
        (Number(!isPinned(a.id)) - Number(!isPinned(b.id))) ||
        String(a.parishName || a.name).localeCompare(String(b.parishName || b.name), "vi")
      );
    }
  } else {
    const scores = new Map(candidates.map((c) => [c, searchScore(c, q, tokens)]));
    // Nha tho co ten khop van hien thi du chua xac minh gio le.
    state.filtered = candidates.filter((c) =>
      matchesStatus(c) || (state.status === "with_times" && scores.get(c) < 100)
    );
    if (state.filtered.length === 0) state.filtered = candidates.slice();
    state.filtered.sort((a, b) =>
      (scores.get(a) - scores.get(b)) ||
      (state.nearMeActive && state.userLoc ? (getChurchDist(a) - getChurchDist(b)) : 0) ||
      (Number(!isPinned(a.id)) - Number(!isPinned(b.id))) ||
      (Number(a.status === "unverified") - Number(b.status === "unverified")) ||
      String(a.parishName || a.name).localeCompare(String(b.parishName || b.name), "vi")
    );
  }

  state.visibleCount = PAGE_SIZE;
  placeSearchResults();
  renderChurchList();
  renderUpcoming();
}

// Compute next upcoming Masses across filtered (or all) churches
function getUpcomingMasses(limit = 3) {
  const vn = getVnNow();
  const pool = state.filtered.some((c) => c.status !== "unverified")
    ? state.filtered
    : state.churches;

  const nearMode = Boolean(state.nearMeActive && state.userLoc);
  const candidates = [];
  for (const c of pool) {
    if (c.status === "unverified") continue;
    // Check today and tomorrow (offset 0 and 1)
    for (let dayOffset = 0; dayOffset <= 1; dayOffset++) {
      const dow = (vn.dow + dayOffset) % 7;
      const dKey = DAY_KEYS[dow];
      const items = c.schedule?.[dKey] || [];
      for (const it of items) {
        const massSec = parseTimeToSec(it.time);
        const diffSec = dayOffset * 86400 + massSec - vn.totalSeconds;
        if (diffSec > 0) {
          candidates.push({
            church: c,
            time: it.time,
            note: it.note || "",
            dayOffset,
            dayKey: dKey,
            dayLabel: dayOffset === 0 ? "Hôm nay (" + DAY_LABELS[dKey] + ")" : "Ngày mai (" + DAY_LABELS[dKey] + ")",
            diffSec,
            distKm: nearMode ? getChurchDist(c) : Infinity,
          });
          break; // earliest future mass for this church on this day
        }
      }
      if (candidates.length > 0 && candidates[candidates.length - 1].church === c) break;
    }
  }

  if (nearMode) {
    const withGeo = candidates
      .filter((x) => Number.isFinite(x.distKm))
      .sort((a, b) => a.distKm - b.distKm);

    if (withGeo.length > 0) {
      let nearby = null;
      for (const radiusKm of [3, 8, 20, 50]) {
        const within = withGeo.filter((x) => x.distKm <= radiusKm);
        if (within.length >= limit) {
          nearby = within.slice(0, 10);
          break;
        }
      }
      if (!nearby) nearby = withGeo.slice(0, Math.max(limit, 6));
      nearby.sort((a, b) =>
        (a.diffSec - b.diffSec) ||
        (a.distKm - b.distKm) ||
        a.church.parishName.localeCompare(b.church.parishName, "vi")
      );
      return nearby.slice(0, limit);
    }
  }

  candidates.sort((a, b) => a.diffSec - b.diffSec || a.church.parishName.localeCompare(b.church.parishName, "vi"));
  return candidates.slice(0, limit);
}

function renderUpcoming() {
  const vn = getVnNow();
  $("upcomingDayLabel").textContent = DAY_LABELS[vn.dayKey] + ", " + pad2(vn.day) + "/" + pad2(vn.month) + "/" + vn.year + " · Giờ VN (GMT+7)";
  const kickerEl = document.querySelector("#upcomingSection .upcoming-kicker");
  if (kickerEl) {
    if (state.nearMeActive && state.userLoc) {
      kickerEl.textContent = "SẮP DIỄN RA · GẦN TÔI";
    } else if (state.onlyPinned) {
      kickerEl.textContent = "SẮP DIỄN RA · ĐÃ GHIM";
    } else {
      kickerEl.textContent = "SẮP DIỄN RA";
    }
  }
  const list = getUpcomingMasses(3);
  const box = $("upcomingContent");
  if (list.length === 0) {
    box.innerHTML = '<div class="loading-text">Không có giờ lễ sắp diễn ra trong bộ lọc hiện tại.</div>';
    return;
  }
  box.innerHTML = '<div class="upcoming-grid">' + list.map((m) => {
    const distPart = (state.nearMeActive && Number.isFinite(m.distKm)) ? ("📍 ~" + formatDist(m.distKm)) : "";
    const sub = [distPart, m.church.ward || m.church.deanery, m.dayLabel].filter(Boolean).join(" · ");
    return '<div class="up-card">' +
      '<div class="up-row">' +
        '<span class="up-time">' + esc(m.time) + '</span>' +
        '<span class="up-countdown" data-up-sec="' + m.diffSec + '">' + esc(formatCountdown(m.diffSec)) + '</span>' +
      '</div>' +
      '<div class="up-name">' + esc(m.church.name) + '</div>' +
      '<div class="up-sub">' + esc(sub) + (m.note ? " · " + esc(m.note) : "") + '</div>' +
      '<div class="up-actions">' +
        '<button type="button" class="up-btn primary" data-remind-church="' + esc(m.church.id) + '" data-remind-day="' + esc(m.dayKey) + '" data-remind-time="' + esc(m.time) + '">🔔 Nhắc 30p</button>' +
        '<button type="button" class="up-btn" data-ics-church="' + esc(m.church.id) + '" data-ics-day="' + esc(m.dayKey) + '" data-ics-time="' + esc(m.time) + '" title="Lưu vào ứng dụng Lịch trên điện thoại hoặc máy tính">📅 Lưu lịch</button>' +
        '<button type="button" class="up-btn" data-focus-church="' + esc(m.church.id) + '">Xem</button>' +
      '</div>' +
    '</div>';
  }).join("") + '</div>';
}

// Group identical weekday schedules cleanly
function groupScheduleRows(sched, dayFilter, todayKey) {
  const rows = [];
  const sig = (k) => (sched?.[k] || []).map((x) => x.time + (x.note ? "(" + x.note + ")" : "")).join(",");

  const addRow = (label, dayKeyForRemind, items, isToday) => {
    if (!items || items.length === 0) return;
    rows.push({ label, dayKey: dayKeyForRemind, items, isToday });
  };

  if (dayFilter === "cn") {
    addRow("Chúa Nhật", "cn", sched.cn, todayKey === "cn");
    return rows;
  }
  if (dayFilter === "t7") {
    addRow("Thứ Bảy", "t7", sched.t7, todayKey === "t7");
    return rows;
  }

  // Always show Chúa Nhật first if dayFilter === "today" and today is CN, else show today or grouped
  const monFriSame = ["t3", "t4", "t5", "t6"].every((k) => sig(k) === sig("t2"));

  if (dayFilter === "weekday") {
    if (monFriSame && (sched.t2 || []).length > 0) {
      addRow("Thứ Hai – Thứ Sáu", ["t2", "t3", "t4", "t5", "t6"].includes(todayKey) ? todayKey : "t2", sched.t2, ["t2", "t3", "t4", "t5", "t6"].includes(todayKey));
    } else {
      for (const k of ["t2", "t3", "t4", "t5", "t6"]) {
        addRow(DAY_LABELS[k], k, sched[k], todayKey === k);
      }
    }
    return rows;
  }

  // Default ("today"): show Chúa Nhật, Thứ Hai – Thứ Sáu (or per day), Thứ Bảy — highlighting today
  addRow("Chúa Nhật", "cn", sched.cn, todayKey === "cn");
  if (monFriSame && (sched.t2 || []).length > 0) {
    const isWeekdayToday = ["t2", "t3", "t4", "t5", "t6"].includes(todayKey);
    addRow(isWeekdayToday ? "T2 – T6 (Hôm nay)" : "Thứ Hai – Thứ Sáu", isWeekdayToday ? todayKey : "t2", sched.t2, isWeekdayToday);
  } else {
    for (const k of ["t2", "t3", "t4", "t5", "t6"]) {
      addRow(todayKey === k ? DAY_LABELS[k] + " (Hôm nay)" : DAY_LABELS[k], k, sched[k], todayKey === k);
    }
  }
  addRow(todayKey === "t7" ? "Thứ Bảy (Hôm nay)" : "Thứ Bảy", "t7", sched.t7, todayKey === "t7");
  return rows;
}

function buildReportMailto(c) {
  const qs = "church=" + encodeURIComponent(c.name) +
    (c.address ? "&addr=" + encodeURIComponent(c.address) : "");
  return "https://blogsuyniem.blogspot.com/p/lien-he.html?" + qs;
}

function renderChurchCard(c, vn) {
  const badgeHtml = c.status === "verified"
    ? '<span class="badge verified">✓ Đã xác minh</span>'
    : c.status === "conflict"
      ? '<span class="badge conflict">⇄ Có đối chiếu</span>'
      : '<span class="badge unverified">Chưa xác minh</span>';

  const mapHref = (c.lat && c.lng)
    ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(c.lat + "," + c.lng)
    : "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(c.name + " " + c.address);

  let bodyHtml = "";
  const hasAnySched = DAY_KEYS.some((k) => (c.schedule?.[k] || []).length > 0);
  if (c.status === "unverified" && !hasAnySched) {
    bodyHtml = '<div class="unverified-box"><strong>Chưa xác minh giờ lễ:</strong> Nguồn chính thống hiện chưa niêm yết lịch lễ cụ thể cho cơ sở này. Nếu bạn có lịch lễ mới nhất, xin bấm <em>Báo sửa giờ lễ</em> bên dưới.</div>';
  } else {
    let rows = groupScheduleRows(c.schedule, state.dayFilter, vn.dayKey);
    if (rows.length === 0 && normVi(state.search)) {
      rows = groupScheduleRows(c.schedule, "today", vn.dayKey);
    }
    // Find next upcoming time today for highlight
    const todayTimes = (c.schedule?.[vn.dayKey] || []).map((x) => x.time);
    const nextToday = todayTimes.find((t) => parseTimeToSec(t) > vn.totalSeconds) || null;

    const unverifiedNotice = c.status === "unverified"
      ? '<div class="unverified-box" style="margin-bottom:8px"><strong>Chưa xác minh giờ lễ:</strong> Lịch bên dưới lấy từ nguồn tham khảo, chưa đối chiếu được nguồn chính thức giáo phận. Xin kiểm tra lại hoặc bấm <em>Báo sửa giờ lễ</em>.</div>'
      : "";
    if (rows.length === 0) {
      bodyHtml = unverifiedNotice + '<div class="unverified-box">Không có giờ lễ niêm yết cho ngày đang chọn.</div>';
    } else {
      bodyHtml = unverifiedNotice + '<div class="schedule-box">' + rows.map((r) => {
        const chips = r.items.map((it) => {
          const isNext = r.isToday && it.time === nextToday;
          return '<button type="button" class="time-chip' + (isNext ? " next-up" : "") + '" ' +
            'data-remind-church="' + esc(c.id) + '" data-remind-day="' + esc(r.dayKey) + '" data-remind-time="' + esc(it.time) + '" ' +
            'title="Bấm để đặt nhắc trước 30 phút hoặc lưu vào Lịch">' +
            '<span>' + esc(it.time) + '</span>' +
            (it.note ? '<span class="time-note">(' + esc(it.note) + ')</span>' : "") +
            '<span class="chip-bell" aria-hidden="true">🔔</span>' +
          '</button>';
        }).join("");
        return '<div class="sched-row">' +
          '<div class="sched-day' + (r.isToday ? " today-highlight" : "") + '">' + esc(r.label) + '</div>' +
          '<div class="time-chips">' + chips + '</div>' +
        '</div>';
      }).join("") + '</div>';
    }
  }

  let altHtml = "";
  if (c.altSchedule && c.altSchedule.schedule) {
    const altRows = groupScheduleRows(c.altSchedule.schedule, "today", vn.dayKey);
    const lines = altRows.map((r) => '<div><strong>' + esc(r.label.replace(" (Hôm nay)", "")) + ':</strong> ' + r.items.map((x) => esc(x.time)).join(", ") + '</div>').join("");
    altHtml = '<details class="alt-details">' +
      '<summary>Đối chiếu nguồn ' + esc(c.altSchedule.source) + ' (có chênh lệch với ' + esc(c.diocese) + ')</summary>' +
      '<div class="alt-grid">' + lines +
        '<div><a href="' + esc(c.altSchedule.url) + '" target="_blank" rel="noopener">Xem trực tiếp trên ' + esc(c.altSchedule.source) + ' ↗</a></div>' +
      '</div>' +
    '</details>';
  }

  const srcLinks = (c.sources || []).map((s) =>
    '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.name.split(" (")[0]) + '</a>'
  ).join(" · ");

  const pinned = isPinned(c.id);
  const distKm = getChurchDist(c);
  const distHtml = (state.nearMeActive && Number.isFinite(distKm))
    ? '<span class="dist-badge">~' + esc(formatDist(distKm)) + '</span>'
    : "";

  return '<article class="church-card' + (pinned ? " is-pinned" : "") + '" id="card-' + esc(c.id) + '">' +
    '<div class="card-head">' +
      '<div>' +
        '<h3 class="church-name">' + (pinned ? '<span class="pin-star" aria-hidden="true">⭐ </span>' : "") + esc(c.name) + '</h3>' +
        '<div class="church-hierarchy">' + esc(c.diocese) + ' · ' + esc(c.deanery) + '</div>' +
      '</div>' +
      '<div class="card-head-right">' +
        '<button type="button" class="pin-btn' + (pinned ? " is-pinned" : "") + '" data-pin-church="' + esc(c.id) + '" title="' + (pinned ? "Bỏ ghim giáo xứ này" : "Ghim giáo xứ hay đi lên đầu danh sách") + '">' +
          (pinned ? "⭐ Đã ghim" : "☆ Ghim") +
        '</button>' +
        badgeHtml +
      '</div>' +
    '</div>' +
    '<div class="church-addr">' +
      '<span>📍 ' + esc(c.address || c.province || "Việt Nam") + '</span>' +
      distHtml +
      (c.legacyAddress ? '<span class="legacy-tag">Địa chỉ cũ</span>' : "") +
      '<a class="map-link" href="' + esc(mapHref) + '" target="_blank" rel="noopener">Chỉ đường ↗</a>' +
    '</div>' +
    bodyHtml +
    altHtml +
    '<div class="card-foot">' +
      '<div class="source-info">' +
        '<span>Cập nhật: <strong>' + esc(c.checkedAtDisplay) + '</strong></span>' +
        '<span>Nguồn: ' + srcLinks + '</span>' +
      '</div>' +
      '<a class="report-btn" href="' + esc(buildReportMailto(c)) + '" target="_blank" rel="noopener" data-report-church="' + esc(c.name) + '">✎ Báo sửa giờ lễ</a>' +
    '</div>' +
  '</article>';
}

function renderChurchList() {
  const vn = getVnNow();
  const listEl = $("churchList");
  const total = state.filtered.length;
  const shown = Math.min(total, state.visibleCount);

  $("resultsMeta").innerHTML =
    '<span>Hiển thị <strong>' + shown + ' / ' + total + '</strong> nhà thờ</span>' +
    '<span>Bấm vào bất kỳ giờ lễ nào để đặt nhắc trước 30 phút hoặc lưu vào Lịch</span>';

  if (total === 0) {
    listEl.innerHTML = '<div class="empty-state">Không tìm thấy nhà thờ nào phù hợp với bộ lọc. Hãy thử xóa bớt từ khóa hoặc chọn "Tất cả".</div>';
    $("loadMoreWrap").classList.add("gl-hidden");
    return;
  }

  listEl.innerHTML = state.filtered.slice(0, shown).map((c) => renderChurchCard(c, vn)).join("");
  if (shown < total) {
    $("loadMoreWrap").classList.remove("gl-hidden");
    $("loadMoreBtn").textContent = "Xem thêm nhà thờ (còn " + (total - shown) + ")";
  } else {
    $("loadMoreWrap").classList.add("gl-hidden");
  }
}

// Compute next occurrence Date (in UTC ms) for a given Vietnam dayKey + HH:MM
function getNextOccurrenceMs(dayKey, hhmm) {
  const vn = getVnNow();
  const targetDow = DAY_KEYS.indexOf(dayKey);
  const massSec = parseTimeToSec(hhmm);
  let dayDelta = (targetDow - vn.dow + 7) % 7;
  if (dayDelta === 0 && massSec <= vn.totalSeconds) {
    dayDelta = 7;
  }
  const diffSec = dayDelta * 86400 + massSec - vn.totalSeconds;
  return {
    massMs: vn.nowMs + diffSec * 1000,
    diffSec,
    dayDelta,
  };
}

// Generate & download RFC 5545 .ics calendar file with -PT30M VALARM
function downloadIcs(church, dayKey, hhmm) {
  const occ = getNextOccurrenceMs(dayKey, hhmm);
  const vnStart = new Date(occ.massMs + 7 * 3600000);
  const vnEnd = new Date(occ.massMs + (7 * 3600 + 3600) * 1000); // 1 hour duration

  const fmtLocal = (d) =>
    d.getUTCFullYear() +
    pad2(d.getUTCMonth() + 1) +
    pad2(d.getUTCDate()) + "T" +
    pad2(d.getUTCHours()) +
    pad2(d.getUTCMinutes()) + "00";

  const nowStamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const escIcs = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Blog Suy Niem//Tra Cuu Gio Le//VI",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VTIMEZONE",
    "TZID:Asia/Ho_Chi_Minh",
    "BEGIN:STANDARD",
    "DTSTART:19700101T000000",
    "TZOFFSETFROM:+0700",
    "TZOFFSETTO:+0700",
    "TZNAME:+07",
    "END:STANDARD",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    "UID:" + church.id + "-" + dayKey + "-" + hhmm.replace(":", "") + "@giole.pighub.uk",
    "DTSTAMP:" + nowStamp,
    "DTSTART;TZID=Asia/Ho_Chi_Minh:" + fmtLocal(vnStart),
    "DTEND;TZID=Asia/Ho_Chi_Minh:" + fmtLocal(vnEnd),
    "SUMMARY:" + escIcs("Thánh Lễ - " + church.name + " (" + hhmm + ")"),
    "LOCATION:" + escIcs(church.address || church.province),
    "DESCRIPTION:" + escIcs(church.diocese + " · " + church.deanery + "\\nNguồn: giole.pighub.uk\\nLưu ý: Giờ lễ có thể thay đổi vào dịp đại lễ."),
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:" + escIcs("Còn 30 phút nữa đến Thánh Lễ tại " + church.name + " lúc " + hhmm),
    "TRIGGER:-PT30M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "gio-le-" + church.id + "-" + hhmm.replace(":", "") + ".ics";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast("Đã tải lịch nhắc trước 30 phút! Mở file để thêm vào ứng dụng Lịch.");
}

// Reminders management
function loadReminders() {
  try {
    const raw = JSON.parse(localStorage.getItem(REMINDERS_KEY) || "[]");
    const now = Date.now();
    state.reminders = Array.isArray(raw) ? raw.filter((r) => r.massMs > now) : [];
  } catch {
    state.reminders = [];
  }
  renderRemindersBar();
}

function saveReminders() {
  try { localStorage.setItem(REMINDERS_KEY, JSON.stringify(state.reminders)); } catch {}
  renderRemindersBar();
}

function renderRemindersBar() {
  const bar = $("remindersBar");
  const list = $("remindersList");
  if (state.reminders.length === 0) {
    bar.classList.add("gl-hidden");
    return;
  }
  bar.classList.remove("gl-hidden");
  list.innerHTML = state.reminders.map((r) =>
    '<span class="reminder-tag">' +
      '<span>🔔 ' + esc(r.churchName) + ' · ' + esc(DAY_LABELS[r.dayKey]) + ' ' + esc(r.time) + '</span>' +
      '<button type="button" data-cancel-rem="' + esc(r.id) + '" aria-label="Hủy nhắc">✕</button>' +
    '</span>'
  ).join("");
}

function scheduleBrowserReminder(church, dayKey, hhmm) {
  const occ = getNextOccurrenceMs(dayKey, hhmm);
  const triggerMs = occ.massMs - 30 * 60000;
  const remId = church.id + "|" + dayKey + "|" + hhmm;

  state.reminders = state.reminders.filter((r) => r.id !== remId);
  state.reminders.push({
    id: remId,
    churchId: church.id,
    churchName: church.name,
    address: church.address,
    dayKey,
    time: hhmm,
    massMs: occ.massMs,
    triggerMs,
    fired: false,
  });
  saveReminders();

  const alreadyGranted = ("Notification" in window) && Notification.permission === "granted";
  if (triggerMs <= Date.now()) {
    showToast("Lễ lúc " + hhmm + " chỉ còn dưới 30 phút! Đã bật nhắc ngay trên trang.");
  } else if (alreadyGranted) {
    showToast("Đã bật thông báo trình duyệt trước 30 phút cho lễ " + hhmm + " tại " + church.name);
  } else {
    showToast("Đã bật nhắc trước 30 phút cho lễ " + hhmm + " tại " + church.name + " (nên bấm Lưu lịch để nhắc ngay cả khi đóng trình duyệt).");
    if ("Notification" in window && Notification.permission === "default") {
      try {
        Promise.resolve(Notification.requestPermission()).then((perm) => {
          if (perm === "granted") {
            showToast("Đã cấp quyền thông báo trình duyệt cho nhắc giờ lễ!");
          }
        }).catch(() => {});
      } catch {}
    }
  }
}

function checkDueReminders() {
  const now = Date.now();
  let changed = false;
  for (const r of state.reminders) {
    if (!r.fired && now >= r.triggerMs && now < r.massMs + 5 * 60000) {
      r.fired = true;
      changed = true;
      const msg = "Sắp đến Thánh Lễ lúc " + r.time + " tại " + r.churchName + " (còn khoảng 30 phút).";
      showToast("🔔 " + msg);
      if ("Notification" in window && Notification.permission === "granted") {
        try { new Notification("Nhắc Giờ Lễ - " + r.churchName, { body: msg }); } catch {}
      }
    }
  }
  const before = state.reminders.length;
  state.reminders = state.reminders.filter((r) => r.massMs + 5 * 60000 > now);
  if (changed || state.reminders.length !== before) saveReminders();
}

function openReminderModal(churchId, dayKey, hhmm) {
  const church = state.churches.find((c) => c.id === churchId);
  if (!church) return;
  state.activeModalData = { church, dayKey, hhmm };
  const occ = getNextOccurrenceMs(dayKey, hhmm);
  $("modalTitle").textContent = "Nhắc lễ " + hhmm + " (" + DAY_LABELS[dayKey] + ")";
  $("modalBody").innerHTML =
    '<p><strong>' + esc(church.name) + '</strong><br>' + esc(church.address || church.deanery) + '</p>' +
    '<p>Lần lễ kế tiếp: <strong>' + esc(formatCountdown(occ.diffSec)) + '</strong> (giờ VN GMT+7). Hệ thống sẽ nhắc bạn <strong>trước 30 phút</strong>.</p>' +
    '<div class="modal-actions">' +
      '<button type="button" class="btn-primary" id="modalNotifBtn">🔔 Bật nhắc trên trình duyệt (trước 30 phút)</button>' +
      '<button type="button" class="btn-secondary" id="modalIcsBtn">📅 Lưu lịch (nhắc ngay cả khi đóng trình duyệt)</button>' +
    '</div>';
  $("reminderModal").classList.remove("gl-hidden");

  $("modalNotifBtn").onclick = async () => {
    await scheduleBrowserReminder(church, dayKey, hhmm);
    closeModal();
  };
  $("modalIcsBtn").onclick = () => {
    downloadIcs(church, dayKey, hhmm);
    closeModal();
  };
}

function closeModal() {
  $("reminderModal").classList.add("gl-hidden");
  state.activeModalData = null;
}

// Live clock & countdown ticker
function startTicker() {
  const tick = () => {
    const vn = getVnNow();
    $("vnClock").textContent = pad2(vn.hours) + ":" + pad2(vn.minutes) + ":" + pad2(vn.seconds) + " GMT+7";
    // Update countdown badges smoothly without rebuilding DOM every second
    const badges = document.querySelectorAll("#gl-app [data-up-sec]");
    let needRefresh = false;
    badges.forEach((b) => {
      const next = Number(b.getAttribute("data-up-sec")) - 1;
      if (next <= 0) needRefresh = true;
      b.setAttribute("data-up-sec", String(next));
      b.textContent = formatCountdown(next);
    });
    if (needRefresh && state.churches.length > 0) renderUpcoming();
  };
  tick();
  setInterval(tick, 1000);
  setInterval(checkDueReminders, 15000);
}

// Wire events
function wireEvents() {
  const searchInput = $("searchInput");
  const runSearch = () => {
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = null;
    pendingSearch = false;
    state.search = searchInput.value;
    applyFilters();
  };
  const queueSearch = () => {
    pendingSearch = true;
    clearTimeout(searchDebounceTimer);
    if (!searchInput.value.trim()) runSearch();
    else searchDebounceTimer = setTimeout(runSearch, 150);
  };
  searchInput.addEventListener("input", queueSearch);
  searchInput.addEventListener("compositionend", queueSearch);
  searchInput.addEventListener("search", () => {
    if (searchInput.value !== state.search) runSearch();
  });
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      runSearch();
      // Ket qua da nam ngay duoi o tim; tren dien thoai chi dong ban phim.
      if (window.matchMedia && window.matchMedia("(max-width: 719px)").matches) searchInput.blur();
    }
  });

  $("provinceSelect").addEventListener("change", (e) => {
    state.province = e.target.value;
    refreshDependentSelects();
    applyFilters();
  });

  $("wardSelect").addEventListener("change", (e) => {
    state.ward = e.target.value;
    applyFilters();
  });

  $("dioceseSelect").addEventListener("change", (e) => {
    state.dioceseId = e.target.value;
    refreshDependentSelects();
    applyFilters();
  });

  $("deanerySelect").addEventListener("change", (e) => {
    state.deanery = e.target.value;
    applyFilters();
  });

  $("clearFiltersBtn").addEventListener("click", () => {
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = null;
    pendingSearch = false;
    state.search = "";
    state.province = "";
    state.ward = "";
    state.dioceseId = "";
    state.deanery = "";
    state.status = "with_times";
    state.dayFilter = "today";
    state.onlyPinned = false;
    state.nearMeActive = false;
    const gpsBtn = document.getElementById("glNearMeBtn");
    if (gpsBtn) gpsBtn.textContent = "📍 Gần tôi";
    updatePinFilterUi();
    $("searchInput").value = "";
    $("provinceSelect").value = "";
    $("dioceseSelect").value = "";
    refreshDependentSelects();
    document.querySelectorAll("#gl-app .pill").forEach((p) => p.classList.toggle("gl-active", p.dataset.status === "with_times"));
    document.querySelectorAll("#gl-app .day-pill").forEach((p) => p.classList.toggle("gl-active", p.dataset.day === "today"));
    applyFilters();
  });

  document.querySelectorAll("#gl-app .pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.status = btn.dataset.status;
      document.querySelectorAll("#gl-app .pill").forEach((p) => p.classList.toggle("gl-active", p === btn));
      applyFilters();
    });
  });

  document.querySelectorAll("#gl-app .day-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.dayFilter = btn.dataset.day;
      document.querySelectorAll("#gl-app .day-pill").forEach((p) => p.classList.toggle("gl-active", p === btn));
      renderChurchList();
    });
  });

  $("loadMoreBtn").addEventListener("click", () => {
    state.visibleCount += PAGE_SIZE;
    renderChurchList();
  });

  $("modalCloseBtn").addEventListener("click", closeModal);
  $("reminderModal").addEventListener("click", (e) => {
    if (e.target === $("reminderModal")) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  // Delegated clicks for pin, remind, .ics, focus church, cancel reminder
  document.addEventListener("click", (e) => {
    const pinBtn = e.target.closest("[data-pin-church]");
    if (pinBtn) {
      togglePin(pinBtn.dataset.pinChurch);
      return;
    }
    const remBtn = e.target.closest("[data-remind-church]");
    if (remBtn) {
      openReminderModal(remBtn.dataset.remindChurch, remBtn.dataset.remindDay, remBtn.dataset.remindTime);
      return;
    }
    const icsBtn = e.target.closest("[data-ics-church]");
    if (icsBtn) {
      const c = state.churches.find((x) => x.id === icsBtn.dataset.icsChurch);
      if (c) downloadIcs(c, icsBtn.dataset.icsDay, icsBtn.dataset.icsTime);
      return;
    }
    const focusBtn = e.target.closest("[data-focus-church]");
    if (focusBtn) {
      const cid = focusBtn.dataset.focusChurch;
      const idx = state.filtered.findIndex((x) => x.id === cid);
      if (idx >= state.visibleCount) {
        state.visibleCount = idx + 6;
        renderChurchList();
      }
      const el = document.getElementById("card-" + cid);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const cancelBtn = e.target.closest("[data-cancel-rem]");
    if (cancelBtn) {
      state.reminders = state.reminders.filter((r) => r.id !== cancelBtn.dataset.cancelRem);
      saveReminders();
      showToast("Đã hủy nhắc giờ lễ.");
      return;
    }
  });
}

loadReminders();
loadPins();
setupProminentSearch();
setupExtraTools();
wireEvents();
startTicker();
loadData().catch((err) => {
  console.error("Load data error:", err);
  $("upcomingContent").innerHTML = '<div class="loading-text">Không tải được dữ liệu giờ lễ. Xin tải lại trang.</div>';
  $("resultsMeta").textContent = "Lỗi tải dữ liệu.";
});
