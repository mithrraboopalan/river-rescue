const canvas = document.getElementById("river-canvas");
const ctx = canvas.getContext("2d");

let width = 0;
let height = 0;
let streamLines = [];
let ripples = [];
let fastCurrent = false;

function resizeCanvas() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
}

function createStreamLines(count = 45) {
  streamLines = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    length: 40 + Math.random() * 110,
    speed: 0.8 + Math.random() * 2.2,
    alpha: 0.08 + Math.random() * 0.22,
    waveOffset: Math.random() * Math.PI * 2,
  }));
}

function spawnRipple(x, y) {
  ripples.push({
    x,
    y,
    radius: 4,
    alpha: 0.45,
  });
}

function animate(time) {
  ctx.clearRect(0, 0, width, height);

  const speedMultiplier = fastCurrent ? 2.4 : 1;

  // Flowing river current lines
  for (const line of streamLines) {
    line.x += line.speed * speedMultiplier;
    const sway = Math.sin(time * 0.0015 + line.waveOffset) * 14;

    if (line.x - line.length > width) {
      line.x = -line.length;
      line.y = Math.random() * height;
    }

    ctx.beginPath();
    ctx.strokeStyle = `rgba(46, 196, 182, ${line.alpha})`;
    ctx.lineWidth = 1.5;
    ctx.moveTo(line.x, line.y + sway);
    ctx.quadraticCurveTo(
      line.x + line.length * 0.5,
      line.y + sway + Math.sin(time * 0.002 + line.waveOffset) * 6,
      line.x + line.length,
      line.y + sway
    );
    ctx.stroke();
  }

  // Interactive ripples
  for (let i = ripples.length - 1; i >= 0; i--) {
    const r = ripples[i];
    r.radius += 1.6;
    r.alpha -= 0.01;

    if (r.alpha <= 0) {
      ripples.splice(i, 1);
      continue;
    }

    ctx.beginPath();
    ctx.strokeStyle = `rgba(244, 211, 94, ${r.alpha})`;
    ctx.lineWidth = 1.2;
    ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  requestAnimationFrame(animate);
}

window.addEventListener("resize", () => {
  resizeCanvas();
  createStreamLines();
});

window.addEventListener("click", (event) => {
  spawnRipple(event.clientX, event.clientY);
});

// UI controls
const startBtn = document.getElementById("start-btn");
const toggleSoundBtn = document.getElementById("toggle-sound-btn");
const launchModal = document.getElementById("launch-modal");
const closeModalBtn = document.getElementById("close-modal-btn");
const launchProgress = document.getElementById("launch-progress");
const modalMessage = document.getElementById("modal-message");

let progressTimer = null;

startBtn.addEventListener("click", () => {
  launchModal.classList.remove("hidden");
  fastCurrent = true;
  launchProgress.style.width = "0%";
  modalMessage.textContent =
    "Untying the vessel at the Mountain Source... preparing your river journey.";

  let percent = 0;
  clearInterval(progressTimer);
  progressTimer = setInterval(() => {
    percent += 20;
    launchProgress.style.width = `${percent}%`;
    if (percent >= 100) {
      clearInterval(progressTimer);
      modalMessage.textContent =
        "Ready! Hook this button up to your main game loop to start navigating The River.";
    }
  }, 260);
});

closeModalBtn.addEventListener("click", () => {
  clearInterval(progressTimer);
  fastCurrent = false;
  launchModal.classList.add("hidden");
});

toggleSoundBtn.addEventListener("click", () => {
  const active = toggleSoundBtn.getAttribute("aria-pressed") === "true";
  const nextState = !active;
  toggleSoundBtn.setAttribute("aria-pressed", String(nextState));
  toggleSoundBtn.textContent = nextState ? "Ambient Flow: On" : "Ambient Flow: Off";
  fastCurrent = nextState;
});

// Water source identifier
const sourceDescriptions = {
  spring:
    "<strong>Mountain Spring:</strong> Clear underground water emerging from high rocky peaks to feed the river's starting current.",
  glacier:
    "<strong>Glacier Melt:</strong> Cold meltwater streaming down from snow-capped summits, creating swift seasonal rapids.",
  lake:
    "<strong>Highland Lake:</strong> A calm alpine basin collecting rainfall and runoff before spilling into the river channel.",
};

const sourceButtons = document.querySelectorAll(".source-btn");
const sourceResult = document.getElementById("source-result");

sourceButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    sourceButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const key = btn.dataset.source;
    sourceResult.innerHTML = sourceDescriptions[key];
  });
});

resizeCanvas();
createStreamLines();
requestAnimationFrame(animate);
