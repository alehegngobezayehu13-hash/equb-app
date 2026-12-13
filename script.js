const button = document.querySelector("#draw-btn");
const winnerText = document.querySelector("#winner");
const pastWinners = [];
const members = document.querySelector("#member-list")

button.addEventListener("click", function () {
    const randomIndex = Math.floor(Math.random() * members.length);
    if (members.length === 0) {
        winnerText.textContent = "Everyone has already won!";
        return;
}
    const winner = members[randomIndex];
    const message = `Winner: ${winner}`;
    winnerText.textContent = message;
    members.splice(randomIndex, 1);
    pastWinners.push(winner)
    console.log(pastWinners);
  
});