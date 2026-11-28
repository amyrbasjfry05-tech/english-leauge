
const teams = [
  { name: "سلیمانی", players: ["پورحقانی", "یزدانی پور"] },
  { name: "محلوجی", players: ["شمشیر", "غیور"] },
  { name: "موسویان", players: ["منعمیان", "امیرپویا سلطانی"] },
  { name: "آزادی", players: ["اکبری", "سلطانی"] },
  { name: "رمضان", players: ["مانیان", "سعیدی"] },
  { name: "رضایی", players: ["جهانبخش", "الماسی"] }
];

const teamsGrid = document.getElementById("teamsGrid");

function renderTeams() {
  teamsGrid.innerHTML = "";

  teams.forEach((team, index) => {
    const card = document.createElement("article");
    card.className = "team-card";

    card.innerHTML = `
      <div class="team-top">
        <span class="team-number">TEAM 0${index + 1}</span>
        <span>🏅</span>
      </div>

      <h3>${team.name}</h3>

      <div class="players">
        ${team.name}<br>
        ${team.players.join("<br>")}
      </div>

      <div class="team-score">
        <span>امتیاز کل</span>
        <strong>۰</strong>
      </div>
    `;

    teamsGrid.appendChild(card);
  });
}

renderTeams();

const soundToggle = document.getElementById("soundToggle");
const backgroundMusic = document.getElementById("backgroundMusic");

let musicEnabled = false;

soundToggle.addEventListener("click", async () => {
  musicEnabled = !musicEnabled;

  if (musicEnabled) {
    try {
      await backgroundMusic.play();
      soundToggle.textContent = "🔊 صدا روشن";
    } catch {
      musicEnabled = false;
      soundToggle.textContent = "🔇 پخش نشد";
    }
  } else {
    backgroundMusic.pause();
    soundToggle.textContent = "🔇 صدا خاموش";
  }
});

document.getElementById("startBtn").addEventListener("click", () => {
  alert("پنل مدیریت مسابقه در مرحله بعد ساخته می‌شود!");
});
