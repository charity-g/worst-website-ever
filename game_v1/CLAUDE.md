## Project Overview
Browser-based game

Project: A modular, episode based web game that is lightweight, does not import unnecessary libraries, meant to be iterated on quickly by vibe-coding tools. It is an interactive game where assets and game controls teaches various things about technology and software concepts. 

Project Purpose: To improve technical literacy in non-technical people at a level where they understand the underlying systems that govern your computer

DO NOT import heavy libraries. DO NOT USE NEXT.JS or any frameworks that are highly opinionated.

Modular episodes so they dont interfere with other peices



- `game.js` includes logic across the game
- `episode_x` .html, .js, .css includes logic for one game

Mouse damage: 
For rules that depend on conditions, define window.damageRule in that episode's script. For example, to make gameobj2 hurt only while it's moving fast, add this to episode_1.js:

js
window.damageRule = (el) => {
  if (el.id !== "gameobj2") return; // everything else uses data-damage
  const pair = selectablePairs.find((p) => p.el === el);
  return pair && pair.body.speed > 3 ? 1 : 0;
};