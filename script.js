/* ==========================================================
   AutoLab — Lógica do Desafio de Automação Industrial
   Organizado em 3 fases independentes + tela de resultado
   ========================================================== */

// Estado global do jogo
const state = {
  score: 0,
  phaseScores: { p1: 0, p2: 0, p3: 0 },
  // Fase 1
  p1Selected: [],
  p1Attempts: 0,
  // Fase 2
  p2Index: 0,
  p2Attempts: 0,
  // Fase 3
  p3Done: false
};

// Elementos de navegação e HUD
const topbar = document.getElementById("topbar");
const hudPhase = document.getElementById("hud-phase");
const hudScore = document.getElementById("hud-score");

const screens = {
  home: document.getElementById("screen-home"),
  phase1: document.getElementById("screen-phase1"),
  phase2: document.getElementById("screen-phase2"),
  phase3: document.getElementById("screen-phase3"),
  result: document.getElementById("screen-result")
};

// Atualiza qual tela está visível
function showScreen(name, phaseLabel = "") {
  Object.values(screens).forEach((s) => s.classList.remove("active"));
  screens[name].classList.add("active");

  if (name === "home") {
    topbar.hidden = true;
  } else {
    topbar.hidden = false;
    if (phaseLabel) hudPhase.textContent = phaseLabel;
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Soma pontos e atualiza o placar no topo
function addPoints(phaseKey, points) {
  state.score += points;
  state.phaseScores[phaseKey] += points;
  hudScore.textContent = state.score;
}

// Função auxiliar para embaralhar listas
function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/* ==========================================================
   FASE 1: MONTE O CICLO DE CONTROLE (MALHA FECHADA)
   ========================================================== */
const p1Steps = [
  { id: 1, icon: "📡", title: "Sensor", desc: "Vê ou sente o que está acontecendo." },
  { id: 2, icon: "🧠", title: "Controlador (CLP)", desc: "Pensa e decide o que fazer." },
  { id: 3, icon: "⚙️", title: "Atuador", desc: "Faz a ação (liga motor ou abre porta)." },
  { id: 4, icon: "🏭", title: "Máquina", desc: "Trabalha e muda o resultado." },
  { id: 5, icon: "🔄", title: "Retorno (Feedback)", desc: "Avisa como ficou no final." }
];

const p1SlotsEl = document.getElementById("p1-slots");
const p1ChoicesEl = document.getElementById("p1-choices");
const p1FeedbackEl = document.getElementById("p1-feedback");
const p1ResetBtn = document.getElementById("p1-reset");
const p1NextBtn = document.getElementById("p1-next");

function initPhase1() {
  state.p1Selected = [];
  state.p1Attempts = 0;
  p1FeedbackEl.hidden = true;
  p1NextBtn.hidden = true;
  p1ResetBtn.hidden = false;

  renderPhase1Slots();
  renderPhase1Choices();
}

function renderPhase1Slots(status = "") {
  p1SlotsEl.innerHTML = "";
  for (let i = 0; i < p1Steps.length; i++) {
    const step = state.p1Selected[i];
    const slot = document.createElement("div");
    slot.className = "slot";
    if (step) {
      slot.classList.add("filled");
      if (status) slot.classList.add(status);
      slot.innerHTML = `<span class="slot-num">${i + 1}º</span><span>${step.icon} ${step.title}</span>`;
    } else {
      slot.innerHTML = `<span class="slot-num">${i + 1}º</span><span>Etapa</span>`;
    }
    p1SlotsEl.appendChild(slot);
  }
}

function renderPhase1Choices() {
  p1ChoicesEl.innerHTML = "";
  const shuffled = shuffle(p1Steps);

  shuffled.forEach((step) => {
    const btn = document.createElement("button");
    btn.className = "choice-card";
    btn.type = "button";
    btn.dataset.id = step.id;
    btn.innerHTML = `
      <span class="choice-icon">${step.icon}</span>
      <span>
        <span class="choice-title">${step.title}</span>
        <span class="choice-desc">${step.desc}</span>
      </span>
    `;
    btn.addEventListener("click", () => handlePhase1Pick(step, btn));
    p1ChoicesEl.appendChild(btn);
  });
}

function handlePhase1Pick(step, button) {
  if (state.p1Selected.length >= p1Steps.length) return;

  state.p1Selected.push(step);
  button.disabled = true;
  renderPhase1Slots();

  // Quando completar os 5 slots, verifica a ordem
  if (state.p1Selected.length === p1Steps.length) {
    state.p1Attempts++;
    const isCorrect = state.p1Selected.every((item, idx) => item.id === p1Steps[idx].id);

    if (isCorrect) {
      renderPhase1Slots("correct");
      const pts = state.p1Attempts === 1 ? 100 : 70;
      addPoints("p1", pts);
      p1FeedbackEl.className = "feedback-box success";
      p1FeedbackEl.innerHTML = `✅ <strong>Excelente! (+${pts} pts)</strong> Em um sistema em malha fechada, o <em>Sensor</em> mede, o <em>CLP</em> decide, o <em>Atuador</em> age sobre o <em>Processo</em> e o <em>Feedback</em> fecha o ciclo.`;
      p1FeedbackEl.hidden = false;
      p1ResetBtn.hidden = true;
      p1NextBtn.hidden = false;
    } else {
      renderPhase1Slots("wrong");
      p1FeedbackEl.className = "feedback-box error";
      p1FeedbackEl.innerHTML = `❌ <strong>Ordem incorreta!</strong> Dica: tudo começa com quem <em>lê</em> o ambiente (Sensor) e termina com quem <em>retorna</em> a informação (Feedback). Clique em <strong>Limpar</strong> e tente de novo!`;
      p1FeedbackEl.hidden = false;
    }
  }
}

p1ResetBtn.addEventListener("click", () => {
  state.p1Selected = [];
  p1FeedbackEl.hidden = true;
  renderPhase1Slots();
  document.querySelectorAll("#p1-choices .choice-card").forEach((btn) => {
    btn.disabled = false;
  });
});

p1NextBtn.addEventListener("click", () => {
  initPhase2();
  showScreen("phase2", "2/3");
});

/* ==========================================================
   FASE 2: ESCOLHA O SENSOR IDEAL (4 CENÁRIOS)
   ========================================================== */
const p2Scenarios = [
  {
    icon: "🌡️",
    title: "Medir o calor de um forno",
    desc: "Precisamos saber se o forno está quente demais.",
    options: [
      { id: "temperatura", label: "🌡️ Sensor de Temperatura" },
      { id: "nivel", label: "💧 Sensor de Água" },
      { id: "som", label: "🔊 Sensor de Som" },
      { id: "cor", label: "🎨 Sensor de Cor" }
    ],
    answer: "temperatura",
    explain: "O sensor de temperatura serve para medir se está quente ou frio."
  },
  {
    icon: "💧",
    title: "Não deixar a caixa d'água transbordar",
    desc: "Quando a água chegar no topo, a bomba deve desligar.",
    options: [
      { id: "nivel", label: "💧 Sensor de Nível" },
      { id: "temperatura", label: "🌡️ Sensor de Temperatura" },
      { id: "luz", label: "💡 Sensor de Luz" },
      { id: "peso", label: "⚖️ Sensor de Peso" }
    ],
    answer: "nivel",
    explain: "O sensor de nível mostra se o tanque está cheio ou vazio."
  },
  {
    icon: "🚪",
    title: "Abrir a porta automática do shopping",
    desc: "Quando alguém chegar perto, a porta deve abrir sozinha.",
    options: [
      { id: "presenca", label: "🚶 Sensor de Presença" },
      { id: "temperatura", label: "🌡️ Sensor de Temperatura" },
      { id: "nivel", label: "💧 Sensor de Nível" },
      { id: "umidade", label: "💨 Sensor de Umidade" }
    ],
    answer: "presenca",
    explain: "O sensor de presença percebe quando uma pessoa chega perto."
  },
  {
    icon: "📦",
    title: "Contar caixas que passam na esteira",
    desc: "A esteira precisa saber quantas caixas já passaram.",
    options: [
      { id: "luz", label: "🔦 Sensor de Luz (Fotoelétrico)" },
      { id: "temperatura", label: "🌡️ Sensor de Temperatura" },
      { id: "umidade", label: "💨 Sensor de Umidade" },
      { id: "som", label: "🔊 Sensor de Som" }
    ],
    answer: "luz",
    explain: "Quando a caixa corta o feixe de luz, o sensor conta +1."
  }
];

const p2ProgressEl = document.getElementById("p2-progress");
const p2CounterEl = document.getElementById("p2-counter");
const p2IconEl = document.getElementById("p2-icon");
const p2TitleEl = document.getElementById("p2-title");
const p2DescEl = document.getElementById("p2-desc");
const p2OptionsEl = document.getElementById("p2-options");
const p2FeedbackEl = document.getElementById("p2-feedback");
const p2NextBtn = document.getElementById("p2-next");

function initPhase2() {
  state.p2Index = 0;
  renderPhase2Scenario();
}

function renderPhase2Scenario() {
  const scenario = p2Scenarios[state.p2Index];
  state.p2Attempts = 0;

  const pct = ((state.p2Index + 1) / p2Scenarios.length) * 100;
  p2ProgressEl.style.width = `${pct}%`;
  p2CounterEl.textContent = `Cenário ${state.p2Index + 1} de ${p2Scenarios.length}`;
  p2IconEl.textContent = scenario.icon;
  p2TitleEl.textContent = scenario.title;
  p2DescEl.textContent = scenario.desc;
  p2FeedbackEl.hidden = true;
  p2NextBtn.hidden = true;
  p2NextBtn.textContent =
    state.p2Index === p2Scenarios.length - 1 ? "Ir para a Fase 3 →" : "Próximo Cenário →";

  p2OptionsEl.innerHTML = "";
  shuffle(scenario.options).forEach((opt) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.type = "button";
    btn.textContent = opt.label;
    btn.addEventListener("click", () => handlePhase2Answer(opt.id, btn, scenario));
    p2OptionsEl.appendChild(btn);
  });
}

function handlePhase2Answer(selectedId, button, scenario) {
  state.p2Attempts++;
  const allButtons = document.querySelectorAll("#p2-options .option-btn");

  if (selectedId === scenario.answer) {
    button.classList.add("correct");
    allButtons.forEach((b) => (b.disabled = true));
    const pts = state.p2Attempts === 1 ? 25 : 15;
    addPoints("p2", pts);
    p2FeedbackEl.className = "feedback-box success";
    p2FeedbackEl.innerHTML = `✅ <strong>Correto! (+${pts} pts)</strong> ${scenario.explain}`;
    p2FeedbackEl.hidden = false;
    p2NextBtn.hidden = false;
  } else {
    button.classList.add("wrong");
    button.disabled = true;
    p2FeedbackEl.className = "feedback-box error";
    p2FeedbackEl.innerHTML = `❌ <strong>Não é esse sensor.</strong> Leia novamente a descrição do cenário e tente outra opção!`;
    p2FeedbackEl.hidden = false;
  }
}

p2NextBtn.addEventListener("click", () => {
  state.p2Index++;
  if (state.p2Index < p2Scenarios.length) {
    renderPhase2Scenario();
  } else {
    initPhase3();
    showScreen("phase3", "3/3");
  }
});

/* ==========================================================
   FASE 3: LÓGICA DO CLP E SIMULAÇÃO DA ESTEIRA
   ========================================================== */
const p3TestBtn = document.getElementById("p3-test");
const p3FinishBtn = document.getElementById("p3-finish");
const p3FeedbackEl = document.getElementById("p3-feedback");
const conveyorBelt = document.getElementById("conveyor-belt");
const simItem = document.getElementById("sim-item");
const simLed = document.getElementById("sim-led");
const chipFan = document.getElementById("chip-fan");
const chipPiston = document.getElementById("chip-piston");
const chipStop = document.getElementById("chip-stop");

function initPhase3() {
  state.p3Done = false;
  document.getElementById("rule-1").value = "";
  document.getElementById("rule-2").value = "";
  document.getElementById("rule-3").value = "";
  document.querySelectorAll(".rule-card").forEach((c) => {
    c.classList.remove("correct", "wrong");
  });
  p3FeedbackEl.hidden = true;
  p3FinishBtn.hidden = true;
  p3TestBtn.disabled = false;
  p3TestBtn.hidden = false;

  resetSimVisuals();
}

function resetSimVisuals() {
  conveyorBelt.classList.remove("moving");
  simItem.classList.remove("move-right", "ejected");
  simItem.textContent = "📦";
  simLed.textContent = "AGUARDANDO";
  simLed.className = "sim-led";
  chipFan.className = "sim-chip";
  chipFan.innerHTML = `🌀 Ventilador: <strong>OFF</strong>`;
  chipPiston.className = "sim-chip";
  chipPiston.innerHTML = `🦾 Descarte: <strong>OFF</strong>`;
  chipStop.className = "sim-chip";
  chipStop.innerHTML = `🛑 Parada: <strong>OFF</strong>`;
}

p3TestBtn.addEventListener("click", () => {
  const r1 = document.getElementById("rule-1").value;
  const r2 = document.getElementById("rule-2").value;
  const r3 = document.getElementById("rule-3").value;

  if (!r1 || !r2 || !r3) {
    p3FeedbackEl.className = "feedback-box error";
    p3FeedbackEl.innerHTML = "⚠️ Preencha todas as 3 regras do CLP antes de testar na fábrica!";
    p3FeedbackEl.hidden = false;
    return;
  }

  resetSimVisuals();
  conveyorBelt.classList.add("moving");
  simLed.textContent = "SIMULANDO...";
  simLed.className = "sim-led running";

  const cards = document.querySelectorAll(".rule-card");
  const ok1 = r1 === "ventilador";
  const ok2 = r2 === "pistao";
  const ok3 = r3 === "parar";

  cards[0].className = `rule-card ${ok1 ? "correct" : "wrong"}`;
  cards[1].className = `rule-card ${ok2 ? "correct" : "wrong"}`;
  cards[2].className = `rule-card ${ok3 ? "correct" : "wrong"}`;

  if (ok1) {
    chipFan.classList.add("on");
    chipFan.innerHTML = `🌀 Ventilador: <strong>ON</strong>`;
  }
  if (ok2) {
    chipPiston.classList.add("on");
    chipPiston.innerHTML = `🦾 Descarte: <strong>ON</strong>`;
    simItem.textContent = "⚠️";
    setTimeout(() => {
      simItem.classList.add("move-right", "ejected");
    }, 180);
  } else {
    setTimeout(() => {
      simItem.classList.add("move-right");
    }, 180);
  }
  if (ok3) {
    chipStop.classList.add("on");
    chipStop.innerHTML = `🛑 Parada: <strong>ON</strong>`;
  }

  const totalCorrect = [ok1, ok2, ok3].filter(Boolean).length;

  setTimeout(() => {
    conveyorBelt.classList.remove("moving");
    if (totalCorrect === 3) {
      simLed.textContent = "LINHA SEGURA";
      simLed.className = "sim-led running";
      if (!state.p3Done) {
        addPoints("p3", 100);
        state.p3Done = true;
      }
      p3FeedbackEl.className = "feedback-box success";
      p3FeedbackEl.innerHTML =
        "✅ <strong>Fábrica 100% automatizada! (+100 pts)</strong> Todas as regras de proteção, qualidade e emergência funcionaram corretamente.";
      p3FeedbackEl.hidden = false;
      p3TestBtn.hidden = true;
      p3FinishBtn.hidden = false;
    } else {
      simLed.textContent = "FALHA DETECTADA";
      simLed.className = "sim-led alert";
      p3FeedbackEl.className = "feedback-box error";
      p3FeedbackEl.innerHTML = `❌ <strong>${totalCorrect}/3 regras corretas.</strong> Ajuste as regras marcadas em vermelho e clique em <strong>Testar na Fábrica</strong> novamente!`;
      p3FeedbackEl.hidden = false;
    }
  }, 850);
});

p3FinishBtn.addEventListener("click", showResults);

/* ==========================================================
   TELA FINAL DE RESULTADOS
   ========================================================== */
function showResults() {
  document.getElementById("final-score").textContent = state.score;
  document.getElementById("sum-p1").textContent = `${state.phaseScores.p1} pts`;
  document.getElementById("sum-p2").textContent = `${state.phaseScores.p2} pts`;
  document.getElementById("sum-p3").textContent = `${state.phaseScores.p3} pts`;

  const titleEl = document.getElementById("result-title");
  const msgEl = document.getElementById("result-message");
  const trophyEl = document.getElementById("result-trophy");

  if (state.score >= 270) {
    trophyEl.textContent = "🏆";
    titleEl.textContent = "Mestre da Automação!";
    msgEl.textContent = "Desempenho excelente! Você domina malha fechada, sensores e lógica de CLP.";
  } else if (state.score >= 200) {
    trophyEl.textContent = "🥈";
    titleEl.textContent = "Engenheiro Júnior!";
    msgEl.textContent = "Mandou muito bem! Mais uma rodada e você gabarita o desafio.";
  } else {
    trophyEl.textContent = "⚙️";
    titleEl.textContent = "Aprendiz da Indústria 4.0";
    msgEl.textContent = "Bom começo! Jogue novamente para melhorar sua pontuação.";
  }

  showScreen("result", "FIM");
}

/* ==========================================================
   BOTÕES DE INÍCIO E REINÍCIO
   ========================================================== */
document.getElementById("btn-start").addEventListener("click", () => {
  state.score = 0;
  state.phaseScores = { p1: 0, p2: 0, p3: 0 };
  hudScore.textContent = "0";
  initPhase1();
  showScreen("phase1", "1/3");
});

document.getElementById("btn-restart").addEventListener("click", () => {
  state.score = 0;
  state.phaseScores = { p1: 0, p2: 0, p3: 0 };
  hudScore.textContent = "0";
  initPhase1();
  showScreen("phase1", "1/3");
});
