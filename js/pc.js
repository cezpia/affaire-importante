/* =========================================
   PARTIE 2 : FAUX OS DU PC DE LILITH
========================================= */

// Mot de passe du site (écrit dans secret_FINAL_V8.txt)
const SITE_PASSWORD = "ronron";

const pcOs = document.getElementById("pcOs");
const osDesktop = document.getElementById("osDesktop");
const osIcons = document.getElementById("osIcons");
const osTasks = document.getElementById("osTasks");
const osClock = document.getElementById("osClock");
const stepThreeScreen = document.getElementById("chapterOne");

const trashSecret = document.getElementById("trashSecret");
const trashStatus = document.getElementById("trashStatus");
const trashList = document.getElementById("trashList");
const restoreBtn = document.getElementById("restoreBtn");

const webPage = document.getElementById("webPage");
const browserAddr = document.getElementById("browserAddr");
const historyBtn = document.getElementById("historyBtn");
const historyPanel = document.getElementById("historyPanel");
const historyList = document.getElementById("historyList");
const navBack = document.getElementById("navBack");
const navHome = document.getElementById("navHome");

/* Historique du navigateur : le plus récent en premier.
   La dernière recherche concerne le lieu où Lilith est partie. */

const browserHistory = [
    {
        when: "Aujourd'hui 07:58",
        query: "parc aux pigeons",
        site: true
    },
    {
        when: "Aujourd'hui 06:30",
        query: "comment ignorer son humain",
        answer: "Aucun résultat. Ton humain te regarde peut-être déjà."
    },
    {
        when: "Hier 21:40",
        query: "canapé le plus moelleux",
        answer: "Résultat : le canapé du salon. Vérifie qu'il est toujours là."
    },
    {
        when: "Hier 21:03",
        query: "recette croquettes maison",
        answer: "0 recette trouvée. Les croquettes ne se fabriquent pas à la maison."
    }
];

const PAGE_ADDRESS = {
    home: "ronronle.chat",
    results: "ronronle.chat/recherche",
    gate: "parcauxpigeons.chat/espace-membre",
    ok: "parcauxpigeons.chat/espace-membre"
};

let secretRestored = false;
let trashItemSelected = false;
let dragging = null; // fenêtre en cours de déplacement
let selectedIcon = null;
let zTop = 10;
let openCount = 0;
let clockTimer = null;
let pageStack = [];
let currentPage = "home";

const windows = {};
const taskButtons = {};

document.querySelectorAll(".os-window").forEach(function(win) {
    windows[win.dataset.app] = win;
});

/* =========================================
   OUVERTURE DU PC / ÉTAPE 3
========================================= */

function openPC() {
    pcOs.hidden = false;

    updateClock();

    if (!clockTimer) {
        clockTimer = setInterval(updateClock, 30000);
    }

    showPage("home");
}

function openStepThree() {
    pcOs.hidden = true;

    stepThreeScreen.classList.add("visible");
    document.getElementById("chapterOneTitle").focus();
}

function updateClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");

    osClock.textContent = hh + ":" + mm;
}

/* =========================================
   FENÊTRES
========================================= */

function placeWindow(win) {
    const n = openCount % 6;
    openCount++;

    if (osDesktop.clientWidth < 600) {
        win.style.left = "8px";
        win.style.top = "8px";
    } else {
        win.style.left = (40 + n * 28) + "px";
        win.style.top = (24 + n * 24) + "px";
    }
}

function openApp(app) {
    const win = windows[app];

    if (!win) {
        return;
    }

    if (win.hidden) {
        win.hidden = false;
        placeWindow(win);
    }

    focusWindow(app);
    ensureTaskButton(app);
}

function focusWindow(app) {
    zTop++;
    windows[app].style.zIndex = zTop;
    setActiveTask(app);
}

function minimizeApp(app) {
    windows[app].hidden = true;
    setActiveTask(null);
}

function closeApp(app) {
    windows[app].hidden = true;
    removeTaskButton(app);
}

function ensureTaskButton(app) {
    if (taskButtons[app]) {
        return;
    }

    const button = document.createElement("button");
    button.type = "button";
    button.className = "os-task";
    button.textContent = windows[app].dataset.title;

    button.addEventListener("click", function() {
        const win = windows[app];

        if (win.hidden) {
            openApp(app);
        } else if (button.classList.contains("is-active")) {
            minimizeApp(app);
        } else {
            focusWindow(app);
        }
    });

    taskButtons[app] = button;
    osTasks.appendChild(button);
}

function removeTaskButton(app) {
    if (taskButtons[app]) {
        taskButtons[app].remove();
        delete taskButtons[app];
    }
}

function setActiveTask(app) {
    Object.keys(taskButtons).forEach(function(key) {
        taskButtons[key].classList.toggle("is-active", key === app);
    });
}

// Boutons et déplacement de chaque fenêtre

Object.keys(windows).forEach(function(app) {
    const win = windows[app];
    const titlebar = win.querySelector(".os-titlebar");

    win.addEventListener("pointerdown", function() {
        if (!win.hidden) {
            focusWindow(app);
        }
    });

    win.querySelector("[data-close]").addEventListener("click", function() {
        closeApp(app);
    });

    win.querySelector("[data-min]").addEventListener("click", function() {
        minimizeApp(app);
    });

    titlebar.addEventListener("pointerdown", function(event) {
        if (event.target.closest("button")) {
            return;
        }

        dragging = {
            win: win,
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            left: win.offsetLeft,
            top: win.offsetTop
        };

        titlebar.setPointerCapture(event.pointerId);
    });

    titlebar.addEventListener("pointermove", function(event) {
        if (!dragging || dragging.win !== win) {
            return;
        }

        const maxLeft = osDesktop.clientWidth - win.offsetWidth;
        const maxTop = osDesktop.clientHeight - win.offsetHeight;

        const left = dragging.left + (event.clientX - dragging.startX);
        const top = dragging.top + (event.clientY - dragging.startY);

        win.style.left = Math.max(0, Math.min(left, maxLeft)) + "px";
        win.style.top = Math.max(0, Math.min(top, maxTop)) + "px";
    });

    function endDrag() {
        dragging = null;
    }

    titlebar.addEventListener("pointerup", endDrag);
    titlebar.addEventListener("pointercancel", endDrag);
});

/* =========================================
   ICÔNES DU BUREAU
   Un clic (ou un tap) ouvre l'application.
========================================= */

function selectIcon(icon) {
    if (selectedIcon) {
        selectedIcon.classList.remove("is-selected");
    }

    selectedIcon = icon;

    if (icon) {
        icon.classList.add("is-selected");
    }
}

function bindIcon(icon) {
    // Un simple clic ouvre l'application
    icon.addEventListener("click", function() {
        selectIcon(icon);
        openApp(icon.dataset.app);
    });
}

osIcons.querySelectorAll(".os-icon").forEach(bindIcon);

osDesktop.addEventListener("click", function(event) {
    if (event.target === osDesktop) {
        selectIcon(null);
    }
});

/* =========================================
   CORBEILLE
========================================= */

trashSecret.addEventListener("click", function() {
    trashItemSelected = !trashItemSelected;
    trashSecret.classList.toggle("is-selected", trashItemSelected);
});

restoreBtn.addEventListener("click", function() {
    if (secretRestored) {
        trashStatus.textContent = "La corbeille est vide.";
        return;
    }

    if (!trashItemSelected) {
        trashStatus.textContent = "Sélectionne d'abord le fichier.";
        return;
    }

    restoreSecretFile();
});

function restoreSecretFile() {
    secretRestored = true;

    trashSecret.parentElement.remove();
    trashStatus.textContent = "Fichier restauré : il est revenu sur le bureau.";

    const icon = document.createElement("button");
    icon.type = "button";
    icon.className = "os-icon";
    icon.dataset.app = "note";
    icon.innerHTML =
        '<span class="os-icon-img" aria-hidden="true">📄</span>' +
        '<span class="os-icon-label">secret_FINAL_V8.txt</span>';

    osIcons.appendChild(icon);
    bindIcon(icon);
}

/* =========================================
   NAVIGATEUR
========================================= */

function showPage(name, data) {
    if (name !== currentPage) {
        pageStack.push(currentPage);
    }

    currentPage = name;
    browserAddr.textContent = PAGE_ADDRESS[name] || "";
    historyPanel.hidden = true;
    historyBtn.setAttribute("aria-expanded", "false");

    if (name === "home") {
        renderHome();
    } else if (name === "results") {
        renderResults(data);
    } else if (name === "gate") {
        renderGate();
    } else if (name === "ok") {
        renderSiteOk();
    }
}

function renderHome() {
    webPage.innerHTML =
        '<p class="search-logo">Ronronle</p>' +
        '<form class="search-form" id="searchForm">' +
        '<input id="searchInput" type="text" placeholder="Rechercher sur le web…" autocomplete="off">' +
        '<button class="popup-btn" type="submit">🔍</button>' +
        '</form>';
}

function renderResults(query) {
    const entry = findHistoryEntry(query);

    webPage.innerHTML = "";

    const title = document.createElement("p");
    title.textContent = "Résultats pour « " + query + " »";

    const card = document.createElement("div");
    card.className = "result-card";

    if (entry && entry.site) {
        const link = document.createElement("button");
        link.type = "button";
        link.className = "result-link";
        link.dataset.goto = "gate";
        link.textContent = "parcauxpigeons.chat — Espace membre";

        const text = document.createElement("p");
        text.textContent = "Accès réservé aux chats.";

        card.appendChild(link);
        card.appendChild(text);
    } else {
        const text = document.createElement("p");
        text.textContent = entry ? entry.answer : "Aucun résultat. Essaie autre chose.";
        card.appendChild(text);
    }

    webPage.appendChild(title);
    webPage.appendChild(card);
}

function renderGate() {
    webPage.innerHTML =
        '<div class="site-page">' +
        '<h2 class="site-title">Parc aux Pigeons</h2>' +
        '<p>Espace membre réservé aux chats. Confirme que tu n\'es pas un pigeon.</p>' +
        '<label class="captcha">' +
        '<input type="checkbox" id="captchaBox">' +
        '<span>Je suis bien un chat</span>' +
        '</label>' +
        '<form class="site-form" id="siteForm">' +
        '<label for="sitePwd">Mot de passe</label>' +
        '<input id="sitePwd" type="text" autocomplete="off" spellcheck="false" disabled>' +
        '<p class="pc-error" id="siteError" hidden></p>' +
        '<button class="popup-btn" type="submit">ENTRER ▶</button>' +
        '</form>' +
        '</div>';
}

function renderSiteOk() {
    webPage.innerHTML =
        '<div class="site-page">' +
        '<h2 class="site-title">Parc aux Pigeons — Espace membre</h2>' +
        '<p>Bienvenue, chat. Les pigeons ont vu quelqu\'un sortir par la gouttière hier soir. ' +
        'Un chat très pressé, qui ne s\'est pas arrêté pour leur parler.</p>' +
        '<div class="os-actions">' +
        '<button class="popup-btn" type="button" id="siteContinue">CONTINUER ▶</button>' +
        '</div>' +
        '</div>';
}

function findHistoryEntry(query) {
    const q = query.trim().toLowerCase();

    return browserHistory.find(function(entry) {
        return entry.query === q;
    });
}

function renderHistory() {
    historyList.innerHTML = "";

    browserHistory.forEach(function(entry) {
        const li = document.createElement("li");

        const button = document.createElement("button");
        button.type = "button";
        button.className = "history-item";
        button.dataset.query = entry.query;

        const label = document.createElement("span");
        label.textContent = entry.query;

        const when = document.createElement("small");
        when.textContent = entry.when;

        button.appendChild(label);
        button.appendChild(when);
        li.appendChild(button);
        historyList.appendChild(li);
    });
}

historyBtn.addEventListener("click", function() {
    const open = historyPanel.hidden;

    if (open) {
        renderHistory();
    }

    historyPanel.hidden = !open;
    historyBtn.setAttribute("aria-expanded", String(open));
});

historyList.addEventListener("click", function(event) {
    const button = event.target.closest(".history-item");

    if (!button) {
        return;
    }

    const entry = findHistoryEntry(button.dataset.query);

    historyPanel.hidden = true;

    if (entry && entry.site) {
        showPage("gate");
    } else {
        showPage("results", entry.query);
    }
});

navHome.addEventListener("click", function() {
    showPage("home");
});

navBack.addEventListener("click", function() {
    const previous = pageStack.pop();

    if (!previous) {
        return;
    }

    // showPage ré-empile la page actuelle, donc on ne retire qu'une page
    showPage(previous);
});

// Clics et formulaires dans la page (délégation)

webPage.addEventListener("click", function(event) {
    const link = event.target.closest("[data-goto]");

    if (link) {
        showPage(link.dataset.goto);
        return;
    }

    if (event.target.id === "siteContinue") {
        openStepThree();
    }
});

webPage.addEventListener("change", function(event) {
    if (event.target.id === "captchaBox") {
        const pwd = document.getElementById("sitePwd");

        pwd.disabled = !event.target.checked;

        if (event.target.checked) {
            pwd.focus();
        }
    }
});

webPage.addEventListener("submit", function(event) {
    event.preventDefault();

    if (event.target.id === "searchForm") {
        const input = document.getElementById("searchInput");
        const query = input.value.trim();

        if (query) {
            showPage("results", query);
        }
        return;
    }

    if (event.target.id === "siteForm") {
        checkSiteLogin();
    }
});

function checkSiteLogin() {
    const captcha = document.getElementById("captchaBox");
    const pwd = document.getElementById("sitePwd");
    const error = document.getElementById("siteError");

    if (!captcha.checked) {
        error.textContent = "Coche d'abord « Je suis bien un chat ».";
        error.hidden = false;
        return;
    }

    if (pwd.value.trim().toLowerCase() === SITE_PASSWORD) {
        showPage("ok");
        return;
    }

    error.textContent = "Mot de passe incorrect.";
    error.hidden = false;
    pwd.select();
}

/* =========================================
   FICHIER SECRET (bloc-notes)
   Ouvert depuis l'icône du bureau (ajoutée par restoreSecretFile)
========================================= */

// Le fichier secret est ouvert par bindIcon(), avec data-app="note".
