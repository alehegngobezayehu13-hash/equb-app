// ----- Page elements -----
const groupForm = document.querySelector("#group-form");
const groupNameInput = document.querySelector("#group-name");
const groupAmountInput = document.querySelector("#group-amount");
const groupFrequencyInput = document.querySelector("#group-frequency");
const groupError = document.querySelector("#group-error");
const groupSummary = document.querySelector("#group-summary");

const roundInfo = document.querySelector("#round-info");
const progressBar = document.querySelector("#progress-bar");
const potInfo = document.querySelector("#pot-info");

const memberForm = document.querySelector("#member-form");
const nameInput = document.querySelector("#member-name");
const phoneInput = document.querySelector("#member-phone");
const formError = document.querySelector("#form-error");
const memberList = document.querySelector("#member-list");

const drawBtn = document.querySelector("#draw-btn");
const newCycleBtn = document.querySelector("#new-cycle-btn");
const winnerText = document.querySelector("#winner");

const historyBody = document.querySelector("#history-body");
const resetBtn = document.querySelector("#reset-btn");

const langBtn = document.querySelector("#lang-btn");
const nextDrawInfo = document.querySelector("#next-draw");

const groupSelect = document.querySelector("#group-select");
const newGroupBtn = document.querySelector("#new-group-btn");
const deleteGroupBtn = document.querySelector("#delete-group-btn");
const statGroups = document.querySelector("#stat-groups");
const statMembers = document.querySelector("#stat-members");
const statPaidOut = document.querySelector("#stat-paid-out");

const exportBtn = document.querySelector("#export-btn");
const importBtn = document.querySelector("#import-btn");
const importFile = document.querySelector("#import-file");
const backupMsg = document.querySelector("#backup-msg");

// ----- Data -----




const defaultState = {
  group: { name: "My Equb", amount: 500, frequency: "monthly" },
  members: [
    { id: 1, name: "Abebe", phone: "", hasPaid: false, hasWon: false },
    { id: 2, name: "Tigist", phone: "", hasPaid: false, hasWon: false },
    { id: 3, name: "Dawit", phone: "", hasPaid: false, hasWon: false },
    { id: 4, name: "Selam", phone: "", hasPaid: false, hasWon: false },
    { id: 5, name: "Kebede", phone: "", hasPaid: false, hasWon: false },
  ],
  // Each round record is a plain copy (winner's name, not a reference),
  // so deleting a member never changes the history.
  rounds: [],
  cycle: 1,
};


// ----- Saving and loading -----

// ----- Store: all Equbs live here; "state" is the active one -----
const OLD_KEY = "equbState"; // single-Equb data saved by earlier features
const STORE_KEY = "equbStore";

function makeStore(firstGroup) {
  firstGroup.id = Date.now();
  return { groups: [firstGroup], activeId: firstGroup.id };
}

function newGroupData(name) {
  const data = structuredClone(defaultState);
  data.id = Date.now();
  data.group.name = name;
  data.members = [];
  return data;
}

function loadStore() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    if (saved && Array.isArray(saved.groups) && saved.groups.length > 0) {
      return saved;
    }

    // First run of this version: move the old single-Equb data into the store
    const old = JSON.parse(localStorage.getItem(OLD_KEY));
    return makeStore(old || structuredClone(defaultState));
  } catch (error) {
    return makeStore(structuredClone(defaultState));
  }
}

function getActiveGroup() {
  const found = store.groups.find(function (g) {
    return g.id === store.activeId;
  });
  return found || store.groups[0];
}

function saveState() {
  localStorage.setItem(STORE_KEY, JSON.stringify(store));
}

let store = loadStore();
// state points at an object inside store, so changing state changes store
let state = getActiveGroup();

// ----- Helpers -----


function currentRoundNumber() {
  const roundsThisCycle = state.rounds.filter(function (r) {
    return r.cycle === state.cycle;
  });
  return roundsThisCycle.length + 1;
}

function isCycleComplete() {
  return (
    state.members.length > 0 &&
    state.members.every(function (m) {
      return m.hasWon;
    })
  );
}


// ----- Translations -----
const LANG_KEY = "equbLanguage";
let language = localStorage.getItem(LANG_KEY) === "am" ? "am" : "en";

const translations = {
  en: {
    appTitle: "Equb Manager",
    groupSettings: "Group Settings",
    equbName: "Equb name",
    amountPlaceholder: "Amount (ETB)",
    freq_weekly: "Weekly",
    freq_biweekly: "Every 2 weeks",
    freq_monthly: "Monthly",
    saveGroup: "Save Group",
    currentRound: "Current Round",
    addMember: "Add Member",
    memberName: "Member name",
    phone: "Phone number",
    members: "Members",
    draw: "Draw",
    pickWinner: "Pick Winner",
    startNewCycle: "Start New Cycle",
    history: "History",
    thCycle: "Cycle",
    thRound: "Round",
    thWinner: "Winner",
    thPot: "Pot",
    thDate: "Date",
    resetAll: "Reset This Equb",
    currency: "ETB",
    won: "Won",
    paid: "Paid ✓",
    unpaid: "Unpaid",
    delete: "Delete",
    noDraws: "No draws yet",
    cycleComplete: "Cycle {cycle} complete 🎉",
    roundOf: "Cycle {cycle} • Round {round} of {total}",
    potInfo: "{paid} of {total} paid • Pot: {pot}",
    nextDraw: "Next draw: {date}",
    errGroupName: "Please enter a group name.",
    errAmount: "Amount must be greater than 0.",
    errName: "Please enter a name.",
    errDuplicate: "A member with this name already exists.",
    noWinner: "No winner yet",
    addMembersFirst: "Add members first.",
    everyoneWon: "Everyone has won. Start a new cycle!",
    needPay: "{count} member(s) still need to pay before the draw.",
    winnerIs: "Winner: {name} — {pot}",
    newCycleStarted: "New cycle started. No winner yet.",
    lastWinner: "Last winner: {name}",
    confirmReset: "Delete all members, rounds, and settings of this Equb?",
    myEqubs: "My Equbs",
    newEqub: "New Equb",
    deleteEqub: "Delete Equb",
    statGroups: "Equbs",
    statPaidOut: "Paid out",
    backup: "Backup",
    exportData: "Export Data",
    importData: "Import Data",
    newEqubName: "New Equb",
    confirmDeleteGroup: 'Delete "{name}" and all its data?',
    confirmImport: "Importing replaces ALL current data. Continue?",
    exportDone: "Backup file downloaded.",
    importDone: "Data imported successfully.",
    importFailed: "This file is not a valid Equb backup.",
  },
  am: {
    appTitle: "የዕቁብ አስተዳዳሪ",
    groupSettings: "የቡድን ቅንብሮች",
    equbName: "የዕቁብ ስም",
    amountPlaceholder: "መጠን (ብር)",
    freq_weekly: "ሳምንታዊ",
    freq_biweekly: "በየ2 ሳምንቱ",
    freq_monthly: "ወርሃዊ",
    saveGroup: "ቡድኑን አስቀምጥ",
    currentRound: "የአሁኑ ዙር",
    addMember: "አባል ጨምር",
    memberName: "የአባል ስም",
    phone: "ስልክ ቁጥር",
    members: "አባላት",
    draw: "እጣ",
    pickWinner: "አሸናፊ ምረጥ",
    startNewCycle: "አዲስ ዑደት ጀምር",
    history: "ታሪክ",
    thCycle: "ዑደት",
    thRound: "ዙር",
    thWinner: "አሸናፊ",
    thPot: "ጠቅላላ ገንዘብ",
    thDate: "ቀን",
    resetAll: "ይህን ዕቁብ ዳግም አስጀምር",
    currency: "ብር",
    won: "አሸንፏል",
    paid: "ከፍሏል ✓",
    unpaid: "አልከፈለም",
    delete: "ሰርዝ",
    noDraws: "እስካሁን እጣ አልወጣም",
    cycleComplete: "ዑደት {cycle} ተጠናቀቀ 🎉",
    roundOf: "ዑደት {cycle} • ዙር {round} ከ{total}",
    potInfo: "{paid} ከ{total} ከፍለዋል • ጠቅላላ ገንዘብ: {pot}",
    nextDraw: "የሚቀጥለው እጣ: {date}",
    errGroupName: "እባክዎ የቡድን ስም ያስገቡ።",
    errAmount: "መጠኑ ከ0 መብለጥ አለበት።",
    errName: "እባክዎ ስም ያስገቡ።",
    errDuplicate: "ይህ ስም ያለው አባል አስቀድሞ አለ።",
    noWinner: "እስካሁን አሸናፊ የለም",
    addMembersFirst: "መጀመሪያ አባላትን ያክሉ።",
    everyoneWon: "ሁሉም አሸንፈዋል። አዲስ ዑደት ይጀምሩ!",
    needPay: "እጣው ከመውጣቱ በፊት {count} አባል(ላት) መክፈል አለባቸው።",
    winnerIs: "አሸናፊ: {name} — {pot}",
    newCycleStarted: "አዲስ ዑደት ተጀምሯል። እስካሁን አሸናፊ የለም።",
    lastWinner: "የመጨረሻው አሸናፊ: {name}",
    confirmReset: "የዚህ ዕቁብ ሁሉም አባላት፣ ዙሮች እና ቅንብሮች ይሰረዙ?",
    myEqubs: "ዕቁቦቼ",
    newEqub: "አዲስ ዕቁብ",
    deleteEqub: "ዕቁቡን ሰርዝ",
    statGroups: "ዕቁቦች",
    statPaidOut: "የተከፈለ",
    backup: "ምትክ ቅጂ",
    exportData: "ውሂብ ላክ",
    importData: "ውሂብ አስገባ",
    newEqubName: "አዲስ ዕቁብ",
    confirmDeleteGroup: "«{name}» እና ሁሉም ውሂቡ ይሰረዝ?",
    confirmImport: "ማስገባት አሁን ያለውን ሁሉንም ውሂብ ይተካል። ይቀጥል?",
    exportDone: "የምትክ ቅጂ ፋይል ወርዷል።",
    importDone: "ውሂቡ በተሳካ ሁኔታ ገብቷል።",
    importFailed: "ይህ ፋይል ትክክለኛ የዕቁብ ምትክ ቅጂ አይደለም።",
  },
};

// t("key") returns the text in the current language.
// t("key", { name: "Abebe" }) also replaces {name} inside the text.
function t(key, vars) {
  vars = vars || {};
  let text = translations[language][key] || translations.en[key] || key;

  for (const name in vars) {
    text = text.replace(`{${name}}`, vars[name]);
  }
  return text;
}

// Fills every element that has a data-i18n or data-i18n-placeholder attribute.
// In JavaScript, data-i18n-placeholder is read as el.dataset.i18nPlaceholder.
function applyStaticTranslations() {
  document.documentElement.lang = language;
  document.title = t("appTitle");

  for (const el of document.querySelectorAll("[data-i18n]")) {
    el.textContent = t(el.dataset.i18n);
  }

  for (const el of document.querySelectorAll("[data-i18n-placeholder]")) {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  }

  langBtn.textContent = language === "en" ? "አማርኛ" : "English";
}

// ----- Messages (they keep their key so they can be re-translated) -----
let currentMessage = { key: "noWinner", vars: {} };

function showMessage(key, vars) {
  currentMessage = { key: key, vars: vars || {} };
  renderMessage();
}

function renderMessage() {
  // Object.assign makes a copy, so we don't change the saved message
  const vars = Object.assign({}, currentMessage.vars);

  if (vars.pot !== undefined) {
    vars.pot = formatMoney(vars.pot);
  }
  winnerText.textContent = t(currentMessage.key, vars);
}

function formatMoney(amount) {
  return `${amount.toLocaleString()} ${t("currency")}`;
}

// ----- Ethiopian calendar -----
const ethiopianMonths = {
  en: [
    "Meskerem", "Tikimt", "Hidar", "Tahsas", "Tir", "Yekatit", "Megabit",
    "Miazia", "Ginbot", "Sene", "Hamle", "Nehase", "Pagume",
  ],
  am: [
    "መስከረም", "ጥቅምት", "ኅዳር", "ታኅሣሥ", "ጥር", "የካቲት", "መጋቢት",
    "ሚያዝያ", "ግንቦት", "ሰኔ", "ሐምሌ", "ነሐሴ", "ጳጉሜ",
  ],
};

// Step 1: turn a Gregorian date into a Julian Day Number
// (one continuous day count that every calendar can convert from)
function gregorianToJdn(year, month, day) {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;

  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

// Step 2: turn that day count into an Ethiopian date.
// The Ethiopian calendar has 12 months of 30 days plus a 5 or 6 day month.
function jdnToEthiopian(jdn) {
  const ETHIOPIAN_EPOCH = 1723856;
  const daysSinceEpoch = jdn - ETHIOPIAN_EPOCH;
  const r = daysSinceEpoch % 1461; // days into the current 4-year block
  const n = (r % 365) + 365 * Math.floor(r / 1460);

  return {
    year:
      4 * Math.floor(daysSinceEpoch / 1461) +
      Math.floor(r / 365) -
      Math.floor(r / 1460),
    month: Math.floor(n / 30) + 1,
    day: (n % 30) + 1,
  };
}

// Dates are saved as "YYYY-MM-DD" text, built from the device's local date
function toISO(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(isoDate, days) {
  // [year, month, day] on the left unpacks the array into 3 variables
  const [year, month, day] = isoDate.split("-").map(Number);
  // JavaScript fixes overflow itself: day 40 of a month rolls into the next month
  return toISO(new Date(year, month - 1, day + days));
}

function formatDate(isoDate) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);

  // Rounds saved before this feature have old-style dates: show them as they are
  if (!match) {
    return isoDate;
  }

  const jdn = gregorianToJdn(Number(match[1]), Number(match[2]), Number(match[3]));
  const eth = jdnToEthiopian(jdn);
  const monthName = ethiopianMonths[language][eth.month - 1];

  return `${monthName} ${eth.day}, ${eth.year} (${isoDate})`;
}

// Ethiopian months are 30 days, so "monthly" means 30 days
const daysBetweenDraws = { weekly: 7, biweekly: 14, monthly: 30 };

function nextDrawISO() {
  const last = state.rounds[state.rounds.length - 1];
  const hasNewDate = last && /^\d{4}-\d{2}-\d{2}$/.test(last.date);
  const baseDate = hasNewDate ? last.date : toISO(new Date());

  return addDays(baseDate, daysBetweenDraws[state.group.frequency]);
}

// ----- Showing data on the page -----
function showGroup() {
  const group = state.group;
  groupSummary.textContent =
  `${group.name} • ${formatMoney(group.amount)} ${t("freq_" + group.frequency)}`;
}

function showRound() {
  const total = state.members.length;
  const paidCount = state.members.filter(function (m) {
    return m.hasPaid;
  }).length;

  if (isCycleComplete()) {
    roundInfo.textContent = t("cycleComplete", { cycle: state.cycle });
    nextDrawInfo.textContent = "";
  } else {
    roundInfo.textContent = t("roundOf", {
      cycle: state.cycle,
      round: currentRoundNumber(),
      total: total,
    });
    nextDrawInfo.textContent = t("nextDraw", { date: formatDate(nextDrawISO()) });
  }

  const percent = total === 0 ? 0 : (paidCount / total) * 100;
  progressBar.style.width = `${percent}%`;

  const pot = state.group.amount * total;
  potInfo.textContent = t("potInfo", {
    paid: paidCount,
    total: total,
    pot: formatMoney(pot),
  });
}

function showMembers() {
  memberList.textContent = "";

  for (const member of state.members) {
    const li = document.createElement("li");
    li.classList.toggle("paid", member.hasPaid);
    li.classList.toggle("won", member.hasWon);

    const info = document.createElement("span");
    info.textContent = member.phone
      ? `${member.name} (${member.phone})`
      : member.name;

    if (member.hasWon) {
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = t("won");
      info.appendChild(badge);
    }

    const paidBtn = document.createElement("button");
    paidBtn.className = "paid-btn";
    paidBtn.textContent = member.hasPaid ? t("paid") : t("unpaid");
    paidBtn.addEventListener("click", function () {
      member.hasPaid = !member.hasPaid;
      saveState();
      renderAll();
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = t("delete");
    deleteBtn.addEventListener("click", function () {
      state.members = state.members.filter(function (m) {
        return m.id !== member.id;
      });
      saveState();
      renderAll();
    });

    const buttons = document.createElement("div");
    buttons.className = "buttons";
    buttons.appendChild(paidBtn);
    buttons.appendChild(deleteBtn);

    li.appendChild(info);
    li.appendChild(buttons);
    memberList.appendChild(li);
  }
}

function showHistory() {
  historyBody.textContent = "";

  if (state.rounds.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 5;
    cell.textContent = t("noDraws");
    row.appendChild(cell);
    historyBody.appendChild(row);
    return;
  }

  // slice() makes a copy so reverse() doesn't change the saved order
  const newestFirst = state.rounds.slice().reverse();

  for (const round of newestFirst) {
    const row = document.createElement("tr");
    const values = [
      round.cycle,
      round.round,
      round.winnerName,
      formatMoney(round.pot),
      formatDate(round.date),
    ];

    for (const value of values) {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    }
    historyBody.appendChild(row);
  }
}

function renderAll() {
  showGroupSwitcher();
  showStats();
  showGroup();
  showRound();
  showMembers();
  showHistory();
  renderMessage();
  newCycleBtn.hidden = !isCycleComplete();
}

// ----- Group settings -----
groupForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = groupNameInput.value.trim();
  const amount = Number(groupAmountInput.value);

  if (name === "") {
    groupError.textContent = t("errGroupName");
    return;
  }

  if (!(amount > 0)) {
    groupError.textContent = t("errAmount");
    return;
  }

  state.group = {
    name: name,
    amount: amount,
    frequency: groupFrequencyInput.value,
  };

  groupError.textContent = "";
  saveState();
  renderAll();
});

function fillGroupForm() {
  groupNameInput.value = state.group.name;
  groupAmountInput.value = state.group.amount;
  groupFrequencyInput.value = state.group.frequency;
}

// ----- Adding a member -----
memberForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();

  if (name === "") {
    formError.textContent = t("errName");
    return;
  }

  const isDuplicate = state.members.some(function (m) {
    return m.name.toLowerCase() === name.toLowerCase();
  });

  if (isDuplicate) {
    formError.textContent = t("errDuplicate");
    return;
  }

  state.members.push({
    id: Date.now(),
    name: name,
    phone: phone,
    hasPaid: false,
    hasWon: false,
  });

  formError.textContent = "";
  memberForm.reset();
  saveState();
  renderAll();
});

// ----- Drawing a winner -----
drawBtn.addEventListener("click", function () {
  const members = state.members;

  if (members.length === 0) {
    showMessage("addMembersFirst");
    return;
  }

  if (isCycleComplete()) {
    showMessage("everyoneWon");
    return;
  }

  const unpaid = members.filter(function (m) {
    return !m.hasPaid;
  });

  if (unpaid.length > 0) {
    showMessage("needPay", { count: unpaid.length });
    return;
  }

  const eligible = members.filter(function (m) {
    return !m.hasWon;
  });

  const winner = eligible[Math.floor(Math.random() * eligible.length)];
  const roundNumber = currentRoundNumber();
  const pot = state.group.amount * members.length;

  state.rounds.push({
    cycle: state.cycle,
    round: roundNumber,
    winnerName: winner.name,
    pot: pot,
    date: toISO(new Date()),
  });

  winner.hasWon = true;

  // New round: everyone (including past winners) must pay again
  for (const member of members) {
    member.hasPaid = false;
  }

  showMessage("winnerIs", { name: winner.name, pot: pot });;
  saveState();
  renderAll();
});

// ----- New cycle -----
newCycleBtn.addEventListener("click", function () {
  state.cycle = state.cycle + 1;

  for (const member of state.members) {
    member.hasWon = false;
    member.hasPaid = false;
  }

  showMessage("newCycleStarted");;
  saveState();
  renderAll();
});

// ----- Reset everything -----
resetBtn.addEventListener("click", function () {
  if (!confirm(t("confirmReset"))) {
    return;
  }

  const fresh = structuredClone(defaultState);
  fresh.id = state.id;
  fresh.group.name = state.group.name;

  store.groups[store.groups.indexOf(state)] = fresh;
  state = fresh;

  saveState();
  showMessage("noWinner");
  fillGroupForm();
  renderAll();
});
// ----- Language toggle -----
langBtn.addEventListener("click", function () {
  language = language === "en" ? "am" : "en";
  localStorage.setItem(LANG_KEY, language);
  applyStaticTranslations();
  renderAll();
});

// ----- Multiple Equbs -----
function showGroupSwitcher() {
  groupSelect.textContent = "";

  for (const g of store.groups) {
    const option = document.createElement("option");
    option.value = g.id;
    option.textContent = g.group.name;
    groupSelect.appendChild(option);
  }

  groupSelect.value = state.id;
  deleteGroupBtn.disabled = store.groups.length <= 1;
}

function showStats() {
  let totalMembers = 0;
  let totalPaidOut = 0;

  for (const g of store.groups) {
    totalMembers += g.members.length;

    for (const round of g.rounds) {
      totalPaidOut += round.pot;
    }
  }

  statGroups.textContent = store.groups.length;
  statMembers.textContent = totalMembers;
  statPaidOut.textContent = formatMoney(totalPaidOut);
}

function showLastMessage() {
  if (state.rounds.length > 0) {
    const last = state.rounds[state.rounds.length - 1];
    showMessage("lastWinner", { name: last.winnerName });
  } else {
    showMessage("noWinner");
  }
}

function switchGroup(id) {
  store.activeId = id;
  state = getActiveGroup();
  saveState();

  groupError.textContent = "";
  formError.textContent = "";
  fillGroupForm();
  showLastMessage();
  renderAll();
}

groupSelect.addEventListener("change", function () {
  switchGroup(Number(groupSelect.value));
});

newGroupBtn.addEventListener("click", function () {
  const data = newGroupData(`${t("newEqubName")} ${store.groups.length + 1}`);
  store.groups.push(data);
  switchGroup(data.id);
});

deleteGroupBtn.addEventListener("click", function () {
  if (store.groups.length <= 1) {
    return;
  }

  if (!confirm(t("confirmDeleteGroup", { name: state.group.name }))) {
    return;
  }

  store.groups = store.groups.filter(function (g) {
    return g.id !== state.id;
  });
  switchGroup(store.groups[0].id);
});

// ----- Backup: export and import -----
function showBackupMessage(key, ok) {
  backupMsg.textContent = t(key);
  backupMsg.className = ok ? "success" : "error";
}

// Never trust a file from outside: check its shape before using it
function isValidStore(data) {
  return (
    data &&
    Array.isArray(data.groups) &&
    data.groups.length > 0 &&
    data.groups.every(function (g) {
      return (
        g.id &&
        g.group &&
        typeof g.group.amount === "number" &&
        g.group.frequency in daysBetweenDraws &&
        typeof g.cycle === "number" &&
        Array.isArray(g.members) &&
        g.members.every(function (m) {
          return typeof m.name === "string";
        }) &&
        Array.isArray(g.rounds) &&
        g.rounds.every(function (r) {
          return typeof r.pot === "number";
        })
      );
    })
  );
}

exportBtn.addEventListener("click", function () {
  // null, 2 makes the file nicely indented and readable
  const text = JSON.stringify(store, null, 2);

  // A Blob is a file-like object held in memory
  const blob = new Blob([text], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  // Clicking a link with a "download" attribute saves the file
  const link = document.createElement("a");
  link.href = url;
  link.download = `equb-backup-${toISO(new Date())}.json`;
  link.click();

  URL.revokeObjectURL(url);
  showBackupMessage("exportDone", true);
});

// The file picker is hidden; our own button opens it
importBtn.addEventListener("click", function () {
  importFile.click();
});

// async/await lets us wait for file.text() (it takes a moment) in plain order
importFile.addEventListener("change", async function () {
  const file = importFile.files[0];

  if (!file) {
    return;
  }

  try {
    const data = JSON.parse(await file.text());

    if (!isValidStore(data)) {
      throw new Error("Not a valid Equb backup");
    }

    if (!confirm(t("confirmImport"))) {
      importFile.value = "";
      return;
    }

    store = data;
    state = getActiveGroup();
    store.activeId = state.id;
    saveState();

    fillGroupForm();
    showLastMessage();
    renderAll();
    showBackupMessage("importDone", true);
  } catch (error) {
    showBackupMessage("importFailed", false);
  }

  // Clear the picker so the same file can be chosen again
  importFile.value = "";
});

// ----- Start -----
// ----- Start -----
// ----- Start -----
applyStaticTranslations();
fillGroupForm();
renderAll();
showLastMessage();

if (state.rounds.length > 0) {
  const last = state.rounds[state.rounds.length - 1];
  showMessage("lastWinner", { name: last.winnerName });
}