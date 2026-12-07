let phrase = "I just need a little...";
let fragments = [
  "I JUST", "I just", "just need", "need a little",
  "a little…", "little—", "I need...", phrase
];

let scenes = [
  {
    title: "The Group Discussion",
    story: "Someone in a group discussion has an idea and is still finding the words. Across the table, someone is already opening the next slide.",
    reply: "I thought the conversation had moved on. When you waited, I got to finish my thought.",
    insight: "A pause can give an unfinished thought room to become an idea."
  },
  {
    title: "The Dinner Table",
    story: "At dinner, someone is about to tell their family they might change their major. Before they can finish, their family starts talking about the future they have planned for them.",
    reply: "I’d been practicing how to say this. When you listened, I could tell you what I wanted for myself.",
    insight: "Listening gives someone room to describe a future of their own."
  },
  {
    title: "The Voice Message",
    story: "Late at night, a friend sends you a voice message. They say it’s been a hard day, then go quiet. Your phone suggests a reply while the message is still playing.",
    reply: "I was quiet for a while there. I still had something to say. I’m glad you stayed.",
    insight: "Silence can be part of what someone is trying to tell you."
  },
  {
    title: "The Video Call",
    story: "In an online meeting, someone pauses to find a word in their second language. Another person thinks the call has frozen and takes over.",
    reply: "My connection was fine. I was looking for a word. With another moment, I found it.",
    insight: "Giving someone time can make room for a voice the conversation would otherwise miss."
  },
  {
    title: "The Kitchen Call",
    story: "Your grandmother calls to ask about a phone setting she already knows how to use. After you explain it, she stays on the line. A moment later, she says she hasn’t spoken to anyone all day.",
    reply: "The phone’s fine now. I wanted to hear your voice, and I’m glad you stayed to hear mine.",
    insight: "Sometimes a small request is someone’s way of reaching out."
  }
];

let openings = [
  { x: 82, y: 174 },
  { x: 391, y: 298 },
  { x: 143, y: 438 }
];

let echoes = [];
let batchSizes = [26, 52, 96];
let clickCount = 0;
let phraseWidth;

let openingWait = 30000;
let echoWait = 10000;
let fadeTime = 350;
let fragmentDelay = 9;
let transitionTime = 700;

let openingChoice = -1;
let listeningEcho = null;
let listenStart = 0;
let swarmStart = 0;
let swarmReady = 0;

let page = "opening";
let nextPage = "";
let transitionStart = 0;
let fadeInStart = -1;

let scene = null;
let answer = "";

function setup() {
  createCanvas(800, 600);
  textFont("Georgia");
  textStyle(ITALIC);
  textSize(33);
  phraseWidth = textWidth(phrase);
}

function draw() {
  background(247, 242, 232);

  let now = millis();
  let opacity = 1;

  // Fade out the current page, then fade in the next page.
  if (nextPage !== "") {
    opacity = 1 - constrain((now - transitionStart) / transitionTime, 0, 1);

    if (opacity === 0) {
      page = nextPage;
      nextPage = "";
      fadeInStart = now;
    }
  }

  if (fadeInStart !== -1) {
    opacity = constrain((now - fadeInStart) / transitionTime, 0, 1);
  }

  push();
  drawingContext.globalAlpha = opacity;

  if (page === "opening") {
    drawOpening(now);
  } else if (page === "story") {
    drawStory();
  } else {
    drawEnding();
  }

  pop();
}

function changePage(destination, now) {
  nextPage = destination;
  transitionStart = now;
  fadeInStart = -1;
}

function drawOpening(now) {
  noStroke();
  fill(36, 40, 51);
  textFont("Georgia");
  textStyle(ITALIC);
  textSize(27);
  text("Can You Hear Me?", 40, 55);

  if (clickCount === 0 && nextPage === "") {
    let hovered = -1;

    for (let i = 0; i < openings.length; i++) {
      let p = openings[i];

      if (
        mouseX >= p.x && mouseX <= p.x + phraseWidth &&
        mouseY >= p.y - 33 && mouseY <= p.y + 10
      ) {
        hovered = i;
      }
    }

    if (hovered !== openingChoice) {
      openingChoice = hovered;
      listenStart = now;
    }
  }

  let progress = 0;
  if (openingChoice !== -1) {
    progress = constrain((now - listenStart) / openingWait, 0, 1);
  }

  textSize(33);

  for (let i = 0; i < openings.length; i++) {
    let p = openings[i];
    noStroke();

    if (i === openingChoice) {
      drawListeningText(phrase, p.x, p.y, phraseWidth, p.y + 13, progress);
    } else {
      fill(36, 40, 51, 255 - 210 * progress);
      text(phrase, p.x, p.y);
    }
  }

  if (openingChoice !== -1 && progress >= 1 && nextPage === "") {
    scene = scenes[openingChoice];
    changePage("story", now);
  }

  drawEchoes(now);

  noStroke();
  fill(97, 90, 87);
  textFont("Arial");
  textStyle(NORMAL);
  textSize(12);

  if (clickCount === 0) {
    text("Click to interrupt, or rest on a sentence to listen.", 40, 565);
  } else if (clickCount < 3) {
    text("Click to interrupt. " + clickCount + " / 3", 40, 565);
  } else if (now >= swarmReady) {
    text("Move to a fragment and rest there to listen.", 40, 565);
  }
}

function mousePressed() {
  if (
    page !== "opening" || nextPage !== "" ||
    mouseX < 0 || mouseX >= width ||
    mouseY < 0 || mouseY >= height
  ) {
    return;
  }

  openingChoice = -1;
  listeningEcho = null;

  if (clickCount === 3) {
    return;
  }

  let now = millis();
  let count = batchSizes[clickCount];
  clickCount++;

  if (clickCount === 3) {
    swarmStart = now;
    swarmReady = now + (count - 1) * fragmentDelay + fadeTime;
  }

  for (let i = 0; i < count; i++) {
    let x = random(55, width - 55);
    let y = random(95, height - 90);

    if (clickCount > 1 && i < count / 2) {
      let p = random(openings);
      x = p.x + random(0, phraseWidth);
      y = p.y + random(-35, 12);
    }

    echoes.push(new Echo(x, y, now + i * fragmentDelay));
  }
}

function mouseMoved() {
  let now = millis();

  if (
    page !== "opening" || nextPage !== "" ||
    clickCount < 3 || now < swarmReady
  ) {
    return;
  }

  if (listeningEcho !== null && listeningEcho.isMouseOver()) {
    return;
  }

  listeningEcho = null;

  for (let i = echoes.length - 1; i >= 0; i--) {
    if (echoes[i].isMouseOver()) {
      listeningEcho = echoes[i];
      listenStart = now;
      break;
    }
  }
}

function drawEchoes(now) {
  if (
    nextPage === "" &&
    listeningEcho !== null && !listeningEcho.isMouseOver()
  ) {
    listeningEcho = null;
  }

  let progress = 0;
  if (listeningEcho !== null) {
    progress = constrain((now - listenStart) / echoWait, 0, 1);
  }

  for (let i = 0; i < echoes.length; i++) {
    let echo = echoes[i];

    if (echo !== listeningEcho) {
      echo.move(now);
      echo.display(now, 1 - 0.65 * progress);
    }
  }

  if (listeningEcho !== null) {
    listeningEcho.display(now, 1, progress);

    if (progress >= 1 && nextPage === "") {
      scene = listeningEcho.scene;
      changePage("story", now);
    }
  }
}

function drawListeningText(words, x, y, w, lineY, progress) {
  push();
  noStroke();

  // The longer the pause, the warmer and wider the glow.
  drawingContext.shadowColor = "rgba(225, 165, 65, 0.9)";
  drawingContext.shadowBlur = 30 * progress;
  fill(
    lerp(53, 115, progress),
    lerp(88, 71, progress),
    lerp(120, 26, progress)
  );
  text(words, x, y);
  pop();

  stroke(165, 105, 43);
  line(x, lineY, x + w * progress, lineY);
  noStroke();
}

function drawStory() {
  noStroke();
  textFont("Georgia");
  textStyle(ITALIC);
  textSize(36);
  fill(53, 88, 120);
  text(phrase, 80, 132);

  textFont("Arial");
  textStyle(NORMAL);
  textSize(14);
  fill(97, 90, 87);
  text(scene.title, 80, 175);

  textFont("Georgia");
  textSize(21);
  textLeading(29);
  fill(36, 40, 51);
  text(scene.story, 80, 194, 640, 145);

  fill(53, 88, 120);
  textSize(26);
  text("I just need a little", 80, 356);

  textSize(21);
  textLeading(25);
  text(answer, 80, 371, 640, 62);

  stroke(53, 88, 120);
  line(80, 429, 720, 429);

  noStroke();
  fill(97, 90, 87);
  textFont("Arial");
  textSize(12);
  text("Finish the sentence, then press Enter.", 80, 475);
}

function drawEnding() {
  noStroke();
  textAlign(CENTER, TOP);
  textFont("Georgia");
  textStyle(ITALIC);
  textSize(30);
  textLeading(38);
  fill(53, 88, 120);
  text("I just need a little " + answer.trim(), 100, 145, 600, 90);

  textStyle(NORMAL);
  textSize(23);
  textLeading(31);
  fill(36, 40, 51);
  text("“" + scene.reply + "”", 120, 258, 560, 105);

  textStyle(ITALIC);
  textSize(19);
  textLeading(27);
  fill(115, 71, 26);
  text(scene.insight, 130, 385, 540, 90);

  textFont("Arial");
  textStyle(NORMAL);
  textSize(12);
  fill(97, 90, 87);
  text("Esc to start again.", width / 2, 540);
}

function keyTyped() {
  if (
    page === "story" && nextPage === "" &&
    key.length === 1 && answer.length < 40
  ) {
    answer += key;
    return false;
  }
}

function keyPressed(event) {
  if (event.key === "Escape") {
    page = "opening";
    nextPage = "";
    fadeInStart = -1;
    openingChoice = -1;
    listeningEcho = null;
    clickCount = 0;
    echoes = [];
    scene = null;
    answer = "";
    return false;
  }

  if (page !== "story" || nextPage !== "") {
    return;
  }

  if (event.key === "Enter" && answer.trim().length > 0) {
    changePage("ending", millis());
    return false;
  }

  if (event.key === "Backspace" || event.key === "Delete") {
    answer = answer.substring(0, answer.length - 1);
    return false;
  }
}

class Echo {
  constructor(x, y, appearTime) {
    this.x = x;
    this.y = y;
    this.drawX = x;
    this.drawY = y;
    this.appearTime = appearTime;

    this.words = random(fragments);
    this.scene = random(scenes);
    this.size = random(17, 48);
    this.angle = random(-0.35, 0.35);
    this.speed = random(0.7, 1.8);
    this.direction = random(TWO_PI);

    push();
    textFont("Georgia");
    textStyle(ITALIC);
    textSize(this.size);
    this.w = textWidth(this.words);
    pop();
  }

  move(now) {
    let fade = constrain((now - this.appearTime) / fadeTime, 0, 1);
    this.drawX = this.x;
    this.drawY = this.y + (1 - fade) * 14;

    if (clickCount === 3) {
      let seconds = (now - swarmStart) / 1000;
      let drift = seconds * this.speed + this.direction;
      let motion = constrain(seconds / 0.8, 0, 1);

      this.drawX += motion * (70 * sin(drift) + 30 * sin(seconds * 1.5));
      this.drawY += motion * (37 * cos(drift) + 16 * cos(seconds * 1.5));
    }
  }

  isMouseOver() {
    let dx = mouseX - this.drawX;
    let dy = mouseY - this.drawY;
    let localX = dx * cos(this.angle) + dy * sin(this.angle);
    let localY = -dx * sin(this.angle) + dy * cos(this.angle);

    return (
      mouseX >= 0 && mouseX < width &&
      mouseY >= 0 && mouseY < height &&
      abs(localX) <= this.w / 2 + 8 &&
      abs(localY) <= this.size / 2 + 6
    );
  }

  display(now, opacity, progress = 0) {
    let fade = constrain((now - this.appearTime) / fadeTime, 0, 1);

    if (fade === 0) {
      return;
    }

    push();
    translate(this.drawX, this.drawY);
    rotate(this.angle);
    textFont("Georgia");
    textStyle(ITALIC);
    textSize(this.size);
    noStroke();

    if (this === listeningEcho) {
      fill(247, 242, 232);
      rect(-this.w / 2 - 8, -this.size / 2 - 6, this.w + 16, this.size + 12);

      textAlign(LEFT, CENTER);
      drawListeningText(
        this.words, -this.w / 2, 0,
        this.w, this.size / 2 + 3, progress
      );
    } else {
      textAlign(CENTER, CENTER);
      fill(114, 36, 48, 255 * fade * opacity);
      text(this.words, 0, 0);
    }

    pop();
  }
}