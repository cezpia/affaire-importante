/* =========================================
   PARTIE 2 : FAUX OS DU PC DE LILITH
   Les textes (emails, historique, pages, messages) sont dans js/textes.js
========================================= */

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
const restoreBtn = document.getElementById("restoreBtn");

const webPage = document.getElementById("webPage");
const browserAddr = document.getElementById("browserAddr");
const historyBtn = document.getElementById("historyBtn");
const historyPanel = document.getElementById("historyPanel");
const historyList = document.getElementById("historyList");
const navBack = document.getElementById("navBack");
const navHome = document.getElementById("navHome");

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
    const app = win.dataset.app;

    windows[app] = win;

    // Nom affiché dans la barre des tâches
    win.dataset.title = t("os.fenetres." + app + ".tache");
});

/* =========================================
   ÉCRAN DE CONNEXION (avant le bureau)
========================================= */

const loadingScreen = document.getElementById("loading");
const loadingLines = document.getElementById("loadingLines");
const loadingFill = document.getElementById("loadingFill");
const loadingPercent = document.getElementById("loadingPercent");

function openLoading() {
    const lignes = TEXTES.connexion.lignes;
    const duree = 3600; // durée totale en ms

    loadingScreen.hidden = false;
    loadingLines.textContent = "";
    loadingFill.style.width = "0%";
    loadingPercent.textContent = "0%";

    const debut = Date.now();
    let ligneSuivante = 0;

    const timer = setInterval(function() {
        const ecoule = Date.now() - debut;
        const pourcent = Math.min(100, Math.round(ecoule / duree * 100));

        loadingFill.style.width = pourcent + "%";
        loadingPercent.textContent = pourcent + "%";

        // Une ligne apparaît à intervalles réguliers
        while (
            ligneSuivante < lignes.length &&
            ecoule >= ligneSuivante * duree / lignes.length
        ) {
            loadingLines.textContent += lignes[ligneSuivante] + "\n";
            ligneSuivante++;
        }

        if (ecoule >= duree) {
            clearInterval(timer);

            setTimeout(function() {
                loadingScreen.hidden = true;
                openPC();
            }, 500);
        }
    }, 50);
}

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

    TEXTES.emails.forEach(function(mail, index) {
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
    const mail = TEXTES.emails[index];

    emailList.querySelectorAll(".email-item").forEach(function(button, i) {
        button.classList.toggle("is-active", i === index);
    });

    emailRead.innerHTML = "";

    const meta = document.createElement("p");
    meta.className = "email-meta";
    meta.style.whiteSpace = "pre-line";
    meta.textContent =
        t("os.email.de") + " " + mail.from + "\n" +
        t("os.email.a") + " " + mail.to + "\n" +
        t("os.email.objet") + " " + mail.subject;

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
        trashStatus.textContent = t("os.corbeille.vide");
        return;
    }

    if (!trashItemSelected) {
        trashStatus.textContent = t("os.corbeille.selectionne");
        return;
    }

    restoreSecretFile();
});

function restoreSecretFile() {
    secretRestored = true;

    restoreBtn.hidden = true;
    trashSecret.parentElement.remove();
    trashStatus.textContent = t("os.corbeille.restaure");

    const icon = document.createElement("button");
    icon.type = "button";
    icon.className = "os-icon";
    icon.dataset.app = "note";
    icon.innerHTML =
        '<span class="os-icon-img" aria-hidden="true">📄</span>' +
        '<span class="os-icon-label"></span>';

    icon.querySelector(".os-icon-label").textContent = t("os.corbeille.iconeSecret");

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

// Adresse affichée dans la barre d'adresse pour une page donnée
function addressFor(name, data) {
    if (name === "article") {
        return data.url;
    }

    if (name === "home") {
        return t("os.adresses.accueil");
    }

    if (name === "results") {
        return t("os.adresses.recherche");
    }

    return t("os.adresses.site");
}

function displayPage(name, data) {
    browserAddr.textContent = addressFor(name, data);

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
        '<p class="search-logo"></p>' +
        '<form class="search-form" id="searchForm">' +
        '<input id="searchInput" type="text" autocomplete="off">' +
        '<button class="popup-btn" type="submit">🔍</button>' +
        '</form>';

    const logo = webPage.querySelector(".search-logo");
    const icon = document.createElement("span");
    icon.className = "search-icon";
    icon.textContent = t("os.navigateur.icone");

    logo.textContent = "";
    logo.appendChild(icon);
    logo.append(" " + t("os.navigateur.moteur"));
    webPage.querySelector("#searchInput").placeholder = t("os.navigateur.rechercher");
}

function renderResults(query) {
    webPage.innerHTML = "";

    const title = document.createElement("p");
    title.textContent = t("os.navigateur.resultats") + " « " + query + " »";

    const card = document.createElement("div");
    card.className = "result-card";

    const found = findHistoryEntries(query);

    if (found.length === 0) {
        const text = document.createElement("p");
        text.textContent = t("os.navigateur.aucunResultat");
        card.appendChild(text);
    }

    found.forEach(function(entry) {
        const link = document.createElement("button");
        link.type = "button";
        link.className = "result-link";

        if (entry.gate) {
            link.dataset.goto = "gate";
            link.textContent = t("os.navigateur.lienSite");
        } else {
            link.dataset.article = TEXTES.historique.indexOf(entry);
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
        '<h2 class="site-title"></h2>' +
        '<p class="site-consigne"></p>' +
        '<label class="captcha">' +
        '<input type="checkbox" id="captchaBox">' +
        '<span class="site-captcha"></span>' +
        '</label>' +
        '<form class="site-form" id="siteForm">' +
        '<label for="sitePwd" class="site-pwd-label"></label>' +
        '<input id="sitePwd" type="text" autocomplete="off" spellcheck="false" disabled>' +
        '<p class="pc-error" id="siteError" hidden></p>' +
        '<button class="popup-btn" type="submit"></button>' +
        '</form>' +
        '</div>';

    const site = TEXTES.os.site;

    webPage.querySelector(".site-title").textContent = site.titre;
    webPage.querySelector(".site-consigne").textContent = site.consigne;
    webPage.querySelector(".site-captcha").textContent = site.captcha;
    webPage.querySelector(".site-pwd-label").textContent = site.motDePasse;
    webPage.querySelector("#siteForm .popup-btn").textContent = site.entrer;
}

// Site du parc une fois connecté : menu cliquable + une page à la fois
function renderSiteOk(pageName) {
    const site = TEXTES.os.site;
    const name = pageName || "accueil";
    const page = site.pages[name];

    webPage.innerHTML =
        '<div class="site-ok">' +
        '<header class="site-banner"></header>' +
        '<nav class="site-nav"></nav>' +
        '<article class="site-page-content">' +
        '<h2 class="site-bienvenue"></h2>' +
        '<div class="site-image-slot"></div>' +
        '<p class="site-texte"></p>' +
        '<div class="site-action-slot"></div>' +
        '</article>' +
        '</div>';

    webPage.querySelector(".site-banner").textContent = site.bandeau;
    webPage.querySelector(".site-bienvenue").textContent = page.titre;
    // Texte des pages : données du jeu (js/textes.js), HTML simple autorisé
    webPage.querySelector(".site-texte").innerHTML = page.texte;

    // Menu : chaque entrée change de page
    const nav = webPage.querySelector(".site-nav");

    site.menu.forEach(function(item) {
        const link = document.createElement("button");
        link.type = "button";
        link.className = "site-nav-item";
        link.dataset.sitePage = item.page;
        link.textContent = item.label;

        if (item.page === name) {
            link.classList.add("is-current");
            link.setAttribute("aria-current", "page");
        }

        nav.appendChild(link);
    });

    // Image (seulement sur la page d'accueil)
    if (page.image) {
        const img = document.createElement("img");
        img.className = "site-image";
        img.src = page.image;
        img.alt = page.titre;
        webPage.querySelector(".site-image-slot").appendChild(img);
    }

    // Bouton "Y ALLER" (seulement sur la page Emplacement)
    if (page.bouton) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "popup-btn site-action";
        button.id = "siteContinue";
        button.textContent = page.bouton;
        webPage.querySelector(".site-action-slot").appendChild(button);
    }
}

// Entrées de l'historique qui correspondent à une recherche
function findHistoryEntries(query) {
    const q = query.trim().toLowerCase();

    return TEXTES.historique.filter(function(entry) {
        if (entry.gate && q.indexOf("pigeon") !== -1) {
            return true;
        }

        return entry.query.toLowerCase() === q;
    });
}

function renderHistory() {
    historyList.innerHTML = "";

    TEXTES.historique.forEach(function(entry, index) {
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

    const entry = TEXTES.historique[Number(button.dataset.index)];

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
    // Menu du site du parc : change de page sans quitter le site
    const sitePage = event.target.closest("[data-site-page]");

    if (sitePage) {
        renderSiteOk(sitePage.dataset.sitePage);
        return;
    }

    const link = event.target.closest("[data-goto]");

    if (link) {
        showPage(link.dataset.goto);
        return;
    }

    const article = event.target.closest("[data-article]");

    if (article) {
        showPage("article", TEXTES.historique[Number(article.dataset.article)]);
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
        error.textContent = t("os.site.erreurCaptcha");
        error.hidden = false;
        return;
    }

    if (pwd.value.trim().toLowerCase() === MOT_DE_PASSE_SITE) {
        showPage("ok");
        return;
    }

    error.textContent = t("os.site.erreurMotDePasse");
    error.hidden = false;
    pwd.select();
}
