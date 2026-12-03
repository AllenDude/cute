
const preloadScreen = document.getElementById("preloadScreen");
const preloadStatus = document.getElementById("preloadStatus");
const preloadProgress = document.getElementById("preloadProgress");
const preloadPercent = document.getElementById("preloadPercent");
const preloadRetry = document.getElementById("preloadRetry");
const landingImage = "assets/catflower.png";
const musicFile = "assets/music.mp3";
let musicObjectUrl = null;

function setPreloadProgress(percent, message) {
  preloadProgress.style.width = `${percent}%`;
  preloadPercent.textContent = `${percent}%`;
  preloadStatus.textContent = message;
}

function preloadImage() {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = async () => {
      try {
        if (image.decode) await image.decode();
        resolve();
      } catch (error) {
        // A successful load is sufficient on browsers with incomplete decode() support.
        resolve();
      }
    };
    image.onerror = () => reject(new Error("The flower image could not be loaded."));
    image.src = landingImage;
  });
}

async function preloadMusic() {
  const response = await fetch(musicFile, { cache: "force-cache" });
  if (!response.ok) throw new Error("The background music could not be downloaded.");
  const audioBlob = await response.blob();
  if (!audioBlob.size) throw new Error("The background music file appears to be empty.");
  if (musicObjectUrl) URL.revokeObjectURL(musicObjectUrl);
  musicObjectUrl = URL.createObjectURL(audioBlob);
  music.src = musicObjectUrl;
  music.load();
}

async function loadWebsiteAssets() {
  preloadRetry.hidden = true;
  setPreloadProgress(5, "Getting everything ready...");
  try {
    await preloadImage();
    setPreloadProgress(48, "The flowers are ready. Loading the music...");
    await preloadMusic();
    setPreloadProgress(100, "All ready. One little letter, coming up.");
    await new Promise(resolve => setTimeout(resolve, 450));
    preloadScreen.classList.add("finished");
    document.getElementById("choiceScreen").classList.add("active");
  } catch (error) {
    console.error("Asset preloading failed:", error);
    setPreloadProgress(0, "Something didn't load. Check your connection and try again.");
    preloadRetry.hidden = false;
  }
}

preloadRetry.addEventListener("click", loadWebsiteAssets);
loadWebsiteAssets();

const LETTER_TEXT = `This is probably so so out of the blue and very risky tbh... I think it's already pretty obvious, but I just wanted to say that I really admire you, and I think that this shouldn't be left unsaid to a person as kind, approachable, and beautiful as you are.

I'm extremely thankful I came across you, and even more thankful that you stay friendly with me despite knowing how I feel 💐🌷

I didn't make this message to rush things nor do you have to reciprocate what I feel, no pressure at all, I just wanted to make my intentions clear. If you would allow it, I'd really like our friendship to continue because I really really wanna get close to you and get to know you better.`;

const TYPING_SPEED = 100;
const TRACKING_URL = "https://sheetdb.io/api/v1/ym47oxu6yc0ob";

const choiceScreen = document.getElementById("choiceScreen");
const envelopeScreen = document.getElementById("envelopeScreen");
const letterScreen = document.getElementById("letterScreen");
const nicknameInput = document.getElementById("nicknameInput");
const inputError = document.getElementById("inputError");
const letterCard = document.getElementById("letterCard");
const letterText = document.getElementById("letterText");
const letterSignoff = document.getElementById("letterSignoff");
const typingCursor = document.getElementById("typingCursor");
const music = document.getElementById("backgroundMusic");
const petalLayer = document.getElementById("petalLayer");

let selectedNickname = "";
let typingTimer = null;
let animationTimers = [];

function seedPetals() {
  if (!petalLayer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (petalLayer.childElementCount) return;
  const count = window.innerWidth < 600 ? 13 : 19;
  for (let i = 0; i < count; i++) {
    const petal = document.createElement("span");
    petal.className = "falling-petal";
    petal.style.setProperty("--left", `${Math.random() * 100}%`);
    petal.style.setProperty("--size", `${7 + Math.random() * 10}px`);
    petal.style.setProperty("--duration", `${10 + Math.random() * 13}s`);
    petal.style.setProperty("--delay", `${-Math.random() * 22}s`);
    petal.style.setProperty("--rotation", `${Math.random() * 360}deg`);
    petal.style.setProperty("--opacity", `${.42 + Math.random() * .42}`);
    petalLayer.appendChild(petal);
  }
}

seedPetals();

function showScreen(target) {
  [choiceScreen, envelopeScreen, letterScreen].forEach(screen => screen.classList.remove("active"));
  target.classList.add("active");
  window.scrollTo({ top: 0, behavior: "auto" });
}

function chooseNickname(nickname, choiceType) {
  const cleanNickname = nickname.trim();
  if (!cleanNickname) {
    inputError.textContent = "Please enter a nickname first.";
    nicknameInput.focus();
    return;
  }

  selectedNickname = cleanNickname;
  document.getElementById("envelopeGreeting").textContent = `Hiii ${selectedNickname}`;
  document.getElementById("letterGreeting").textContent = `Hiii ${selectedNickname}`;
  inputError.textContent = "";
  showScreen(envelopeScreen);
  recordChoice(cleanNickname, choiceType);
}

document.getElementById("francesButton").addEventListener("click", () => chooseNickname("Frances", "preset"));
document.getElementById("confirmButton").addEventListener("click", () => chooseNickname(nicknameInput.value, "custom"));
nicknameInput.addEventListener("keydown", event => {
  if (event.key === "Enter") chooseNickname(nicknameInput.value, "custom");
});

document.getElementById("openEnvelopeButton").addEventListener("click", () => {
  showScreen(letterScreen);
  if (music) music.play().catch(() => {});
  startLetterAnimation();
});

document.getElementById("replayButton").addEventListener("click", startLetterAnimation);

function clearAnimationTimers() {
  animationTimers.forEach(clearTimeout);
  animationTimers = [];
}
function stopTyping() {
  if (typingTimer !== null) {
    clearInterval(typingTimer);
    typingTimer = null;
  }
}
function startLetterAnimation() {
  stopTyping();
  clearAnimationTimers();
  letterText.textContent = "";
  letterSignoff.classList.remove("visible");
  letterCard.classList.remove("revealed");
  typingCursor.style.display = "none";

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    letterCard.classList.add("revealed");
    beginTyping();
    return;
  }

  // Reset the closed-paper pose so replay works consistently.
  void letterCard.offsetWidth;
  requestAnimationFrame(() => letterCard.classList.add("revealed"));
  animationTimers.push(setTimeout(beginTyping, 1900));
}
function beginTyping() {
  const characters = Array.from(LETTER_TEXT);
  let index = 0;
  const typedContent = document.createTextNode("");
  letterText.textContent = "";
  letterText.appendChild(typedContent);
  letterText.appendChild(typingCursor);
  typingCursor.style.display = "inline-block";

  typingTimer = setInterval(() => {
    if (index >= characters.length) {
      stopTyping();
      typingCursor.style.display = "none";
      letterSignoff.classList.add("visible");
      return;
    }
    typedContent.appendData(characters[index++]);
  }, TYPING_SPEED);
}

function recordChoice(nickname, choiceType) {
  if (!TRACKING_URL) return;

  const payload = {
    data: [{
      nickname,
      choiceType,
      timestamp: new Date().toISOString()
    }]
  };

  fetch(TRACKING_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  })
    .then(response => {
      if (!response.ok) {
        throw new Error(`SheetDB returned HTTP ${response.status}`);
      }
      return response.json();
    })
    .then(result => {
      if (!result || Number(result.created) < 1) {
        throw new Error("SheetDB did not confirm that the visitor was recorded.");
      }
    })
    .catch(error => console.error("Visitor choice could not be recorded:", error));
}
