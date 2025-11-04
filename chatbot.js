
// Simplista Autobot 

const chatIcon = document.getElementById("chat-icon");
const chatPopup = document.getElementById("chat-popup");
const closeBtn = document.getElementById("close-btn");
const chatBody = document.getElementById("chat-body");
const questionContainer = document.getElementById("question-buttons");


// Typing effect 

function showTypingEffect(fullText, callback) {
  const botMsg = document.createElement("div");
  botMsg.className = "msg bot typing";
  chatBody.appendChild(botMsg);

  let index = 0;
  const speed = 15; // typing speed (ms per char)

  const interval = setInterval(function () {
    botMsg.innerHTML =
      fullText.substring(0, index) + "<span class='cursor'>|</span>";
    index++;
    if (index > fullText.length) {
      clearInterval(interval);
      botMsg.innerHTML = fullText;
      if (callback) callback();
    }
    chatBody.scrollTop = chatBody.scrollHeight;
  }, speed);
}


// Load Questions from local qaLibrary

function loadQuestions() {
  chatBody.innerHTML = "";
  questionContainer.innerHTML = "";

  const welcomeText =
    "🤖 Simplista Assistant:<br><br>Welcome! I’m here to help you create or manage listings. Please select an option below to get started.";
  showTypingEffect(welcomeText, function () {
    const allQuestions = [
      ...qaLibrary.map((q) => q.question),
      ...Object.keys(multiStepFlows),
    ];

    allQuestions.forEach(function (q) {
      const btn = document.createElement("button");
      btn.textContent = q;
      btn.className = "question-btn";
      btn.onclick = function () {
        sendQuestion(q);
      };
      questionContainer.appendChild(btn);
    });
  });
}


// Handle question selection → show mock reply or flow

function sendQuestion(question) {
  const symbol = "&gt; ";
  chatBody.innerHTML =
    '<div class="msg user">' + symbol + "You: " + question + "</div>";

  // check if flow question
  const flow = multiStepFlows[question];
  if (flow) {
    startMultiStepFlow(flow, 0);
    return;
  }

  // check text match
  const match = qaLibrary.find((q) => q.question === question);
  const reply =
    match?.answer ||
    "🤖 SimplistaBot: I’m in demo mode! Choose a question from the list.";

  showTypingEffect(symbol + "SimplistaBot: " + reply, showNavButtons);
}


// Multi-step flows 

function startMultiStepFlow(steps, stepIndex) {
  const current = steps[stepIndex];
  chatBody.innerHTML = "";
  showTypingEffect(current.text, function () {
    if (current.media) {
      const mediaDiv = document.createElement("div");
      mediaDiv.className = "media-container";
      mediaDiv.innerHTML =
        '<img src="' +
        current.media +
        '" class="step-gif" id="gif-' +
        stepIndex +
        '"/>' +
        '<div class="media-controls">' +
        '<button class="icon-btn" onclick="replayGif(\'gif-' +
        stepIndex +
        "', '" +
        current.media +
        "')\">↻</button>" +
        '<button class="icon-btn" onclick="openFullscreen(\'' +
        current.media +
        "', " +
        (current.duration || 5000) +
        ')">⛶</button>' +
        "</div>";
      chatBody.appendChild(mediaDiv);
    }
    chatBody.scrollTop = chatBody.scrollHeight;
  });

  // navigation buttons
  questionContainer.innerHTML = "";
  const nav = document.createElement("div");
  nav.className = "nav-area";

  const back = document.createElement("button");
  back.textContent = "⬅ Back";
  back.className = "nav-btn";
  back.disabled = stepIndex === 0;
  back.onclick = function () {
    if (stepIndex > 0) startMultiStepFlow(steps, stepIndex - 1);
    else loadQuestions();
  };

  const next = document.createElement("button");
  next.textContent =
    stepIndex === steps.length - 1 ? "✅ Finish" : "➡ Next";
  next.className = "nav-btn";
  next.onclick = function () {
    if (stepIndex < steps.length - 1) startMultiStepFlow(steps, stepIndex + 1);
    else {
      chatBody.innerHTML = "";
      showTypingEffect("🎉 You’ve completed all steps!", showNavButtons);
    }
  };

  const home = document.createElement("button");
  home.textContent = "🏠 Home";
  home.className = "nav-btn";
  home.onclick = function () {
    loadQuestions();
  };

  nav.append(back, next, home);
  questionContainer.appendChild(nav);
}


// GIF Replay & Fullscreen Controls

function replayGif(id, src) {
  const gif = document.getElementById(id);
  if (gif) {
    const newSrc = src + "?t=" + new Date().getTime();
    gif.src = "";
    setTimeout(function () {
      gif.src = newSrc;
    }, 50);
  }
}

function openFullscreen(mediaUrl, duration) {
  const overlay = document.createElement("div");
  overlay.className = "fullscreen-overlay";
  overlay.innerHTML =
    '<div class="fullscreen-content">' +
    '<button class="close-fullscreen" onclick="closeFullscreen()">✖</button>' +
    '<img src="' +
    mediaUrl +
    '" id="fullscreen-gif" />' +
    '<button class="replay-center hidden" id="fullscreen-replay" onclick="replayFullscreen(\'' +
    mediaUrl +
    "', " +
    duration +
    ')">↻</button>' +
    "</div>";
  document.body.appendChild(overlay);

  setTimeout(function () {
    const replayBtn = document.getElementById("fullscreen-replay");
    if (replayBtn) replayBtn.classList.remove("hidden");
  }, duration || 5000);
}

function replayFullscreen(mediaUrl, duration) {
  const gif = document.getElementById("fullscreen-gif");
  const replayBtn = document.getElementById("fullscreen-replay");
  if (gif) {
    const newSrc = mediaUrl + "?t=" + new Date().getTime();
    gif.src = "";
    if (replayBtn) replayBtn.classList.add("hidden");
    setTimeout(function () {
      gif.src = newSrc;
      setTimeout(function () {
        if (replayBtn) replayBtn.classList.remove("hidden");
      }, duration || 5000);
    }, 50);
  }
}
function closeFullscreen() {
  const overlay = document.querySelector(".fullscreen-overlay");
  if (overlay) overlay.remove();
}


// Navigation Buttons for Simple Replies

function showNavButtons() {
  questionContainer.innerHTML = "";
  const homeBtn = document.createElement("button");
  homeBtn.textContent = "🏠 Home";
  homeBtn.className = "nav-btn";
  homeBtn.onclick = function () {
    loadQuestions();
  };
  const backBtn = document.createElement("button");
  backBtn.textContent = "⬅ Back";
  backBtn.className = "nav-btn";
  backBtn.onclick = function () {
    loadQuestions();
  };
  questionContainer.append(homeBtn, backBtn);
}


// Chat open/close

chatIcon.addEventListener("click", function () {
  chatPopup.classList.toggle("show");
});
closeBtn.addEventListener("click", function () {
  chatPopup.classList.remove("show");
});


// Initialize

loadQuestions();
