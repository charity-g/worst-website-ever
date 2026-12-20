<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>DOM Physics Prototype</title>
  <link rel="stylesheet" href="style.css">
  <style>
    .p_block {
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
    html.game-over *, html.menu-open * { cursor: auto !important; }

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

    #deaths {
      position: fixed;
      top: 56px;
      left: 16px;
      z-index: 10000;
      font-family: "Press Start 2P", monospace, sans-serif;
      font-size: 12px;
      color: #c8d4e0;
      pointer-events: none;
    }

    /* z-index sits above the game-over overlay so the menu is always reachable */
    #settings-btn {
      position: fixed;
      top: 12px;
      right: 16px;
      z-index: 10002;
      width: 40px;
      height: 40px;
      font-size: 22px;
      line-height: 1;
      border: 0;
      border-radius: 8px;
      background: #3d5a80;
      color: #fff;
    }
    #settings-btn:hover { background: #4a6f9a; }

    #settings-panel {
      position: fixed;
      top: 60px;
      right: 16px;
      z-index: 10003;
      width: 220px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 14px;
      border-radius: 8px;
      background: #1c1c1c;
      border: 1px solid #333;
      color: #eaeaea;
      font-family: system-ui, sans-serif;
      font-size: 14px;
    }
    #settings-panel[hidden] { display: none; }
    #settings-panel p {
      /* undo the page-wide absolute-positioned <p> look */
      position: static;
      margin: 0;
      padding: 0;
      min-width: 0;
      background: none;
      color: #9aa5b1;
      font-size: 12px;
    }
    #settings-panel button {
      padding: 9px 12px;
      font: inherit;
      border: 0;
      border-radius: 6px;
      background: #3d5a80;
      color: #fff;
    }
    #settings-panel button:hover { background: #4a6f9a; }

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

<!-- <p id="block" class="p_block" contenteditable="true">Edit Me</p> -->
<!-- <flex box></flex> -->
<p class="p_block">Breakable</p>

<!-- <img id="cursor" src="../assets/gamecursor_1.png" /> -->


<canvas id="game"></canvas>
<div id="hud" data-no-platform aria-label="Lives"></div>
<div id="deaths" data-no-platform></div>

<button id="settings-btn" data-no-platform type="button" aria-label="Settings" aria-expanded="false">&#9881;</button>
<div id="settings-panel" data-no-platform hidden>
  <button id="settings-resume" type="button">Resume</button>
  <button id="settings-exit" type="button">Save &amp; exit to home</button>
  <p>Progress also saves automatically.</p>
</div>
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