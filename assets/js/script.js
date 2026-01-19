// JavaScript for an 80s newspaper would be very minimal, if any.
// We'll keep a simple event logger to simulate basic interaction.

const newspaperContainer = document.getElementById("newspaper-app");
const tabSection = document.getElementById("profile-tabs");
const tabButtons = tabSection
  ? tabSection.querySelectorAll(".tab-section__tab")
  : [];
const tabPanes = tabSection
  ? tabSection.querySelectorAll(".tab-section__pane")
  : [];

// Simulate a "click analytics" log, common even in rudimentary systems.
newspaperContainer.addEventListener("click", (event) => {
  // Only log clicks on actual links or specific interactive elements
  if (event.target.tagName === "A" || event.target.closest(".mini-story")) {
    console.log(
      `[80s INTERACTION LOG] User clicked on: "${event.target.textContent.trim()}" at ${new Date().toLocaleTimeString()}`
    );
    // In a real 80s system, this might log to a server or a local file.
  }
});

// A simple onload message for the console to indicate the "site" is ready.
function setActiveTab(name) {
  tabButtons.forEach((b) => {
    const active = b.dataset.tab === name;
    b.classList.toggle("is-active", active);
    b.setAttribute("aria-selected", active ? "true" : "false");
  });
  tabPanes.forEach((p) => {
    const active = p.dataset.pane === name;
    p.classList.toggle("is-active", active);
  });
}

function initTabs() {
  if (!tabSection) return;
  tabButtons.forEach((b) => {
    b.addEventListener("click", () => setActiveTab(b.dataset.tab));
  });
  const initial = tabSection.querySelector(".tab-section__tab.is-active");
  setActiveTab(
    initial
      ? initial.dataset.tab
      : tabButtons[0]
      ? tabButtons[0].dataset.tab
      : "developer"
  );
}

window.onload = function () {
  console.log("THE GATEWAY GAZETTE - 1985 EDITION - LOADED");
  console.log("Welcome, digital reader!");
  console.log("-----------------------------------------");
  console.log(
    "Remember: Computer networks are for serious business and scholarly pursuits."
  );
  initTabs();
};
