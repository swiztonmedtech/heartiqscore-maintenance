// Change this for each maintenance window: it drives both the "back by" text and the countdown.
// endsAt needs its UTC offset (+05:30 for IST) so every visitor counts down to the same instant.
const MAINTENANCE = {
    endsAt: "2026-12-13T02:00:00+05:30",
    timeZone: "Asia/Kolkata",
    timeZoneLabel: "IST",
};

const themeToggle = document.querySelector(".theme-toggle");
const toggleLabel = document.querySelector(".theme-toggle__label");
const savedTheme = localStorage.getItem("theme");

const applyThemeState = (isDark) => {
    if (isDark) {
        document.documentElement.setAttribute("data-theme", "dark");
        themeToggle.setAttribute("aria-pressed", "true");
        toggleLabel.textContent = "LIGHT";
    } else {
        document.documentElement.removeAttribute("data-theme");
        themeToggle.setAttribute("aria-pressed", "false");
        toggleLabel.textContent = "DARK";
    }
};

if (savedTheme === "dark") {
    applyThemeState(true);
} else {
    applyThemeState(false);
}

// Keeps the copyright range current without a yearly redeploy; the HTML holds a static fallback
const copyrightStartYear = 2025;
const currentYear = new Date().getFullYear();
document.querySelector(".copyright-years").textContent =
    currentYear > copyrightStartYear ? `${copyrightStartYear} \u2013 ${currentYear}` : `${copyrightStartYear}`;

const countdown = document.querySelector(".countdown");
const backTime = document.querySelector(".back-time");
const backAt = Date.parse(MAINTENANCE.endsAt);

const pad = (value) => String(value).padStart(2, "0");

const formatRemaining = (ms) => {
    const totalSeconds = Math.ceil(ms / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const time = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    return days > 0 ? `${pad(days)}:${time}` : time;
};

if (!Number.isNaN(backAt)) {
    // Formatted in the configured zone, not the visitor's, so "02:00 AM IST" reads the same everywhere
    const backTimeText = new Intl.DateTimeFormat("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: MAINTENANCE.timeZone,
    }).format(backAt);
    backTime.textContent = `${backTimeText} ${MAINTENANCE.timeZoneLabel}`;
    backTime.setAttribute("datetime", MAINTENANCE.endsAt);
    // Returns false once the deadline has passed, so the caller knows to stop ticking
    const renderCountdown = () => {
        const remaining = backAt - Date.now();
        if (remaining <= 0) {
            // A "back by" time already in the past reads as a broken promise, so drop it
            document.querySelector(".subtitle__back-by").hidden = true;
            countdown.classList.add("countdown--done");
            countdown.textContent = "We'll be back any moment now.";
            return false;
        }
        countdown.textContent = formatRemaining(remaining);
        return true;
    };

    countdown.hidden = false;
    if (renderCountdown()) {
        const timerId = setInterval(() => {
            if (!renderCountdown()) {
                clearInterval(timerId);
            }
        }, 1000);
    }
}

themeToggle.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    applyThemeState(!isDark);
    localStorage.setItem("theme", !isDark ? "dark" : "light");
});
