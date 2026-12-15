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

const memberSearch = document.querySelector("#member-search");
const memberFilter = document.querySelector("#member-filter");

const memberDialog = document.querySelector("#member-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogStats = document.querySelector("#dialog-stats");
const editForm = document.querySelector("#edit-form");
const editName = document.querySelector("#edit-name");
const editPhone = document.querySelector("#edit-phone");
const editError = document.querySelector("#edit-error");
const dialogPayments = document.querySelector("#dialog-payments");
const dialogClose = document.querySelector("#dialog-close");

const printBtn = document.querySelector("#print-btn");
const csvBtn = document.querySelector("#csv-btn");

const themeBtn = document.querySelector("#theme-btn");
const installBtn = document.querySelector("#install-btn");
const offlineBanner = document.querySelector("#offline-banner");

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
  rounds: [],
  payments: [],
  cycle: 1,
};


// ----- Saving and loading -----

const OLD_KEY = "equbState"; 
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
  const group = found || store.groups[0];

  group.payments = group.payments || [];
  return group;
}

function saveState() {
  localStorage.setItem(STORE_KEY, JSON.stringify(store));
}

let store = loadStore();
let state = getActiveGroup();

// ----- Helpers -----

function setPaid(member, paid) {
  member.hasPaid = paid;
  const round = currentRoundNumber();

  if (paid) {
    state.payments.push({
      memberId: member.id,
      memberName: member.name, 
      cycle: state.cycle,
      round: round,
      amount: state.group.amount,
      date: toISO(new Date()),
    });
  } else {
    state.payments = state.payments.filter(function (p) {
      return !(p.memberId === member.id && p.cycle === state.cycle && p.round === round);
    });
  }
}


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
    searchMembers: "Search members",
    filterAll: "All",
    filterPaid: "Paid",
    filterUnpaid: "Unpaid",
    filterWon: "Already won",
    filterWaiting: "Waiting for turn",
    noMembers: "No members found",
    save: "Save",
    close: "Close",
    paymentHistory: "Payment history",
    noPayments: "No payments recorded yet",
    profileStats: "Payments: {count} • Total paid: {total} • Wins: {wins}",
    paymentLine: "Cycle {cycle} • Round {round} — {amount} — {date}",
    reports: "Reports",
    printReport: "Print Report",
    exportCsv: "Export Payments (CSV)",
    thMember: "Member",
    thAmount: "Amount",
    installApp: "Install App",
    offlineBanner: "You are offline. Your data is saved on this device.",
    toggleTheme: "Switch theme",
    toggleLanguage: "Switch language",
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
    searchMembers: "አባላትን ፈልግ",
    filterAll: "ሁሉም",
    filterPaid: "የከፈሉ",
    filterUnpaid: "ያልከፈሉ",
    filterWon: "ያሸነፉ",
    filterWaiting: "ተራ የሚጠብቁ",
    noMembers: "ምንም አባል አልተገኘም",
    save: "አስቀምጥ",
    close: "ዝጋ",
    paymentHistory: "የክፍያ ታሪክ",
    noPayments: "እስካሁን ምንም ክፍያ አልተመዘገበም",
    profileStats: "ክፍያዎች: {count} • ጠቅላላ የተከፈለ: {total} • ድሎች: {wins}",
    paymentLine: "ዑደት {cycle} • ዙር {round} — {amount} — {date}",
    reports: "ሪፖርቶች",
    printReport: "ሪፖርት አትም",
    exportCsv: "ክፍያዎችን ላክ (CSV)",
    thMember: "አባል",
    thAmount: "መጠን",
    installApp: "መተግበሪያውን ጫን",
    offlineBanner: "ከመስመር ውጭ ነዎት። ውሂብዎ በዚህ መሣሪያ ላይ ተቀምጧል።",
    toggleTheme: "ገጽታ ቀይር",
    toggleLanguage: "ቋንቋ ቀይር",
  },
};

function t(key, vars) {
  vars = vars || {};
  let text = translations[language][key] || translations.en[key] || key;

  for (const name in vars) {
    text = text.replace(`{${name}}`, vars[name]);
  }
  return text;
}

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
  themeBtn.setAttribute("aria-label", t("toggleTheme"));
  langBtn.setAttribute("aria-label", t("toggleLanguage"));
}

let currentMessage = { key: "noWinner", vars: {} };

function showMessage(key, vars) {
  currentMessage = { key: key, vars: vars || {} };
  renderMessage();
}

function renderMessage() {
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

function jdnToEthiopian(jdn) {
  const ETHIOPIAN_EPOCH = 1723856;
  const daysSinceEpoch = jdn - ETHIOPIAN_EPOCH;
  const r = daysSinceEpoch % 1461;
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

function toISO(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(isoDate, days) {

  const [year, month, day] = isoDate.split("-").map(Number);
  return toISO(new Date(year, month - 1, day + days));
}

function formatDate(isoDate) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);

  if (!match) {
    return isoDate;
  }

  const jdn = gregorianToJdn(Number(match[1]), Number(match[2]), Number(match[3]));
  const eth = jdnToEthiopian(jdn);
  const monthName = ethiopianMonths[language][eth.month - 1];

  return `${monthName} ${eth.day}, ${eth.year} (${isoDate})`;
}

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

  const visible = visibleMembers();
  if (visible.length === 0) {
    const li = document.createElement("li");
    li.textContent = t("noMembers");
    memberList.appendChild(li);
    return;
}

  for (const member of visible) { {
    const li = document.createElement("li");
    li.classList.toggle("paid", member.hasPaid);
    li.classList.toggle("won", member.hasWon);

    const info = document.createElement("span");
    info.className = "member-name";
    info.addEventListener("click", function () {
      openProfile(member);
    });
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
    paidBtn.textContent = setPaid(member, !member.hasPaid);;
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
  renderProfile();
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
        (g.payments === undefined ||
        (Array.isArray(g.payments) &&
        g.payments.every(function (p) {
          return typeof p.amount === "number";
       }))) &&
        Array.isArray(g.rounds) &&
        g.rounds.every(function (r) {
          return typeof r.pot === "number";
        })
      );
    })
  );
}

exportBtn.addEventListener("click", function () {
  downloadFile(
    `equb-backup-${toISO(new Date())}.json`,
    JSON.stringify(store, null, 2),
    "application/json"
  );
  showBackupMessage("exportDone", true);
});

importBtn.addEventListener("click", function () {
  importFile.click();
});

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

  importFile.value = "";
});

// ----- Search and filter -----
function visibleMembers() {
  const query = memberSearch.value.trim().toLowerCase();
  const filter = memberFilter.value;

  return state.members.filter(function (m) {
    const matchesText =
      m.name.toLowerCase().includes(query) || m.phone.includes(query);

    const matchesFilter =
      filter === "all" ||
      (filter === "paid" && m.hasPaid) ||
      (filter === "unpaid" && !m.hasPaid) ||
      (filter === "won" && m.hasWon) ||
      (filter === "waiting" && !m.hasWon);

    return matchesText && matchesFilter;
  });
}

memberSearch.addEventListener("input", showMembers);
memberFilter.addEventListener("change", showMembers);

// ----- Member profile -----
let profileMemberId = null;

function openProfile(member) {
  profileMemberId = member.id;
  editError.textContent = "";
  renderProfile();
  memberDialog.showModal();
}

function renderProfile() {
  if (profileMemberId === null) {
    return;
  }

  const member = state.members.find(function (m) {
    return m.id === profileMemberId;
  });

  if (!member) {
    memberDialog.close();
    return;
  }

  const payments = state.payments.filter(function (p) {
    return p.memberId === member.id;
  });

  let total = 0;
  for (const p of payments) {
    total += p.amount;
  }

  const wins = state.rounds.filter(function (r) {
    return r.winnerName === member.name;
  }).length;

  dialogTitle.textContent = member.name;
  dialogStats.textContent = t("profileStats", {
    count: payments.length,
    total: formatMoney(total),
    wins: wins,
  });

  editName.value = member.name;
  editPhone.value = member.phone;

  dialogPayments.textContent = "";

  if (payments.length === 0) {
    const li = document.createElement("li");
    li.textContent = t("noPayments");
    dialogPayments.appendChild(li);
  }

  for (const p of payments.slice().reverse()) {
    const li = document.createElement("li");
    li.textContent = t("paymentLine", {
      cycle: p.cycle,
      round: p.round,
      amount: formatMoney(p.amount),
      date: formatDate(p.date),
    });
    dialogPayments.appendChild(li);
  }
}

editForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const member = state.members.find(function (m) {
    return m.id === profileMemberId;
  });

  if (!member) {
    return;
  }

  const name = editName.value.trim();
  const phone = editPhone.value.trim();

  if (name === "") {
    editError.textContent = t("errName");
    return;
  }

  const isDuplicate = state.members.some(function (m) {
    return m.id !== member.id && m.name.toLowerCase() === name.toLowerCase();
  });

  if (isDuplicate) {
    editError.textContent = t("errDuplicate");
    return;
  }

  const oldName = member.name;
  member.name = name;
  member.phone = phone;

  for (const round of state.rounds) {
    if (round.winnerName === oldName) {
      round.winnerName = name;
    }
  }

  for (const p of state.payments) {
    if (p.memberId === member.id) {
      p.memberName = name;
    }
  }

  editError.textContent = "";
  saveState();
  renderAll();
});

dialogClose.addEventListener("click", function () {
  memberDialog.close();
});

memberDialog.addEventListener("close", function () {
  profileMemberId = null;
});

// ----- Reports -----
function downloadFile(filename, text, type) {
  const blob = new Blob([text], { type: type });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
}

function csvCell(value) {
  let text = String(value);

  if (/^[=+\-@]/.test(text)) {
    text = "'" + text;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

csvBtn.addEventListener("click", function () {
  const rows = [
    [t("thCycle"), t("thRound"), t("thMember"), t("thAmount"), t("thDate")],
  ];

  for (const p of state.payments) {
    rows.push([p.cycle, p.round, p.memberName, p.amount, p.date]);
  }

  const csv = rows
    .map(function (row) {
      return row.map(csvCell).join(",");
    })
    .join("\r\n");

  downloadFile(`equb-payments-${toISO(new Date())}.csv`, "\uFEFF" + csv, "text/csv;charset=utf-8");
});

printBtn.addEventListener("click", function () {
  window.print();
});

// ----- Theme (light / dark) -----
const THEME_KEY = "equbTheme";

const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
let theme = localStorage.getItem(THEME_KEY) || (systemPrefersDark ? "dark" : "light");

function applyTheme() {
  document.documentElement.dataset.theme = theme;
  themeBtn.textContent = theme === "dark" ? "☀️" : "🌙";
}

themeBtn.addEventListener("click", function () {
  theme = theme === "dark" ? "light" : "dark";
  localStorage.setItem(THEME_KEY, theme);
  applyTheme();
});

// ----- Install button -----
let installPrompt = null;

window.addEventListener("beforeinstallprompt", function (event) {
  event.preventDefault(); 
  installPrompt = event;
  installBtn.hidden = false;
});

installBtn.addEventListener("click", async function () {
  if (!installPrompt) {
    return;
  }

  installPrompt.prompt();
  await installPrompt.userChoice; 
  installPrompt = null;
  installBtn.hidden = true;
});

window.addEventListener("appinstalled", function () {
  installBtn.hidden = true;
});

// ----- Offline banner -----
function updateOnlineStatus() {
  offlineBanner.hidden = navigator.onLine;
}

window.addEventListener("online", updateOnlineStatus);
window.addEventListener("offline", updateOnlineStatus);

// ----- Service worker -----
if ("serviceWorker" in navigator) {
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("sw.js");
  });
}
// ----- Start -----
applyTheme();
applyStaticTranslations();
fillGroupForm();
renderAll();
showLastMessage();
updateOnlineStatus();

if (state.rounds.length > 0) {
  const last = state.rounds[state.rounds.length - 1];
  showMessage("lastWinner", { name: last.winnerName });
}}