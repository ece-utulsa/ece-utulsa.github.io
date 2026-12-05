/* Live US Central Time clock for the OBS stream cards.
   Fills #clock (h:mm:ss + AM/PM) and #date (date and CST/CDT). */

/* ═══ CONSTANTS ═══ */
const TIME_ZONE = "America/Chicago";   // US Central (handles CST/CDT)
const MS_PER_SECOND = 1000;            // ms

const timeFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE, hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true
});
const dateFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE, weekday: "long", month: "long", day: "numeric", year: "numeric"
});
const zoneFmt = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, timeZoneName: "short" });

/* ═══ CLOCK ═══ */
/** Render the current Central time, then schedule the next tick on the next whole second. */
function tick() {
  const now = new Date();
  let hms = "", ampm = "";
  for (const p of timeFmt.formatToParts(now)) {
    if (p.type === "dayPeriod") ampm = p.value;
    else if (p.type !== "literal" || p.value === ":") hms += p.value;
  }
  const clock = document.getElementById("clock");
  clock.textContent = hms;
  const ap = document.createElement("span");
  ap.className = "ampm";
  ap.textContent = ampm;
  clock.appendChild(ap);

  const zone = zoneFmt.formatToParts(now).find(p => p.type === "timeZoneName");
  document.getElementById("date").textContent =
    dateFmt.format(now) + "  ·  Central Time (" + (zone ? zone.value : "CT") + ")";

  setTimeout(tick, MS_PER_SECOND - (Date.now() % MS_PER_SECOND));
}

tick();
