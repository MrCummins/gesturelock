// ── Configuration ────────────────────────────────────────────────
const MODEL_URL    = "https://teachablemachine.withgoogle.com/models/cByl6E151C/";
const CONFIDENCE   = 0.8;       // minimum confidence to count as a detection
const UNLOCK_CLASS = "Class 1"; // ← change this to whichever class name should unlock the page
const FRAMES_NEEDED = 10;       // how many consecutive frames before unlocking
 
// ── State ─────────────────────────────────────────────────────────
let model, webcam;
let frameCount = 0;
let unlocked   = false;
 
// ── Helpers ───────────────────────────────────────────────────────
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
 
// ── Start camera & load model ─────────────────────────────────────
async function startCamera() {
  document.getElementById("start-btn").disabled = true;
  document.getElementById("status").textContent = "Loading model…";
 
  model  = await tmImage.load(MODEL_URL + "model.json", MODEL_URL + "metadata.json");
  webcam = new tmImage.Webcam(280, 280, true); // width, height, flip
  await webcam.setup();
  await webcam.play();
 
  document.getElementById("webcam-container").appendChild(webcam.canvas);
  document.getElementById("status").textContent = "Scanning for gesture…";
 
  loop();
}
 
// ── Prediction loop ───────────────────────────────────────────────
async function loop() {
  if (unlocked) return;
 
  webcam.update();
 
  const predictions = await model.predict(webcam.canvas);
  const best = predictions.reduce((a, b) => a.probability > b.probability ? a : b);
  const detected = best.probability >= CONFIDENCE ? best.className : null;
 
  updateUI(detected, best.probability);
 
  if (detected && detected.toLowerCase() === UNLOCK_CLASS.toLowerCase()) {
    frameCount++;
    updateProgress(frameCount / FRAMES_NEEDED);
 
    if (frameCount >= FRAMES_NEEDED) {
      triggerUnlock();
      return;
    }
  } else {
    frameCount = Math.max(0, frameCount - 1);
    updateProgress(frameCount / FRAMES_NEEDED);
  }
 
  window.requestAnimationFrame(loop);
}
 
// ── UI helpers ────────────────────────────────────────────────────
function updateUI(gesture, confidence) {
  const emoji = document.getElementById("gesture-emoji");
  const label = document.getElementById("gesture-label");
 
  if (gesture) {
    emoji.textContent = gesture;
    label.textContent = `${gesture} — ${Math.round(confidence * 100)}%`;
  } else {
    emoji.textContent = "—";
    label.textContent = "No gesture detected";
  }
}
 
function updateProgress(ratio) {
  const bar = document.getElementById("progress-bar");
  bar.style.width = Math.min(ratio * 100, 100) + "%";
}
 
function triggerUnlock() {
  unlocked = true;
  webcam.stop();
 
  document.getElementById("lock-icon").textContent  = "🔓";
  document.getElementById("lock-icon").classList.add("unlocked");
  document.getElementById("status").textContent     = "Gesture recognised — access granted!";
  document.getElementById("gesture-label").textContent = "✓ Unlocked!";
  document.getElementById("progress-bar").style.width  = "100%";
  document.getElementById("progress-bar").classList.add("full");
  document.getElementById("unlock-btn").classList.add("visible");
}
 
function goToPage2() {
  window.location.href = "page2.html";
}
