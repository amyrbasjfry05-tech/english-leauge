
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


const timerPanel = document.getElementById("timerPanel");
const timerDisplay = document.getElementById("timerDisplay");
const timerStatus = document.getElementById("timerStatus");

const gameMode = document.getElementById("gameMode");
const customTimeBox = document.getElementById("customTimeBox");
const customTime = document.getElementById("customTime");

const timerStart = document.getElementById("timerStart");
const timerPause = document.getElementById("timerPause");
const timerReset = document.getElementById("timerReset");
const timerSound = document.getElementById("timerSound");

let initialTime = 60;
let remainingTime = 60;
let endTime = 0;
let timerInterval = null;
let lastTickSecond = -1;
let audioContext = null;

// نمایش پنل مدیریت
document.getElementById("startBtn").addEventListener("click", () => {
  timerPanel.classList.add("show");
  timerPanel.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
});

// دریافت زمان انتخاب‌شده
function getSelectedTime() {
  if (gameMode.value === "custom") {
    const value = Number(customTime.value);

    if (!Number.isInteger(value) || value < 1 || value > 3600) {
      alert("زمان باید بین ۱ تا ۳۶۰۰ ثانیه باشد.");
      return null;
    }

    return value;
  }

  return Number(gameMode.value);
}

// نمایش زمان
function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return (
    String(minutes).padStart(2, "0") +
    ":" +
    String(secs).padStart(2, "0")
  );
}

function updateTimerDisplay() {
  timerDisplay.textContent = formatTime(remainingTime);

  timerDisplay.classList.toggle(
    "warning",
    remainingTime <= 15 && remainingTime > 0
  );

  timerDisplay.classList.toggle(
    "finished",
    remainingTime === 0
  );
}

// ساخت صدای تیک‌تاک بدون نیاز به فایل صوتی
async function prepareAudio() {
  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    return false;
  }

  if (!audioContext) {
    audioContext = new AudioContextClass();
  }

  if (audioContext.state === "suspended") {
    await audioContext.resume();
  }

  return true;
}

// تولید یک صدای کوتاه
function playTone(frequency, duration, volume = 0.12) {
  if (!timerSound.checked || !audioContext) return;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = frequency;

  gain.gain.setValueAtTime(volume, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    audioContext.currentTime + duration
  );

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
}

// صدای تیک‌تاک
function playTick() {
  playTone(1100, 0.07, 0.09);
}

// هشدار پایان مسابقه
function playFinishSound() {
  playTone(660, 0.2, 0.15);

  setTimeout(() => {
    playTone(880, 0.3, 0.15);
  }, 220);

  setTimeout(() => {
    playTone(1100, 0.5, 0.15);
  }, 550);
}

// توقف تایمر
function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

// بررسی زمان
function timerTick() {
  const now = Date.now();

  remainingTime = Math.max(
    0,
    Math.ceil((endTime - now) / 1000)
  );

  updateTimerDisplay();

  if (remainingTime <= 15 && remainingTime > 0) {
    if (remainingTime !== lastTickSecond) {
      playTick();
      lastTickSecond = remainingTime;
    }

    timerStatus.textContent = "⚠️ ۱۵ ثانیه پایانی!";
  }

  if (remainingTime === 0) {
    stopTimer();

    timerStatus.textContent = "🏁 زمان مسابقه به پایان رسید!";
    playFinishSound();
  }
}

// شروع مسابقه
timerStart.addEventListener("click", async () => {
  if (timerInterval !== null || remainingTime === 0) return;

  try {
    await prepareAudio();
  } catch (error) {
    console.warn("Audio unavailable:", error);
  }

  timerStatus.textContent = "مسابقه در حال اجراست...";

  lastTickSecond = -1;
  endTime = Date.now() + remainingTime * 1000;

  timerTick();
  timerInterval = setInterval(timerTick, 100);
});

// توقف مسابقه
timerPause.addEventListener("click", () => {
  if (timerInterval === null) return;

  stopTimer();

  remainingTime = Math.max(
    0,
    Math.ceil((endTime - Date.now()) / 1000)
  );

  updateTimerDisplay();

  timerStatus.textContent = "مسابقه متوقف شد.";
});

// شروع مجدد
timerReset.addEventListener("click", () => {
  stopTimer();

  remainingTime = initialTime;
  lastTickSecond = -1;

  timerDisplay.classList.remove("warning", "finished");

  updateTimerDisplay();

  timerStatus.textContent = "آماده شروع مسابقه";
});

// تغییر نوع مسابقه
function changeGameMode() {
  stopTimer();

  customTimeBox.hidden = gameMode.value !== "custom";

  const selectedTime = getSelectedTime();

  if (selectedTime === null) {
    gameMode.value = "60";
    initialTime = 60;
  } else {
    initialTime = selectedTime;
  }

  remainingTime = initialTime;
  lastTickSecond = -1;

  updateTimerDisplay();

  timerStatus.textContent = "آماده شروع مسابقه";
}

gameMode.addEventListener("change", changeGameMode);

customTime.addEventListener("change", () => {
  if (gameMode.value === "custom") {
    changeGameMode();
  }
});

// آماده‌سازی اولیه
updateTimerDisplay();

/* =========================
   DRAWING CHALLENGE
========================= */

// کلمات قابل ویرایش توسط برگزارکننده
const drawingWords = {
  easy: [
    "Apple", "House", "Cat", "Book",
    "Sun", "Car", "Fish", "Tree",
    "School", "Ball", "Dog", "Moon"
  ],

  medium: [
    "Airplane", "Hospital", "Rainbow",
    "Computer", "Restaurant", "Mountain",
    "Elephant", "Telephone"
  ],

  hard: [
    "Photography", "Environment",
    "Transportation", "Competition",
    "Electricity", "Communication"
  ]
};

const drawTeamA = document.getElementById("drawTeamA");
const drawTeamB = document.getElementById("drawTeamB");

const drawPlayerA = document.getElementById("drawPlayerA");
const drawPlayerB = document.getElementById("drawPlayerB");

const drawLevelA = document.getElementById("drawLevelA");
const drawLevelB = document.getElementById("drawLevelB");

let secretA = "";
let secretB = "";
let drawingRemaining = 60;
let drawingEndTime = 0;
let drawingInterval = null;
let drawingStarted = false;
let drawingSubmitted = false;
let lastDrawingTick = -1;

let drawingAudio = null;

// امتیازهای هر تیم
const drawingScores = {};

teams.forEach(team => {
  drawingScores[team.name] = 0;
});

// پرکردن فهرست تیم‌ها
function fillDrawingTeams() {
  teams.forEach((team, index) => {
    const optionA = new Option(
      team.name,
      index
    );

    const optionB = new Option(
      team.name,
      index
    );

    drawTeamA.add(optionA);
    drawTeamB.add(optionB);
  });

  drawTeamB.selectedIndex = 1;

  updateDrawingPlayers();
}

function updateDrawingPlayers() {
  const indexA = Number(drawTeamA.value);
  const indexB = Number(drawTeamB.value);

  function fillPlayers(select, teamIndex) {
    select.innerHTML = "";

    teams[teamIndex].players.forEach(player => {
      select.add(new Option(player, player));
    });
  }

  fillPlayers(drawPlayerA, indexA);
  fillPlayers(drawPlayerB, indexB);

  document.getElementById("resultNameA").textContent =
    teams[indexA].name;

  document.getElementById("resultNameB").textContent =
    teams[indexB].name;
}

drawTeamA.addEventListener("change", () => {
  if (drawTeamA.value === drawTeamB.value) {
    drawTeamB.selectedIndex =
      (drawTeamA.selectedIndex + 1) % teams.length;
  }

  updateDrawingPlayers();
});

drawTeamB.addEventListener("change", () => {
  if (drawTeamB.value === drawTeamA.value) {
    drawTeamA.selectedIndex =
      (drawTeamB.selectedIndex + 1) % teams.length;
  }

  updateDrawingPlayers();
});

// انتخاب کلمه تصادفی
function randomDrawingWord(level, previousWord) {
  const words = drawingWords[level].filter(
    word => word !== previousWord
  );

  return words[Math.floor(Math.random() * words.length)];
}

// مخفی‌کردن کلمات
function hideDrawingWords() {
  secretA = "";
  secretB = "";

  document.getElementById("wordA").textContent =
    "کلمه مخفی است";

  document.getElementById("wordB").textContent =
    "کلمه مخفی است";

  document.getElementById("revealA").textContent =
    "👁 نمایش کلمه تیم اول";

  document.getElementById("revealB").textContent =
    "👁 نمایش کلمه تیم دوم";
}

// نمایش یا مخفی‌کردن کلمه اول
document.getElementById("revealA").addEventListener("click", () => {
  if (!secretA) {
    secretA = randomDrawingWord(
      drawLevelA.value,
      secretB
    );
  }

  const element = document.getElementById("wordA");
  const hidden = element.textContent === "کلمه مخفی است";

  element.textContent = hidden ? secretA : "کلمه مخفی است";

  document.getElementById("revealA").textContent =
    hidden ? "🙈 مخفی‌کردن کلمه" : "👁 نمایش کلمه تیم اول";
});

// نمایش یا مخفی‌کردن کلمه دوم
document.getElementById("revealB").addEventListener("click", () => {
  if (!secretB) {
    secretB = randomDrawingWord(
      drawLevelB.value,
      secretA
    );
  }

  const element = document.getElementById("wordB");
  const hidden = element.textContent === "کلمه مخفی است";

  element.textContent = hidden ? secretB : "کلمه مخفی است";

  document.getElementById("revealB").textContent =
    hidden ? "🙈 مخفی‌کردن کلمه" : "👁 نمایش کلمه تیم دوم";
});

// تغییر سطح دشواری
[drawLevelA, drawLevelB].forEach(select => {
  select.addEventListener("change", () => {
    hideDrawingWords();
  });
});

// تایمر
function updateDrawingClock() {
  const minutes = Math.floor(drawingRemaining / 60);
  const seconds = drawingRemaining % 60;

  const clock = document.getElementById("drawingClock");

  clock.textContent =
    String(minutes).padStart(2, "0") +
    ":" +
    String(seconds).padStart(2, "0");

  clock.classList.toggle(
    "warning",
    drawingRemaining <= 15 && drawingRemaining > 0
  );

  clock.classList.toggle(
    "finished",
    drawingRemaining === 0
  );
}

// صدای تایمر
async function prepareDrawingAudio() {
  const AudioClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioClass) return false;

  if (!drawingAudio) {
    drawingAudio = new AudioClass();
  }

  if (drawingAudio.state === "suspended") {
    await drawingAudio.resume();
  }

  return true;
}

function drawingTone(frequency, duration, volume = 0.1) {
  if (!drawingAudio) return;

  const oscillator = drawingAudio.createOscillator();
  const gain = drawingAudio.createGain();

  oscillator.frequency.value = frequency;
  oscillator.type = "sine";

  gain.gain.setValueAtTime(
    volume,
    drawingAudio.currentTime
  );

  gain.gain.exponentialRampToValueAtTime(
    0.001,
    drawingAudio.currentTime + duration
  );

  oscillator.connect(gain);
  gain.connect(drawingAudio.destination);

  oscillator.start();
  oscillator.stop(drawingAudio.currentTime + duration);
}

function drawingTickSound() {
  drawingTone(1100, 0.07);
}

function drawingFinishSound() {
  drawingTone(660, 0.2);

  setTimeout(() => drawingTone(880, 0.3), 220);
  setTimeout(() => drawingTone(1100, 0.5), 550);
}

// پایان مسابقه
function finishDrawing() {
  clearInterval(drawingInterval);
  drawingInterval = null;

  drawingRemaining = 0;
  drawingStarted = false;

  updateDrawingClock();

  document.getElementById("drawingStatus").textContent =
    "🏁 زمان نقاشی به پایان رسید!";

  if (document.getElementById("timerSound").checked) {
    drawingFinishSound();
  }
}

// به‌روزرسانی شمارش معکوس
function drawingTick() {
  drawingRemaining = Math.max(
    0,
    Math.ceil((drawingEndTime - Date.now()) / 1000)
  );

  updateDrawingClock();

  if (drawingRemaining <= 15 && drawingRemaining > 0) {
    if (drawingRemaining !== lastDrawingTick) {
      if (document.getElementById("timerSound").checked) {
        drawingTickSound();
      }

      lastDrawingTick = drawingRemaining;
    }

    document.getElementById("drawingStatus").textContent =
      "⚠️ ۱۵ ثانیه پایانی!";
  }

  if (drawingRemaining === 0) {
    finishDrawing();
  }
}

// شروع مسابقه
document.getElementById("drawingStart").addEventListener(
  "click",
  async () => {
    if (drawingInterval !== null || drawingRemaining === 0) {
      return;
    }

    if (drawingSubmitted) return;

    try {
      await prepareDrawingAudio();
    } catch (error) {
      console.warn(error);
    }

    if (!drawingStarted) {
      drawingStarted = true;
      document.getElementById("drawingStatus").textContent =
        "مسابقه در حال اجراست...";
    }

    lastDrawingTick = -1;

    drawingEndTime =
      Date.now() + drawingRemaining * 1000;

    drawingTick();

    drawingInterval = setInterval(drawingTick, 100);
  }
);

// توقف
document.getElementById("drawingPause").addEventListener(
  "click",
  () => {
    if (drawingInterval === null) return;

    clearInterval(drawingInterval);
    drawingInterval = null;

    drawingRemaining = Math.max(
      0,
      Math.ceil((drawingEndTime - Date.now()) / 1000)
    );

    updateDrawingClock();

    document.getElementById("drawingStatus").textContent =
      "مسابقه متوقف شد.";
  }
);

// شروع مجدد
document.getElementById("drawingReset").addEventListener(
  "click",
  () => {
    clearInterval(drawingInterval);

    drawingInterval = null;
    drawingRemaining = 60;
    drawingStarted = false;
    drawingSubmitted = false;
    lastDrawingTick = -1;

    updateDrawingClock();

    document.getElementById("drawingStatus").textContent =
      "آماده شروع";

    document.getElementById("correctA").checked = false;
    document.getElementById("correctB").checked = false;
    document.getElementById("earlyA").checked = false;
    document.getElementById("earlyB").checked = false;

    hideDrawingWords();

    document.getElementById("submitDrawing").disabled = false;
  }
);

// ثبت امتیاز
function updateTeamScores() {
  const cards = document.querySelectorAll(".team-card");

  teams.forEach((team, index) => {
    const scoreElement = cards[index].querySelector(
      ".team-score strong"
    );

    scoreElement.textContent =
      drawingScores[team.name].toLocaleString("fa-IR");
  });
}

document.getElementById("submitDrawing").addEventListener(
  "click",
  () => {
    if (drawingSubmitted) return;

    if (drawingInterval !== null) {
      alert("ابتدا مسابقه را متوقف یا تمام کنید.");
      return;
    }

    const correctA =
      document.getElementById("correctA").checked;

    const correctB =
      document.getElementById("correctB").checked;

    const earlyA =
      document.getElementById("earlyA").checked;

    const earlyB =
      document.getElementById("earlyB").checked;

    if (earlyA && !correctA || earlyB && !correctB) {
      alert("جایزه حدس سریع فقط برای پاسخ صحیح است.");
      return;
    }

    const teamA = teams[Number(drawTeamA.value)].name;
    const teamB = teams[Number(drawTeamB.value)].name;

    function calculateScore(correct, early, level) {
      if (!correct) return 0;

      const points = {
        easy: 10,
        medium: 20,
        hard: 30
      };

      return points[level] + (early ? 5 : 0);
    }

    const scoreA = calculateScore(
      correctA,
      earlyA,
      drawLevelA.value
    );

    const scoreB = calculateScore(
      correctB,
      earlyB,
      drawLevelB.value
    );

    drawingScores[teamA] += scoreA;
    drawingScores[teamB] += scoreB;

    updateTeamScores();

    drawingSubmitted = true;

    document.getElementById("submitDrawing").disabled = true;

    alert(
      "نتیجه ثبت شد!\n\n" +
      teamA + ": " + scoreA + " امتیاز\n" +
      teamB + ": " + scoreB + " امتیاز"
    );
  }
);

// راه‌اندازی اولیه
fillDrawingTeams();
updateDrawingClock();
