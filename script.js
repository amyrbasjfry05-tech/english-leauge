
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
