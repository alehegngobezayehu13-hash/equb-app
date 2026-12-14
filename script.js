const form = document.querySelector("#member-form");
const nameInput = document.querySelector("#member-name");
const phoneInput = document.querySelector("#member-phone");
const formError = document.querySelector("#form-error");
const memberList = document.querySelector("#member-list");
const winnersList = document.querySelector("#winners-list");
const drawBtn = document.querySelector("#draw-btn");
const winnerText = document.querySelector("#winner");

const defaultMembers = [
  { id: 1, name: "Abebe", phone: "", hasPaid: false },
  { id: 2, name: "Tigist", phone: "", hasPaid: false },
  { id: 3, name: "Dawit", phone: "", hasPaid: false },
  { id: 4, name: "Selam", phone: "", hasPaid: false },
  { id: 5, name: "Kebede", phone: "", hasPaid: false },
];

let members = loadData("members", defaultMembers);
let pastWinners = loadData("pastWinners", []);
function loadData(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch (error) {
    return fallback;
  }
}

function saveData() {
  localStorage.setItem("members", JSON.stringify(members));
  localStorage.setItem("pastWinners", JSON.stringify(pastWinners));
}

function showMembers() {
  memberList.textContent = "";

  for (const member of members) {
    const li = document.createElement("li");
    li.classList.toggle("paid", member.hasPaid);

    const info = document.createElement("span");
    info.textContent = member.phone
      ? `${member.name} (${member.phone})`
      : member.name;

    const paidBtn = document.createElement("button");
    paidBtn.className = "paid-btn";
    paidBtn.textContent = member.hasPaid ? "Paid ✓" : "Unpaid";
    paidBtn.addEventListener("click", function () {
      member.hasPaid = !member.hasPaid;
      saveData();
      showMembers();
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", function () {
      members = members.filter(function (m) {
        return m.id !== member.id;
      });
      saveData();
      showMembers();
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

function showPastWinners() {
  winnersList.textContent = "";

  for (const winner of pastWinners) {
    const li = document.createElement("li");
    li.textContent = winner.name;
    winnersList.appendChild(li);
  }
}

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();

  if (name === "") {
    formError.textContent = "Please enter a name.";
    return;
  }

  const everyone = members.concat(pastWinners);
  const isDuplicate = everyone.some(function (m) {
    return m.name.toLowerCase() === name.toLowerCase();
  });

  if (isDuplicate) {
    formError.textContent = "A member with this name already exists.";
    return;
  }

  members.push({ id: Date.now(), name: name, phone: phone, hasPaid: false });
  formError.textContent = "";
  form.reset();
  saveData();
  showMembers();
});

drawBtn.addEventListener("click", function () {
  if (members.length === 0) {
    winnerText.textContent = "Everyone has already won!";
    return;
  }

  const randomIndex = Math.floor(Math.random() * members.length);
  const winner = members[randomIndex];

  members.splice(randomIndex, 1);
  pastWinners.push(winner);

  winnerText.textContent = `Winner: ${winner.name}`;
  saveData();
  showMembers();
  showPastWinners();
});

showMembers();
showPastWinners();