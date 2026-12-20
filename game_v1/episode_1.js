<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>DOM Physics Prototype</title>
  <link rel="stylesheet" href="style.css">
  <style>
    p {
      position: absolute;
      padding: 12px;
      background: white;
      border-radius: 6px;
      min-width: 120px;
      font-family: sans-serif;
      cursor: text;
      user-select: text;
    }

    /* The KAPLAY mouse sprite replaces the real cursor (restored on game over) */
    * { cursor: none !important; }
    html.game-over * { cursor: auto !important; }

    /* Transparent, click-through KAPLAY canvas over the whole page.
       !important so it wins over any inline size KAPLAY sets. */
    #game {
      position: fixed !important;
      inset: 0;
      width: 100vw !important;
      height: 100vh !important;
      pointer-events: none;
      z-index: 9999;
    }

    #hud {
      position: fixed;
      top: 12px;
      left: 16px;
      z-index: 10000;
      display: flex;
      gap: 6px;
      font-size: 32px;
      line-height: 1;
      pointer-events: none;
    }
    .heart { color: #ff4d6d; transition: color 0.2s; }
    .heart.lost { color: #3a3a3a; }
    .heart.just-lost { animation: heart-pop 0.4s ease-out; }
    @keyframes heart-pop {
      0%   { transform: scale(1.6) rotate(-12deg); color: #fff; }
      100% { transform: scale(1)   rotate(0);      color: #3a3a3a; }
    }

    #game-over {
      position: fixed;
      inset: 0;
      z-index: 10001;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 16px;
      background: rgba(0, 0, 0, 0.6);
      color: #fff;
      font-family: "Press Start 2P", monospace, sans-serif;
      text-align: center;
    }
    #game-over[hidden] { display: none; }
    #game-over button {
      padding: 10px 18px;
      font: inherit;
      font-size: 14px;
      border: 0;
      border-radius: 8px;
      background: #3d5a80;
      color: #fff;
    }
  </style>
</head>
<body>

<p id="block" contenteditable="true">Edit me</p>
<!-- <img id="cursor" src="../assets/gamecursor.png" /> -->

<canvas id="game"></canvas>
<div id="hud" data-no-platform aria-label="Lives"></div>
<div id="game-over" data-no-platform hidden>
  <h2>Your mouse is dead.</h2>
  <button id="retry" type="button">Try again</button>
</div>

<script src="https://cdn.jsdelivr.net/npm/matter-js@0.19.0/build/matter.min.js"></script>
<script src="episode_1.js"></script>
<script src="https://unpkg.com/kaplay@3001.0.19/dist/kaplay.js"></script>
<script src="game.js"></script>

</body>
</html>