// Edit these three values to update the public tracker. All amounts are USD.
const funding = {
  received: 23, // Cash contributions + estimated value of donated equipment
  goal: 430,
  updated: "2026-12-16"
};

(() => {
  const { received, goal, updated } = funding;
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2, minimumFractionDigits: 0 });
  if (Number.isFinite(received) && received >= 0 && Number.isFinite(goal) && goal > 0) {
    const percent = received / goal * 100;
    document.getElementById("funding-total").textContent = money.format(received);
    document.getElementById("funding-goal").textContent = money.format(goal);
    document.getElementById("funding-percent").textContent = percent.toFixed(1) + "% of goal";
    document.getElementById("funding-remaining").textContent = money.format(Math.max(0, goal - received)) + " remaining";
    const track = document.querySelector(".funding-track");
    track.setAttribute("aria-valuenow", Math.min(100, percent).toFixed(1));
    track.setAttribute("aria-valuetext", money.format(received) + " of " + money.format(goal));
    document.getElementById("funding-fill").style.width = Math.min(100, percent) + "%";
    document.getElementById("funding-values").hidden = false;
    document.getElementById("funding-unavailable").hidden = true;
    const date = new Date(updated + "T12:00:00Z");
    if (!Number.isNaN(date.getTime())) document.getElementById("funding-date").textContent = "Last updated " + new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(date);
  }
  const link = document.getElementById("support-donate");
  const dialog = document.getElementById("donate-dialog");
  const frame = document.getElementById("donate-frame");
  if (typeof dialog.showModal === "function") {
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (!frame.hasAttribute("src")) frame.src = "https://ko-fi.com/kairodevice/?hidefeed=true&widget=true&embed=true";
      dialog.showModal();
    });
    document.getElementById("close-donate").addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => link.focus());
  }
})();
