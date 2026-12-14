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

const STORAGE_KEY = "equbState";

const frequencyLabels = {
  weekly: "weekly",
  biweekly: "every 2 weeks",
  monthly: "monthly",
};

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
  cycle: 1,
};

let state = loadState();

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || structuredClone(defaultState);
  } catch (error) {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatMoney(amount) {
  return `${amount.toLocaleString()} ETB`;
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

function showMessage(text) {
  winnerText.textContent = text;
}

function showGroup() {
  const group = state.group;
  groupSummary.textContent =
    `${group.name} • ${formatMoney(group.amount)} ${frequencyLabels[group.frequency]}`;
}

function showRound() {
  const total = state.members.length;
  const paidCount = state.members.filter(function (m) {
    return m.hasPaid;
  }).length;

  if (isCycleComplete()) {
    roundInfo.textContent = `Cycle ${state.cycle} complete 🎉`;
  } else {
    roundInfo.textContent = `Cycle ${state.cycle} • Round ${currentRoundNumber()} of ${total}`;
  }

  const percent = total === 0 ? 0 : (paidCount / total) * 100;
  progressBar.style.width = `${percent}%`;

  const pot = state.group.amount * total;
  potInfo.textContent = `${paidCount} of ${total} paid • Pot: ${formatMoney(pot)}`;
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
      badge.textContent = "Won";
      info.appendChild(badge);
    }

    const paidBtn = document.createElement("button");
    paidBtn.className = "paid-btn";
    paidBtn.textContent = member.hasPaid ? "Paid ✓" : "Unpaid";
    paidBtn.addEventListener("click", function () {
      member.hasPaid = !member.hasPaid;
      saveState();
      renderAll();
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";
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
    cell.textContent = "No draws yet";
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
      round.date,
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
  newCycleBtn.hidden = !isCycleComplete();
}

groupForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = groupNameInput.value.trim();
  const amount = Number(groupAmountInput.value);

  if (name === "") {
    groupError.textContent = "Please enter a group name.";
    return;
  }

  if (!(amount > 0)) {
    groupError.textContent = "Amount must be greater than 0.";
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

memberForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();

  if (name === "") {
    formError.textContent = "Please enter a name.";
    return;
  }

  const isDuplicate = state.members.some(function (m) {
    return m.name.toLowerCase() === name.toLowerCase();
  });

  if (isDuplicate) {
    formError.textContent = "A member with this name already exists.";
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

drawBtn.addEventListener("click", function () {
  const members = state.members;

  if (members.length === 0) {
    showMessage("Add members first.");
    return;
  }

  if (isCycleComplete()) {
    showMessage("Everyone has won. Start a new cycle!");
    return;
  }

  const unpaid = members.filter(function (m) {
    return !m.hasPaid;
  });

  if (unpaid.length > 0) {
    showMessage(`${unpaid.length} member(s) still need to pay before the draw.`);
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
    date: new Date().toLocaleDateString(),
  });

  winner.hasWon = true;

  for (const member of members) {
    member.hasPaid = false;
  }

  showMessage(`Winner: ${winner.name} — ${formatMoney(pot)}`);
  saveState();
  renderAll();
});

newCycleBtn.addEventListener("click", function () {
  state.cycle = state.cycle + 1;

  for (const member of state.members) {
    member.hasWon = false;
    member.hasPaid = false;
  }

  showMessage("New cycle started. No winner yet.");
  saveState();
  renderAll();
});

resetBtn.addEventListener("click", function () {
  const sure = confirm("Delete all members, rounds, and settings?");
  if (!sure) {
    return;
  }

  localStorage.removeItem(STORAGE_KEY);
  state = structuredClone(defaultState);
  showMessage("No winner yet");
  fillGroupForm();
  renderAll();
});

fillGroupForm();
renderAll();

if (state.rounds.length > 0) {
  const last = state.rounds[state.rounds.length - 1];
  showMessage(`Last winner: ${last.winnerName}`);
}