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

// ----- Data -----
const STORAGE_KEY = "equbState";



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

let state = loadState();

// ----- Saving and loading -----
function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || structuredClone(defaultState);
  } catch (error) {
    // corrupted saved data: start fresh instead of crashing
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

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
    resetAll: "Reset All Data",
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
    confirmReset: "Delete all members, rounds, and settings?",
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
    resetAll: "ሁሉንም ውሂብ አጥፋ",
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
    confirmReset: "ሁሉንም አባላት፣ ዙሮች እና ቅንብሮች ይሰረዝ?",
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
  const sure = confirm(t("confirmReset"));
  if (!sure) {
    return;
  }

  localStorage.removeItem(STORAGE_KEY);
  state = structuredClone(defaultState);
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

// ----- Start -----
// ----- Start -----
applyStaticTranslations();
fillGroupForm();
renderAll();

if (state.rounds.length > 0) {
  const last = state.rounds[state.rounds.length - 1];
  showMessage("lastWinner", { name: last.winnerName });
}