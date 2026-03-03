

let hindiVoice = null;

// Wait for voices to load
speechSynthesis.onvoiceschanged = function () {
  let voices = speechSynthesis.getVoices();

  hindiVoice = voices.find(v =>
    v.lang.includes("hi") || v.name.toLowerCase().includes("india")
  );

  console.log("Hindi Voice Loaded:", hindiVoice);
};

let voices = [];

speechSynthesis.onvoiceschanged = function () {
  voices = speechSynthesis.getVoices();
};

let userName = localStorage.getItem("user") || "Student";
let xp = 0;


let currentLesson = 0;
let selectedCourse = "";

// LOGIN
function login() {
  let username = document.getElementById("username").value;

  if (!username) {
    alert("Naam likho pehle!");
    return;
  }

  localStorage.setItem("user", username);
  localStorage.removeItem("course");
  localStorage.removeItem("progress");



  speakHindi("उड़ान mein आपका swagat hai " + username);
  setTimeout(function () {
    window.location.href = "dashboard.html";

  }, 2000);
}




// DASHBOARD WELCOME
if (document.getElementById("welcome")) {
  const user = localStorage.getItem("user");
  if (user) {
    document.getElementById("welcome").innerText =
      "Welcome " + user + " 🚀";
  }
}

// START COURSE
function startCourse(courseName) {
  localStorage.setItem("course", courseName);
  localStorage.setItem("progress", 0);
  window.location.href = "course.html";
}

function selectCourse(courseName) {
  localStorage.setItem("selectedCourse", courseName);
  localStorage.setItem("currentLesson", 0);
  window.location.href = "course.html";
}


// LOAD COURSE PAGE
if (document.getElementById("lessonContent")) {
  selectedCourse = localStorage.getItem("course");

  if (!selectedCourse || !courses[selectedCourse]) {
    document.getElementById("lessonContent").innerText =
      "Course load nahi ho raha. Dashboard se dubara try karo.";
  } else {
    currentLesson = parseInt(localStorage.getItem("progress")) || 0;
    loadLesson();
  }
}

function loadLesson() {
  const lesson = courses[selectedCourse][currentLesson];

  // Title
  document.getElementById("courseTitle").innerText = lesson.title;

  // Passage
  document.getElementById("lessonContent").innerText = lesson.content;

  // Question alag show karo
  document.getElementById("questionText").innerText =
    "🧠 " + lesson.quiz.question;

  // Options generate karo
  let quizHTML = "";

  lesson.quiz.options.forEach((opt, index) => {
    quizHTML += `<button onclick="checkAnswer(${index})">${opt}</button>`;
  });

  document.getElementById("quizArea").innerHTML = quizHTML;

  // Progress bar fix (current lesson +1 because 0 se start hota hai)
  let progressPercent =
    ((currentLesson + 1) / courses[selectedCourse].length) * 100;

  let bar = document.getElementById("progressBar");
  if (bar) {
    bar.style.width = progressPercent + "%";
  }

  // Next button disable
  document.getElementById("nextBtn").disabled = true;
}


function checkAnswer(selectedIndex) {

  const lesson = courses[selectedCourse][currentLesson];
  let userName = localStorage.getItem("user") || "Student";

  // saare buttons select karo
  const buttons = document.querySelectorAll("#quizArea button");

  // sab buttons disable karo (dobara click na ho)
  buttons.forEach(btn => btn.disabled = true);

  if (selectedIndex === lesson.quiz.answer) {

    // Correct button green karo
    buttons[selectedIndex].classList.add("correct");

    // Sound play
    let sound = document.getElementById("correctSound");
    if (sound) sound.play();

    // XP add
    xp += 10;
    updateXP();

    // Hindi voice
    speakHindi("बहुत बढ़िया " + userName + ", अब आगे बढ़ो");

    // Next button enable
    document.getElementById("nextBtn").disabled = false;

  } else {

    // Wrong button red karo
    buttons[selectedIndex].classList.add("wrong");

    // Sahi wala green karo
    buttons[lesson.quiz.answer].classList.add("correct");

    alert("गलत हो गया, कृपया दोबारा कोशिश करें!");
  }
}


function nextLesson() {

  currentLesson++;

  // 👉 Agar Level 2 ke baad aage ja raha hai
  if (currentLesson >= 2) {
    showPremiumPopup();
    return;
  }

  if (currentLesson < courses[selectedCourse].length) {
    loadLesson();
  } else {
    speakHindi("कोर्स पूरा हो गया शाबाश !");
    alert("Course Complete!");
  }
}



document.addEventListener("DOMContentLoaded", function() {

  const welcomeEl = document.getElementById("welcome");
  if (welcomeEl) {
    const user = localStorage.getItem("user");
    if (user) {
      welcomeEl.innerText = "Welcome " + user + " 🚀";
    }
  }

});
saveScore();

function logout() {
  localStorage.removeItem("user");
  window.location.href = "index.html";
}

function updateXP() {
  document.getElementById("xpPoints").innerText = xp;
}

function saveScore() {
  let leaderboard = JSON.parse(localStorage.getItem("leaderboard")) || [];

  leaderboard.push({ name: userName, score: xp });

  leaderboard.sort((a, b) => b.score - a.score);

  localStorage.setItem("leaderboard", JSON.stringify(leaderboard));
}
function speakHindi(text) {
  let msg = new SpeechSynthesisUtterance(text);

  msg.lang = "hi-IN";
  msg.rate = 0.85;
  msg.pitch = 1;

  if (hindiVoice) {
    msg.voice = hindiVoice;
  }

  speechSynthesis.cancel();
  speechSynthesis.speak(msg);
}

function showPremiumPopup() {
  document.getElementById("premiumPopup").style.display = "flex";

}

function sendToWhatsApp() {

  let phone = document.getElementById("userPhone").value;

  if(phone.trim() === ""){
    alert("Kripya apna mobile number dale");
    return;
  }

  let message = "Hello, mera number " + phone + " hai. Mujhe UDAAN course ke baare me jankari chahiye.";

  let whatsappURL = "https://wa.me/919839811291?text=" + encodeURIComponent(message);

  window.open(whatsappURL, "_blank");
}

const balloonMessages = [
  "🎈 Limited Seats – Take Admission Now",
  "🔥 New Batch Starting Soon",
  "🏆 Free Demo Available",
  "🚀 Join UDAAN Today"
];

let balloonIndex = 0;

function changeBalloonText() {
  const balloon = document.getElementById("floatingBalloon");
  if (!balloon) return;

  balloon.innerText = balloonMessages[balloonIndex];

  balloonIndex++;
  if (balloonIndex >= balloonMessages.length) {
    balloonIndex = 0;
  }
}

// Change every 4 seconds (animation duration same)
setInterval(changeBalloonText, 4000);
function closePremiumPopup(){
  document.getElementById("premiumPopup").style.display = "none";
}
