- render in reverse to prevent ugly order

- abstract functions for applying physics and delayed physics on hover


- adding cursors

- adding assets

- making things modular

- considering how episodes progress on the timeline

- deploy how to deploy vanilla js css and html on github.io free site? or on itch.io 


i'm trying to add KAPLAY to make this a mouse platformer game, as in, the plaform runs at the user's mouse, and the user must manouever the mouse around. The platform instead of being traditional objects, are website elements, such as H1 tags, p tags etc. 

- is adding KAPLAY the best library to do so? 
- how to I maintain player mouse state, ie: number of hearts, and how can i show the player's mouse breaking as the player bups into objects and loses hearts  



Title page:
- 
- NOT MOBILE compatible becuase requires a mouse. On mobile, it would have to be adjusted to simulate a mouse click.

First ep - tutorial
- 

Second episode:
- old website where website appears to be scrolling vertically instead of horizontally (but really the platform objects are just moving from bottom of the page up to the top of the page)
- basically old website

=> after you pass a certain level, you get stopped in the "vertical scroll"


Add these as checkpoints:
If gameobj1 is already broken in your browser, it won't count as completed. Reset it in the console and reload:

js
localStorage.removeItem("worstWebsite.episode1.world");

To check progress on your home page, which doesn't load game.js, use this in home.js:

js
const done = JSON.parse(localStorage.getItem("worstWebsite.completed") || "[]");
if (done.includes("episode_1")) { /* e.g. unlock the episode 2 button */ }


- add sound effects.

- add pip 

