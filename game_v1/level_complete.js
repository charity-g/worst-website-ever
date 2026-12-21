const LEVEL_SELECT_URL = "level_select_screen.html";

function showLevelSelectButton() {
  if (document.getElementById("level-select-btn")) return; // already shown

  const btn = document.createElement("button");
  btn.id = "level-select-btn";
  btn.type = "button";
  btn.textContent = "Level complete! Choose next level \u2192";
  btn.dataset.noPlatform = ""; // so it doesn't hurt the cursor
  Object.assign(btn.style, {
    position: "fixed",
    left: "50%",
    bottom: "40px",
    transform: "translateX(-50%)",
    zIndex: "10000",
    padding: "12px 20px",
    border: "0",
    borderRadius: "8px",
    background: "#3d5a80",
    color: "#fff",
    font: "600 16px system-ui, sans-serif",
  });
  btn.addEventListener("click", () => {
    saveGame();
    window.location.href = LEVEL_SELECT_URL;
  });
  document.body.appendChild(btn);
}

window.completeEpisode = (id) => {
  setTimeout(showLevelSelectButton, 900); // let the break animation finish

  const done = window.completedEpisodes();
  if (done.includes(id)) return;
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify([...done, id]));
  } catch (e) {
    // storage unavailable: completion isn't remembered
  }
};

// Show the button again when returning to a finished episode
if (window.completedEpisodes().includes(document.body.dataset.episode)) {
  showLevelSelectButton();
}