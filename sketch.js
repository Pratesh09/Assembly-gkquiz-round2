let currentScreen = "Start";
let screenAlpha = 0;
let textAnimY = -100;
let particles = [];
let bgOffset = 0;

let isTransitioning = false;
let transitionTimer = null;

let lastConfettiSpawnTime = 0;
let endScreenStartTime = 0;

let score = 0;
let answeredQuestions = new Set();

const quizData = {
  Q1: {
    question: "Which company developed the Android operating system?",
    imagePath: "assets/Q1.png",
    sourceName: "Sempre Update",
    sourceUrl: "https://sempreupdate.com.br/wp-content/uploads/2024/09/qFEgnZsf-google-corrige-vulnerabilidade-de-seguranca-no-android-1536x864.webp",
    options: [
      { label: "A. Microsoft", target: "Wrong1", correct: false },
      { label: "B. Apple", target: "Wrong1", correct: false },
      { label: "C. Google", target: "Correct1", correct: true },
      { label: "D. IBM", target: "Wrong1", correct: false }
    ]
  },
  Q2: {
    question: "Who wrote the book Wings of Fire?",
    imagePath: "assets/Q2.png",
    sourceName: "MyStore",
    sourceUrl: "https://www.mystore.in/s/62ea2c599d1398fa16dbae0a/g/8f263c10de2348519a5f8a84e812c092/wings-of-fire-sdl550409026-1-610be-420x420.jpeg",
    options: [
      { label: "A. Dr. A. P. J. Abdul Kalam", target: "Correct2", correct: true },
      { label: "B. R. K. Narayan", target: "Wrong2", correct: false },
      { label: "C. Rabindranath Tagore", target: "Wrong2", correct: false },
      { label: "D. Ruskin Bond", target: "Wrong2", correct: false }
    ]
  },
  Q3: {
    question: "Where were the ice sports of the Khelo India Winter Games 2026 conducted?",
    imagePath: "assets/Q3.png",
    sourceName: "Indus Dispatch",
    sourceUrl: "https://indusdispatch.in/media/m_e810c7e8d55bda3e45382e4c/w960.webp",
    options: [
      { label: "A. Shimla", target: "Wrong3", correct: false },
      { label: "B. Leh", target: "Correct3", correct: true },
      { label: "C. Manali", target: "Wrong3", correct: false },
      { label: "D. Srinagar", target: "Wrong3", correct: false }
    ]
  },
  Q4: {
    question: "What is the name of India's human spaceflight programme?",
    imagePath: "assets/Q4.png",
    sourceName: "OpenAI Static RSC",
    sourceUrl: "https://images.openai.com/static-rsc-4/yJ_rNpKS2dFe-1bFmYeprzeLhvSWsKuY6E2Wi3nmlNum1IsaDerDTwDxIwDR0hsBh7-y0s3mg8DMLRupKvCIFz0obb9k1QM9KuXCjJdVO9Z7qvtVza2KyIGdvkSWyaXnFYthK8fctuQo-TfwQuAqqA7xo1nHcnntctDD_UZggc1b_w8tUo00GKdpInaFnUPk?purpose=fullsize",
    options: [
      { label: "A. Chandrayaan", target: "Wrong4", correct: false },
      { label: "B. Gaganyaan", target: "Correct4", correct: true },
      { label: "C. Aditya-L1", target: "Wrong4", correct: false },
      { label: "D. SpaDeX", target: "Wrong4", correct: false }
    ]
  },
  Q5: {
    question: "Which Indian city hosted the first World Yogasana Championship in 2026?",
    imagePath: "assets/Q5.png",
    sourceName: "OpenAI Static RSC",
    sourceUrl: "https://images.openai.com/static-rsc-4/h5VeLMx-0vgSg2YkbPoKCl09W-t4gtP5JyQkGazcSWkp-4r7u8lUgpnYHMoqWpdT9EhOuKS-HdZ3vybmY_eG0Zb8FsabDHhnqVewrlzY_BfTCjujP-gJf-Pd0GYrgZlaawltT9EJ_ll6HthAMianJYDzq38xvfi0CCl0VgLk_qMFk5lUR7xZJN2-0Dd3GuLW?purpose=fullsize",
    options: [
      { label: "A. Mumbai", target: "Wrong5", correct: false },
      { label: "B. New Delhi", target: "Wrong5", correct: false },
      { label: "C. Ahmedabad", target: "Correct5", correct: true },
      { label: "D. Bengaluru", target: "Wrong5", correct: false }
    ]
  },
  Q6: {
    question: "Which Indian woman chess player became the youngest-ever World Cup winner in 2025?",
    imagePath: "assets/Q6.png",
    sourceName: "OpenAI Static RSC",
    sourceUrl: "https://images.openai.com/static-rsc-4/sA_0dPivaZpoRNc3ngbpZgH8OpiblcCVJp9eMs6Cq5ZCvAUPNxW5NybdXj28wHUNCY_GfRZAKJsqnBd45J-2V1k4tOQeHfNegXv_Xtd85MzD6qCYf3KJ0gr6XcjExHX3qMKhy4yidKPNFLp15iG35Kx5GlDUGJS7YeAEsx8bDYElNYlIbj4hbVBgwn0DS7LA?purpose=fullsize",
    options: [
      { label: "A. Koneru Humpy", target: "Wrong6", correct: false },
      { label: "B. Harika Dronavalli", target: "Wrong6", correct: false },
      { label: "C. Divya Deshmukh", target: "Correct6", correct: true },
      { label: "D. R. Vaishali", target: "Wrong6", correct: false }
    ]
  }
};

const TOTAL_QUESTIONS = Object.keys(quizData).length;
let questionImages = {};
let imageErrors = {};
let activeButtons = [];
let sourceLinkRect = null;

function preload() {
  for (const [qKey, qData] of Object.entries(quizData)) {
    if (qData.imagePath) {
      questionImages[qKey] = loadImage(
        qData.imagePath,
        () => {
          imageErrors[qKey] = false;
        },
        () => {
          questionImages[qKey] = null;
          imageErrors[qKey] = true;
        }
      );
    }
  }
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  textAlign(CENTER, CENTER);
  updateScreenButtons();
  screenAlpha = 255;
  textAnimY = -100;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  updateScreenButtons();
}

function draw() {
  drawEnhancedBackground();
  drawHeader();
  drawQuestionCard();

  for (let btn of activeButtons) {
    btn.updateAnimation();
    btn.draw();
  }

  if (currentScreen === "End") {
    let timeOnEndScreen = millis() - endScreenStartTime;
    if (timeOnEndScreen <= 5000 && millis() - lastConfettiSpawnTime > 750) {
      spawnRandomConfettiBurst();
      lastConfettiSpawnTime = millis();
    }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    particles[i].draw();
    if (particles[i].isOffScreen()) {
      particles.splice(i, 1);
    }
  }

  if (screenAlpha > 0) {
    fill(15, 23, 42, screenAlpha);
    noStroke();
    rect(0, 0, width, height);
    screenAlpha = max(0, screenAlpha - 12);
  }
}

function spawnRandomConfettiBurst() {
  let burstX = random(width * 0.1, width * 0.9);
  let burstY = random(height * 0.1, height * 0.6);
  for (let i = 0; i < 25; i++) {
    particles.push(new ConfettiParticle(burstX, burstY));
  }
}

function drawEnhancedBackground() {
  let topColor = color(15, 23, 42);
  let botColor = color(30, 41, 59);
  for (let y = 0; y < height; y++) {
    stroke(lerpColor(topColor, botColor, y / height));
    line(0, y, width, y);
  }

  stroke(255, 255, 255, 12);
  strokeWeight(1);
  let gridSize = 40;
  bgOffset = (bgOffset + 0.3) % gridSize;

  for (let x = 0; x < width; x += gridSize) line(x, 0, x, height);
  for (let y = bgOffset; y < height; y += gridSize) line(0, y, width, y);
}

function hasUsableImage(qKey) {
  let img = questionImages[qKey];
  return Boolean(img && img.width > 0 && img.height > 0 && !imageErrors[qKey]);
}

function getCardMetrics() {
  let cardW = min(580, width * 0.9);
  let hasImage = Boolean(quizData[currentScreen] && hasUsableImage(currentScreen));
  let cardH = hasImage
    ? max(240, min(height * 0.42, height - 300))
    : max(110, height * 0.18);
  let cardX = width / 2 - cardW / 2;
  let cardY = max(72, height * 0.09);
  return { cardX, cardY, cardW, cardH, hasImage };
}

function drawQuestionCard() {
  sourceLinkRect = null;
  push();
  let { cardX, cardY, cardW, cardH, hasImage } = getCardMetrics();

  fill(30, 41, 59, 230);
  stroke(51, 65, 85);
  strokeWeight(2);
  rect(cardX, cardY, cardW, cardH, 16);

  fill(255);
  noStroke();

  if (currentScreen === "Start") {
    textSize(width < 500 ? 22 : 28);
    textStyle(BOLD);
    textAnimY = lerp(textAnimY, cardY + cardH / 2, 0.1);
    text("Welcome to the Quiz!", width / 2, textAnimY);
  } else if (quizData[currentScreen]) {
    let qData = quizData[currentScreen];
    textSize(width < 500 ? 15 : 19);
    textStyle(BOLD);
    textWrap(WORD);

    if (hasImage) {
      let img = questionImages[currentScreen];
      let textBoxH = 62;
      text(qData.question, cardX + 18, cardY + 10, cardW - 36, textBoxH);

      let imgAreaY = cardY + textBoxH + 10;
      let imgAreaH = max(70, cardH - textBoxH - 42);
      let imgAreaW = cardW - 36;
      let scaleRatio = min(imgAreaW / img.width, imgAreaH / img.height);
      let drawW = img.width * scaleRatio;
      let drawH = img.height * scaleRatio;
      let drawX = width / 2 - drawW / 2;
      let drawY = imgAreaY + (imgAreaH - drawH) / 2;

      fill(15, 23, 42, 180);
      rect(width / 2 - imgAreaW / 2, imgAreaY, imgAreaW, imgAreaH, 10);
      image(img, drawX, drawY, drawW, drawH);
    } else {
      text(qData.question, cardX + 20, cardY + 14, cardW - 40, cardH - 56);
      if (imageErrors[currentScreen]) {
        fill(248, 113, 113);
        textSize(12);
        text(`Missing image: ${qData.imagePath}`, width / 2, cardY + cardH - 34);
      }
    }

    if (qData.sourceUrl) {
      let label = `Source: ${qData.sourceName || "Link"} ↗`;
      let linkW = min(cardW - 36, 230);
      let linkH = 22;
      let linkX = width / 2 - linkW / 2;
      let linkY = cardY + cardH - 28;
      sourceLinkRect = { x: linkX, y: linkY, w: linkW, h: linkH, url: qData.sourceUrl };

      let hovered = isPointInRect(mouseX, mouseY, sourceLinkRect);
      fill(hovered ? color(56, 189, 248, 55) : color(15, 23, 42, 140));
      stroke(hovered ? color(125, 211, 252) : color(71, 85, 105));
      strokeWeight(1);
      rect(linkX, linkY, linkW, linkH, 6);

      fill(hovered ? color(186, 230, 253) : color(125, 211, 252));
      noStroke();
      textSize(11);
      textStyle(NORMAL);
      text(label, width / 2, linkY + linkH / 2);
    }
  } else if (currentScreen.startsWith("Correct")) {
    fill(74, 222, 128);
    textSize(width < 500 ? 24 : 32);
    textStyle(BOLD);
    text("Correct Answer!", width / 2, cardY + cardH / 2);
  } else if (currentScreen.startsWith("Wrong")) {
    fill(248, 113, 113);
    textSize(width < 500 ? 24 : 32);
    textStyle(BOLD);
    text("Incorrect Try Again!", width / 2, cardY + cardH / 2);
  } else if (currentScreen === "End") {
    fill(255);
    textSize(width < 500 ? 22 : 28);
    textStyle(BOLD);
    text(`Quiz Completed! Score: ${score} / ${TOTAL_QUESTIONS}`, width / 2, cardY + cardH / 2);
  }
  pop();
}

function isPointInRect(px, py, rectObj) {
  return (
    rectObj &&
    px >= rectObj.x &&
    px <= rectObj.x + rectObj.w &&
    py >= rectObj.y &&
    py <= rectObj.y + rectObj.h
  );
}

function mousePressed() {
  if (isTransitioning) return;

  if (sourceLinkRect && isPointInRect(mouseX, mouseY, sourceLinkRect)) {
    window.open(sourceLinkRect.url, "_blank", "noopener,noreferrer");
    return;
  }

  for (let btn of activeButtons) {
    if (btn.isMouseOver()) {
      if (btn.onClick) btn.onClick();
      triggerScreenChange(btn.target);
      break;
    }
  }
}

function triggerScreenChange(targetScreen) {
  if (transitionTimer !== null) clearTimeout(transitionTimer);

  isTransitioning = true;
  screenAlpha = 255;

  transitionTimer = setTimeout(() => {
    currentScreen = targetScreen;
    updateScreenButtons();

    if (currentScreen === "End") {
      particles = [];
      endScreenStartTime = millis();
      lastConfettiSpawnTime = millis();
      spawnRandomConfettiBurst();
    }

    isTransitioning = false;
    transitionTimer = null;
  }, 90);
}

function updateScreenButtons() {
  activeButtons = [];
  let btnW = min(360, width * 0.85);
  let btnH = 44;

  if (currentScreen === "Start") {
    activeButtons.push(
      new Button("start", width / 2 - btnW / 2, height * 0.5, btnW, 50, "Start Quiz", "Q1", "#3B82F6")
    );
  } else if (quizData[currentScreen]) {
    let qKey = currentScreen;
    let opts = quizData[qKey].options;
    let { cardY, cardH, hasImage } = getCardMetrics();
    let startY = hasImage
      ? min(cardY + cardH + 18, height - (opts.length * (btnH + 10) + 16))
      : max(210, height * 0.35);

    opts.forEach((opt, idx) => {
      activeButtons.push(
        new Button(
          `${qKey}_opt${idx}`,
          width / 2 - btnW / 2,
          startY + idx * (btnH + 10),
          btnW,
          btnH,
          opt.label,
          opt.target,
          "#6366F1",
          () => {
            if (opt.correct && !answeredQuestions.has(qKey)) {
              score++;
              answeredQuestions.add(qKey);
            }
          }
        )
      );
    });
  } else if (currentScreen.startsWith("Wrong")) {
    let qNum = currentScreen.replace("Wrong", "");
    activeButtons.push(
      new Button(`retry_${qNum}`, width / 2 - btnW / 2, height * 0.5, btnW, 50, "Try Again", `Q${qNum}`, "#F59E0B")
    );
  } else if (currentScreen.startsWith("Correct")) {
    let qNum = parseInt(currentScreen.replace("Correct", ""), 10);

    if (qNum >= TOTAL_QUESTIONS) {
      activeButtons.push(
        new Button("finish", width / 2 - btnW / 2, height * 0.5, btnW, 50, "Finish", "End", "#10B981")
      );
    } else {
      activeButtons.push(
        new Button(`next_${qNum}`, width / 2 - btnW / 2, height * 0.5, btnW, 50, "Next Question", `Q${qNum + 1}`, "#10B981")
      );
    }
  }
}

function drawHeader() {
  push();
  fill(15, 23, 42, 220);
  stroke(51, 65, 85);
  rect(0, 0, width, 60);
  fill(255);
  noStroke();
  textSize(width < 500 ? 14 : 18);
  textStyle(BOLD);
  text(`App Lab Quiz (${currentScreen})  |  Score: ${score}`, width / 2, 30);
  pop();
}

class Button {
  constructor(id, x, y, w, h, label, target, col, onClick = null) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.label = label;
    this.target = target;
    this.col = col;
    this.onClick = onClick;
    this.currentScale = 1.0;
  }

  updateAnimation() {
    let targetScale = this.isMouseOver() ? 1.04 : 1.0;
    this.currentScale = lerp(this.currentScale, targetScale, 0.2);
  }

  draw() {
    push();
    translate(this.x + this.w / 2, this.y + this.h / 2);
    scale(this.currentScale);
    translate(-this.w / 2, -this.h / 2);

    stroke(255, 255, 255, 80);
    strokeWeight(1.5);
    let finalColor = color(this.col);
    if (this.currentScale > 1.01) {
      finalColor = lerpColor(color(this.col), color(255), 0.15);
    }
    fill(finalColor);

    rect(0, 0, this.w, this.h, 10);
    fill(255);
    noStroke();
    textSize(14);
    textStyle(BOLD);
    textWrap(WORD);
    text(this.label, 12, 0, this.w - 24, this.h);
    pop();
  }

  isMouseOver() {
    return (
      mouseX >= this.x &&
      mouseX <= this.x + this.w &&
      mouseY >= this.y &&
      mouseY <= this.y + this.h
    );
  }
}

class ConfettiParticle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = random(-7, 7);
    this.vy = random(-10, -1);
    this.w = random(6, 12);
    this.h = random(4, 8);

    const palette = [
      color(244, 63, 94),
      color(59, 130, 246),
      color(16, 185, 129),
      color(245, 158, 11),
      color(168, 85, 247)
    ];
    this.c = random(palette);

    this.rotation = random(TWO_PI);
    this.rotationSpeed = random(-0.2, 0.2);
    this.gravity = random(0.2, 0.35);
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += this.gravity;
    this.rotation += this.rotationSpeed;
  }

  draw() {
    push();
    translate(this.x, this.y);
    rotate(this.rotation);
    fill(this.c);
    noStroke();
    rect(-this.w / 2, -this.h / 2, this.w, this.h);
    pop();
  }

  isOffScreen() {
    return this.y > height + 20;
  }
}
