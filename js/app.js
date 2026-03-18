const storage = {
  mode: "rps-mode",
  stats: "rps-session-stats",
};

const moves = {
  rock: {
    key: "rock",
    name: "Rock",
    emoji: "✊",
    tag: "solid",
    beats: ["scissors", "lizard"],
    reason: {
      scissors: "Rock crushes Scissors",
      lizard: "Rock crushes Lizard",
    },
  },
  paper: {
    key: "paper",
    name: "Paper",
    emoji: "✋",
    tag: "smart",
    beats: ["rock", "spock"],
    reason: {
      rock: "Paper covers Rock",
      spock: "Paper disproves Spock",
    },
  },
  scissors: {
    key: "scissors",
    name: "Scissors",
    emoji: "✌",
    tag: "sharp",
    beats: ["paper", "lizard"],
    reason: {
      paper: "Scissors cuts Paper",
      lizard: "Scissors decapitates Lizard",
    },
  },
  lizard: {
    key: "lizard",
    name: "Lizard",
    emoji: "🦎",
    tag: "wild",
    beats: ["paper", "spock"],
    reason: {
      paper: "Lizard eats Paper",
      spock: "Lizard poisons Spock",
    },
  },
  spock: {
    key: "spock",
    name: "Spock",
    emoji: "🖖",
    tag: "logic",
    beats: ["rock", "scissors"],
    reason: {
      rock: "Spock vaporizes Rock",
      scissors: "Spock smashes Scissors",
    },
  },
};

const modes = {
  easy: {
    title: "Easy mode",
    text: "Classic Rock, Paper, Scissors.",
    moves: ["paper", "scissors", "rock"],
    pos: {
      paper: { left: "50%", top: "26%" },
      scissors: { left: "68%", top: "77%" },
      rock: { left: "33%", top: "77%" },
    },
  },
  advanced: {
    title: "Advanced mode",
    text: "Rock, Paper, Scissors, Lizard, Spock.",
    moves: ["paper", "scissors", "spock", "lizard", "rock"],
    pos: {
      scissors: { left: "50%", top: "12%" },
      paper: { left: "82%", top: "34%" },
      lizard: { left: "70%", top: "78%" },
      rock: { left: "30%", top: "78%" },
      spock: { left: "18%", top: "34%" },
    },
  },
};

const rules = {
  easy: {
    image: "images/rule-basic.svg",
    text: "Choose one move. The house chooses randomly. Paper beats Rock, Rock beats Scissors, and Scissors beats Paper.",
    list: [
      ["Paper", "covers Rock"],
      ["Rock", "crushes Scissors"],
      ["Scissors", "cuts Paper"],
    ],
  },
  advanced: {
    image: "images/rule-advanced.svg",
    text: "Advanced mode adds Lizard and Spock, making the game less predictable and more strategic.",
    list: [
      ["Scissors", "cuts Paper"],
      ["Paper", "covers Rock"],
      ["Rock", "crushes Lizard"],
      ["Lizard", "poisons Spock"],
      ["Spock", "smashes Scissors"],
      ["Scissors", "decapitates Lizard"],
      ["Lizard", "eats Paper"],
      ["Paper", "disproves Spock"],
      ["Spock", "vaporizes Rock"],
      ["Rock", "crushes Scissors"],
    ],
  },
};

const els = {
  scoreValue: document.getElementById("scoreValue"),
  winsValue: document.getElementById("winsValue"),
  lossesValue: document.getElementById("lossesValue"),
  resetScoreBtn: document.getElementById("resetScoreBtn"),

  modeTitle: document.getElementById("modeTitle"),
  modeHint: document.getElementById("modeHint"),

  easyBoard: document.getElementById("easyBoard"),
  advancedBoard: document.getElementById("advancedBoard"),

  chooseView: document.getElementById("chooseView"),
  battleView: document.getElementById("battleView"),

  playerSlot: document.getElementById("playerSlot"),
  houseSlot: document.getElementById("houseSlot"),

  resultBox: document.getElementById("resultBox"),
  resultText: document.getElementById("resultText"),
  resultReason: document.getElementById("resultReason"),
  playAgainBtn: document.getElementById("playAgainBtn"),

  modeBtns: [...document.querySelectorAll("[data-mode]")],

  rulesBtn: document.getElementById("rulesBtn"),
  rulesModal: document.getElementById("rulesModal"),
  closeRulesBtn: document.getElementById("closeRulesBtn"),
  rulesContent: document.getElementById("rulesContent"),
  rulesTabs: [...document.querySelectorAll("[data-rule]")],

  moveTemplate: document.getElementById("moveTemplate"),
};

function getStartStats() {
  const empty = {
    score: 0,
    wins: 0,
    losses: 0,
  };

  try {
    const saved = sessionStorage.getItem(storage.stats);

    if (!saved) {
      return empty;
    }

    const data = JSON.parse(saved);

    return {
      score: Number(data.score) || 0,
      wins: Number(data.wins) || 0,
      losses: Number(data.losses) || 0,
    };
  } catch {
    return empty;
  }
}

const state = {
  mode: localStorage.getItem(storage.mode) || "easy",
  rulesMode: localStorage.getItem(storage.mode) || "easy",
  stats: getStartStats(),
  timer: null,
};

function saveStats() {
  sessionStorage.setItem(storage.stats, JSON.stringify(state.stats));
}

function updateStats() {
  els.scoreValue.textContent = String(state.stats.score);
  els.winsValue.textContent = String(state.stats.wins);
  els.lossesValue.textContent = String(state.stats.losses);
  saveStats();
}

function resetStats() {
  state.stats = {
    score: 0,
    wins: 0,
    losses: 0,
  };

  updateStats();
}

function makeMove(moveKey, clickable = true) {
  const move = moves[moveKey];
  const copy = els.moveTemplate.content.cloneNode(true);
  const button = copy.querySelector(".move-btn");

  button.dataset.move = move.key;
  button.setAttribute("aria-label", move.name);
  button.querySelector(".move-emoji").textContent = move.emoji;
  button.querySelector(".move-name").textContent = move.name;
  button.querySelector(".move-tag").textContent = move.tag;

  if (!clickable) {
    const box = document.createElement("div");
    box.className = button.className;
    box.dataset.move = button.dataset.move;
    box.setAttribute("aria-label", button.getAttribute("aria-label"));
    box.innerHTML = button.innerHTML;
    return box;
  }

  return button;
}

function drawBoard(boardEl, modeKey) {
  boardEl.innerHTML = "";
  const currentMode = modes[modeKey];

  currentMode.moves.forEach((moveKey) => {
    const wrap = document.createElement("div");
    wrap.className = "move-wrap";
    wrap.style.left = currentMode.pos[moveKey].left;
    wrap.style.top = currentMode.pos[moveKey].top;

    const moveBtn = makeMove(moveKey, true);
    moveBtn.addEventListener("click", () => startRound(moveKey));

    wrap.appendChild(moveBtn);
    boardEl.appendChild(wrap);
  });
}

function drawBoards() {
  drawBoard(els.easyBoard, "easy");
  drawBoard(els.advancedBoard, "advanced");
}

function updateMode() {
  const currentMode = modes[state.mode];

  els.modeTitle.textContent = currentMode.title;
  els.modeHint.textContent = currentMode.text;

  els.easyBoard.classList.toggle("hidden", state.mode !== "easy");
  els.advancedBoard.classList.toggle("hidden", state.mode !== "advanced");

  els.modeBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === state.mode);
  });

  localStorage.setItem(storage.mode, state.mode);
}

function changeMode(newMode) {
  if (state.timer) {
    clearTimeout(state.timer);
    state.timer = null;
  }

  state.mode = newMode;
  state.rulesMode = newMode;

  resetRound();
  updateMode();
  drawRules();
}

function getHouseMove() {
  const list = modes[state.mode].moves;
  return list[Math.floor(Math.random() * list.length)];
}

function findWinner(playerMove, houseMove) {
  if (playerMove === houseMove) {
    return {
      who: "draw",
      text: "It is a tie",
    };
  }

  if (moves[playerMove].beats.includes(houseMove)) {
    return {
      who: "player",
      text: moves[playerMove].reason[houseMove],
    };
  }

  return {
    who: "house",
    text: moves[houseMove].reason[playerMove],
  };
}

function showMove(slot, moveKey, isWinner = false) {
  slot.innerHTML = "";
  const moveBox = makeMove(moveKey, false);

  if (isWinner) {
    moveBox.classList.add("winner-glow");
  }

  slot.appendChild(moveBox);
}

function showLoader() {
  els.houseSlot.innerHTML = `
    <div class="loader" aria-label="House is choosing">
      <span class="loader-spin"></span>
      <span class="loader-core"></span>
    </div>
  `;
}

function finishRound(result, playerMove, houseMove) {
  if (result.who === "player") {
    state.stats.score += 1;
    state.stats.wins += 1;
    els.resultText.textContent = "You win";

    showMove(els.playerSlot, playerMove, true);
    showMove(els.houseSlot, houseMove, false);
  } else if (result.who === "house") {
    state.stats.score = Math.max(0, state.stats.score - 1);
    state.stats.losses += 1;
    els.resultText.textContent = "You lose";

    showMove(els.playerSlot, playerMove, false);
    showMove(els.houseSlot, houseMove, true);
  } else {
    els.resultText.textContent = "Draw";

    showMove(els.playerSlot, playerMove, false);
    showMove(els.houseSlot, houseMove, false);
  }

  els.resultReason.textContent = result.text;
  updateStats();
}

function startRound(playerMove) {
  if (state.timer) {
    return;
  }

  const houseMove = getHouseMove();
  const result = findWinner(playerMove, houseMove);

  els.chooseView.classList.add("hidden");
  els.battleView.classList.remove("hidden");

  els.resultBox.style.visibility = "hidden";
  els.resultBox.style.opacity = "0";

  showMove(els.playerSlot, playerMove, false);
  showLoader();

  state.timer = window.setTimeout(() => {
    showMove(els.houseSlot, houseMove, false);
    finishRound(result, playerMove, houseMove);

    els.resultBox.style.visibility = "visible";
    els.resultBox.style.opacity = "1";
    state.timer = null;
  }, 950);
}

function resetRound() {
  els.chooseView.classList.remove("hidden");
  els.battleView.classList.add("hidden");

  els.playerSlot.innerHTML = "";
  showLoader();

  els.resultText.textContent = "You win";
  els.resultReason.textContent = "Paper covers Rock";
  els.resultBox.style.visibility = "visible";
  els.resultBox.style.opacity = "1";
}

function drawRules() {
  const currentRules = rules[state.rulesMode];

  els.rulesTabs.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.rule === state.rulesMode);
  });

  const items = currentRules.list
    .map(
      ([left, right]) => `
        <article class="rule-card">
          <strong>${left}</strong>
          <span>${right}</span>
        </article>
      `,
    )
    .join("");

  els.rulesContent.innerHTML = `
    <div class="rules-image-wrap">
      <img
        src="${currentRules.image}"
        alt="${state.rulesMode === "easy" ? "Easy mode rules" : "Advanced mode rules"}"
        class="rules-image"
      />
    </div>

    <p class="rules-text">${currentRules.text}</p>
    <div class="rules-list">${items}</div>
  `;
}

function addEvents() {
  els.modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      changeMode(btn.dataset.mode);
    });
  });

  els.playAgainBtn.addEventListener("click", resetRound);

  els.resetScoreBtn.addEventListener("click", () => {
    resetStats();
  });

  els.rulesBtn.addEventListener("click", () => {
    state.rulesMode = state.mode;
    drawRules();
    els.rulesModal.showModal();
  });

  els.closeRulesBtn.addEventListener("click", () => {
    els.rulesModal.close();
  });

  els.rulesModal.addEventListener("click", (event) => {
    if (event.target === els.rulesModal) {
      els.rulesModal.close();
    }
  });

  els.rulesTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      state.rulesMode = tab.dataset.rule;
      drawRules();
    });
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && els.rulesModal.open) {
      els.rulesModal.close();
    }
  });
}

function startGame() {
  drawBoards();
  updateMode();
  updateStats();
  drawRules();
  addEvents();
  resetRound();
}

startGame();
