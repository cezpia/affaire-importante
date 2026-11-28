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

const emailList = document.getElementById("emailList");
const emailRead = document.getElementById("emailRead");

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

/* =========================================
   EMAILS (le plus récent en premier)
========================================= */

const EMAILS = [
    {
        from: "Lilith",
        to: "Les amis",
        subject: "(sans objet)",
        when: "Aujourd'hui 07:58",
        body: [
            "Je pars faire des trucs de chat.",
            "Ne m'attendez pas."
        ],
        sign: "Lilith"
    },
    {
        from: "Le livreur de croquettes",
        to: "Lilith",
        subject: "Votre commande",
        when: "Hier 18:20",
        body: [
            "Bonjour,",
            "Votre commande de croquettes est arrivée. Le livreur a eu un peu peur du pigeon sur le paillasson. Il a laissé le sac et est reparti en courant.",
            "Merci de ne pas le rappeler."
        ],
        sign: "Le livreur (toujours traumatisé)"
    },
    {
        from: "Ton humain",
        to: "Lilith",
        subject: "Tu dors sur mon clavier",
        when: "Hier 22:05",
        body: [
            "Lilith, encore toi.",
            "Tu as envoyé 14 emails au voisin avec uniquement la lettre « z ».",
            "Arrête. Je t'aime, mais pas le dimanche."
        ],
        sign: "Ton humain"
    }
];

/* =========================================
   HISTORIQUE DU NAVIGATEUR (le plus récent en premier)
   gate : la dernière recherche mène au site protégé.
   Les autres mènent à une courte page web.
========================================= */

const browserHistory = [
    {
        when: "Aujourd'hui 07:58",
        query: "Parc des Pigeons : emplacement",
        gate: true
    },
    {
        when: "Aujourd'hui 07:41",
        query: "Comment ouvrir une porte ?",
        url: "conseils-chats.chat/porte",
        siteName: "conseils-chats.chat",
        title: "Comment ouvrir une porte ?",
        text: "Étape 1 : te placer devant la porte. Étape 2 : miauler avec insistance. Étape 3 : attendre qu'un humain s'en occupe. Ça marche neuf fois sur dix. La dixième fois, la porte était déjà ouverte."
    },
    {
        when: "Aujourd'hui 07:12",
        query: "Combien de temps peut-on fixer un mur avant que l'humain s'inquiète ?",
        url: "questions-chats.chat/mur",
        siteName: "questions-chats.chat",
        title: "Fixer un mur : la durée idéale",
        text: "Résultat moyen : 14 minutes. Au-delà, l'humain demande si tout va bien, puis il filme. Conseil : cligne lentement des yeux pour le rassurer. Le mur, lui, n'a rien fait de mal."
    },
    {
        when: "Aujourd'hui 06:50",
        query: "J'ai vomi sur le tapis. Comment faire croire que c'était déjà là ?",
        url: "forum-chats.chat/tapis",
        siteName: "forum-chats.chat",
        title: "Tapis taché : que faire ?",
        text: "Méthode 1 : pousse le tapis pour que la tache ait l'air ancienne. Méthode 2 : rallonge-toi dessus avec un air innocent. Méthode 3 : regarde l'humain droit dans les yeux et ne dis rien. Déconseillé : avouer."
    },
    {
        when: "Hier 23:14",
        query: "Pourquoi mon humain me regarde quand je fais caca ?",
        url: "questions-chats.chat/humains",
        siteName: "questions-chats.chat",
        title: "Pourquoi l'humain regarde ?",
        text: "Il attend peut-être des explications. Il s'inquiète pour ta santé. Ou il a simplement envie de partager un moment. Conseil : tourne-lui le dos et fais semblant d'être très occupé."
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

// Navigateur : page courante et pages précédentes
let currentPage = { name: "home", data: null };
let pageStack = [];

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

    renderEmails();

    currentPage = { name: "home", data: null };
    pageStack = [];
    displayPage("home");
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

osDesktop.querySelectorAll(".os-icon").forEach(bindIcon);

osDesktop.addEventListener("click", function(event) {
    if (event.target === osDesktop) {
        selectIcon(null);
    }
});

/* =========================================
   EMAIL
========================================= */

function renderEmails() {
    emailList.innerHTML = "";

    EMAILS.forEach(function(mail, index) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "email-item";

        // L'objet est l'élément principal (gras), l'expéditeur vient ensuite
        const subject = document.createElement("strong");
        subject.textContent = mail.subject;

        const from = document.createElement("span");
        from.textContent = mail.from;

        const when = document.createElement("small");
        when.textContent = mail.when;

        button.appendChild(subject);
        button.appendChild(from);
        button.appendChild(when);

        button.addEventListener("click", function() {
            showEmail(index);
        });

        emailList.appendChild(button);
    });

    showEmail(0);
}

function showEmail(index) {
    const mail = EMAILS[index];

    emailList.querySelectorAll(".email-item").forEach(function(button, i) {
        button.classList.toggle("is-active", i === index);
    });

    emailRead.innerHTML = "";

    const meta = document.createElement("p");
    meta.className = "email-meta";
    meta.style.whiteSpace = "pre-line";
    meta.textContent =
        "De : " + mail.from + "\n" +
        "À : " + mail.to + "\n" +
        "Objet : " + mail.subject;

    emailRead.appendChild(meta);

    mail.body.forEach(function(line) {
        const p = document.createElement("p");
        p.textContent = line;
        emailRead.appendChild(p);
    });

    const sign = document.createElement("p");
    sign.textContent = mail.sign;
    emailRead.appendChild(sign);
}

/* =========================================
   CORBEILLE
========================================= */

trashSecret.addEventListener("click", function() {
    trashItemSelected = !trashItemSelected;
    trashSecret.classList.toggle("is-selected", trashItemSelected);

    // RESTAURER n'apparaît que si un fichier est sélectionné
    restoreBtn.hidden = !trashItemSelected;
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

    restoreBtn.hidden = true;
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

// Change de page et garde l'ancienne pour le bouton Précédent
function showPage(name, data) {
    pageStack.push(currentPage);
    currentPage = { name: name, data: data };

    displayPage(name, data);
}

function displayPage(name, data) {
    browserAddr.textContent =
        name === "article" ? data.url : (PAGE_ADDRESS[name] || "");

    historyPanel.hidden = true;
    historyBtn.setAttribute("aria-expanded", "false");

    if (name === "home") {
        renderHome();
    } else if (name === "results") {
        renderResults(data);
    } else if (name === "article") {
        renderArticle(data);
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
    webPage.innerHTML = "";

    const title = document.createElement("p");
    title.textContent = "Résultats pour « " + query + " »";

    const card = document.createElement("div");
    card.className = "result-card";

    const found = findHistoryEntries(query);

    if (found.length === 0) {
        const text = document.createElement("p");
        text.textContent = "Aucun résultat. Essaie autre chose.";
        card.appendChild(text);
    }

    found.forEach(function(entry) {
        const link = document.createElement("button");
        link.type = "button";
        link.className = "result-link";

        if (entry.gate) {
            link.dataset.goto = "gate";
            link.textContent = "parcauxpigeons.chat — Espace membre";
        } else {
            link.dataset.article = browserHistory.indexOf(entry);
            link.textContent = entry.title;
        }

        card.appendChild(link);
    });

    webPage.appendChild(title);
    webPage.appendChild(card);
}

function renderArticle(entry) {
    webPage.innerHTML =
        '<article class="fake-article">' +
        '<p class="article-site"></p>' +
        '<h2 class="article-title"></h2>' +
        '<p class="article-text"></p>' +
        '</article>';

    webPage.querySelector(".article-site").textContent = entry.siteName;
    webPage.querySelector(".article-title").textContent = entry.title;
    webPage.querySelector(".article-text").textContent = entry.text;
}

function renderGate() {
    webPage.innerHTML =
        '<div class="site-page">' +
        '<h2 class="site-title">Parc aux Pigeons</h2>' +
        '<p>Espace membre réservé aux chats. Confirme que tu n\'es pas un humain :</p>' +
        '<label class="captcha">' +
        '<input type="checkbox" id="captchaBox">' +
        '<span>Je suis un chat</span>' +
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

// Entrées de l'historique qui correspondent à une recherche
function findHistoryEntries(query) {
    const q = query.trim().toLowerCase();

    return browserHistory.filter(function(entry) {
        if (entry.gate && q.indexOf("pigeon") !== -1) {
            return true;
        }

        return entry.query.toLowerCase() === q;
    });
}

function renderHistory() {
    historyList.innerHTML = "";

    browserHistory.forEach(function(entry, index) {
        const li = document.createElement("li");

        const button = document.createElement("button");
        button.type = "button";
        button.className = "history-item";
        button.dataset.index = index;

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

    const entry = browserHistory[Number(button.dataset.index)];

    historyPanel.hidden = true;

    if (entry.gate) {
        showPage("gate");
    } else {
        showPage("article", entry);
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

    currentPage = previous;
    displayPage(previous.name, previous.data);
});

// Clics et formulaires dans la page (délégation)

webPage.addEventListener("click", function(event) {
    const link = event.target.closest("[data-goto]");

    if (link) {
        showPage(link.dataset.goto);
        return;
    }

    const article = event.target.closest("[data-article]");

    if (article) {
        showPage("article", browserHistory[Number(article.dataset.article)]);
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
        error.textContent = "Coche d'abord « Je suis un chat ».";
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
