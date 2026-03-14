console.clear();

// ----------------------------------------------
// Do not modify
// ----------------------------------------------

let canvas = document.getElementById("game");
let context2d = canvas.getContext("2d");
let pacman_model = null;
let snack_pellets = null;
let time_index = 0;
let key = "null";
let radius = 20;
let speed = 5;
let score = 0;
let hiScore = 0;
let paused = true;
let x_pacman = 0;
let y_pacman = 0;

// Timer & game state
let timeLeft = 30;
let gameOver = false;
let timerInterval = null;


function hypotenuse( a, b ) {
  return Math.sqrt( Math.pow( a, 2 ) + Math.pow( b, 2 ) );
}

function createSnackPellets() {
  let index = 0;
  let dot_radius = 3;
  let space = 25;
  let path = null;
  for ( let y_dot = space; y_dot < canvas.height; y_dot += space ) {
    for ( let x_dot = space; x_dot < canvas.width; x_dot += space ) {
      if ( hypotenuse( ( x_dot - canvas.width/2 ), ( y_dot - canvas.height/2 ) ) > ( radius + space/2 ) ) {
        path = new Path2D();
        path.arc( x_dot, y_dot, dot_radius, 0, 2*Math.PI );
        snack_pellets[index++] = { x: x_dot, y: y_dot, circle: path };
      }
    }
  }
}

function createModel() {
  pacman_model[0] = new Path2D();
  pacman_model[0].moveTo( 0, 0 );
  pacman_model[0].arc( 0, 0, radius, 0, 2*Math.PI );
  pacman_model[0].lineTo( 0, 0 );

  pacman_model[1] = new Path2D();
  pacman_model[1].moveTo( 0, 0 );
  pacman_model[1].lineTo( radius*Math.cos( 25*Math.PI)/180, radius*Math.sin( 25*Math.PI)/180 );
  pacman_model[1].arc( 0, 0, radius, 25*Math.PI/180, -25*Math.PI/180 );
  pacman_model[1].lineTo( 0, 0 );

  pacman_model[2] = new Path2D();
  pacman_model[2].moveTo( 0, 0 );
  pacman_model[2].lineTo( radius*Math.cos( 45*Math.PI/180), radius*Math.sin( 45*Math.PI/180) );
  pacman_model[2].arc( 0, 0, radius, 45*Math.PI/180, -45*Math.PI/180 );
  pacman_model[2].lineTo( 0, 0 );

  pacman_model[3] = pacman_model[1];
}

// ── Timer helpers ─────────────────────────────────

function startTimer() {
  if ( timerInterval ) clearInterval( timerInterval );
  timerInterval = setInterval( () => {
    if ( paused || gameOver ) return;
    timeLeft--;
    updateTimerDisplay();
    if ( timeLeft <= 0 ) {
      timeLeft = 0;
      triggerGameOver();
    }
  }, 1000 );
}

function updateTimerDisplay() {
  const el = document.getElementById("timer");
  if ( !el ) return;
  el.innerText = timeLeft;
  if ( timeLeft <= 10 ) {
    el.classList.add("timer-urgent");
  } else {
    el.classList.remove("timer-urgent");
  }
}

function triggerGameOver() {
  gameOver = true;
  paused = true;

  if ( score > hiScore ) {
    hiScore = score;
    const hi = document.getElementById("hi-score");
    if ( hi ) hi.innerText = hiScore;
  }

  const screenInner = document.querySelector(".screen-inner");
  const existing = document.getElementById("game-over-overlay");
  if ( existing ) existing.remove();

  const overlay = document.createElement("div");
  overlay.id = "game-over-overlay";
  overlay.className = "game-over-overlay";

  const reason = ( snack_pellets.length === 0 ) ? "YOU ATE EVERYTHING!" : "TIME'S UP!";

  overlay.innerHTML = `
    <div class="game-over-title">GAME OVER</div>
    <div class="game-over-score">${reason}</div>
    <div class="game-over-score">FINAL SCORE: ${score}</div>
    <div class="game-over-sub">PRESS S TO RESTART</div>
  `;

  screenInner.appendChild( overlay );
}

// ----------------------------------------------
// Task 1
// ----------------------------------------------

function startGame() {
  x_pacman = canvas.width / 2;
  y_pacman = canvas.height / 2;
  time_index = 0;
  score = 0;
  pacman_model = new Array();
  snack_pellets = new Array();
  key = "ArrowRight";
  paused = true;
  gameOver = false;
  timeLeft = 30;

  const existing = document.getElementById("game-over-overlay");
  if ( existing ) existing.remove();

  const timerEl = document.getElementById("timer");
  if ( timerEl ) {
    timerEl.innerText = 30;
    timerEl.classList.remove("timer-urgent");
  }

  createModel();
  createSnackPellets();
  startTimer();
}

// ----------------------------------------------
// Task 2
// ----------------------------------------------

document.addEventListener( "keyup", keyEvent );

function keyEvent( event ) {
  if ( event.key === " " && !gameOver ) {
    paused = !paused;
  } else if ( !paused && !gameOver ) {
    key = event.key;
  }
  if ( event.key === "s" ) {
    startGame();
  }
}

// ----------------------------------------------
// Task 3
// ----------------------------------------------

function draw() {
  if ( gameOver ) return;

  document.getElementById("score").innerText = score;

  if ( score > hiScore ) {
    hiScore = score;
    const hi = document.getElementById("hi-score");
    if ( hi ) hi.innerText = hiScore;
  }

  const dotsEl = document.getElementById("dots-left");
  if ( dotsEl ) dotsEl.innerText = snack_pellets.length;

  context2d.clearRect( 0, 0, canvas.width, canvas.height );

  context2d.fillStyle = "#000510";
  context2d.fillRect( 0, 0, canvas.width, canvas.height );

  let vignette = context2d.createRadialGradient(
    canvas.width/2, canvas.height/2, canvas.height * 0.2,
    canvas.width/2, canvas.height/2, canvas.height * 0.85
  );
  vignette.addColorStop( 0, "rgba(0,0,0,0)" );
  vignette.addColorStop( 1, "rgba(0,0,0,0.55)" );
  context2d.fillStyle = vignette;
  context2d.fillRect( 0, 0, canvas.width, canvas.height );

  context2d.save();
  for ( let i = snack_pellets.length - 1; i >= 0; i-- ) {
    let dist = hypotenuse(
      ( snack_pellets[i].x - x_pacman ),
      ( snack_pellets[i].y - y_pacman )
    );
    if ( dist > radius / 2 ) {
      context2d.fillStyle = "rgba(0,212,255,0.18)";
      context2d.shadowColor = "#00d4ff";
      context2d.shadowBlur = 10;
      context2d.fill( snack_pellets[i].circle );
      context2d.fillStyle = "#ffffff";
      context2d.shadowBlur = 4;
      context2d.fill( snack_pellets[i].circle );
    } else {
      snack_pellets.splice( i, 1 );
      score += 10;
      if ( snack_pellets.length === 0 ) {
        triggerGameOver();
        return;
      }
    }
  }
  context2d.restore();

  x_pacman = Math.max( Math.min( x_pacman, canvas.width  - radius ), radius );
  y_pacman = Math.max( Math.min( y_pacman, canvas.height - radius ), radius );

  context2d.save();
  context2d.translate( x_pacman, y_pacman );

  if ( key == "ArrowUp" ) {
    context2d.rotate( -Math.PI/2 );
    if ( !paused ) y_pacman -= speed;
  } else if ( key == "ArrowDown" ) {
    context2d.rotate( Math.PI/2 );
    if ( !paused ) y_pacman += speed;
  } else if ( key == "ArrowLeft" ) {
    context2d.scale( -1, 1 );
    if ( !paused ) x_pacman -= speed;
  } else if ( key == "ArrowRight" ) {
    if ( !paused ) x_pacman += speed;
  }

  context2d.shadowColor = "#ffe000";
  context2d.shadowBlur = 18;
  context2d.fillStyle = "#ffe000";
  context2d.fill( pacman_model[time_index] );

  context2d.shadowBlur = 6;
  context2d.fillStyle = "#fff7a0";
  context2d.fill( pacman_model[time_index] );

  context2d.shadowBlur = 0;
  context2d.strokeStyle = "rgba(255,180,0,0.5)";
  context2d.lineWidth = 1.5;
  context2d.stroke( pacman_model[time_index] );

  context2d.restore();

  time_index = ( time_index + 1 ) % 4;
}

// ----------------------------------------------
// Task 4
// ----------------------------------------------

startGame();
setInterval( draw, 100 );
