(function () {
    "use strict";

    var KEYS = {
        users: "raritet_users_v1",
        lots: "raritet_lots_v1",
        session: "raritet_session_v1"
    };

    var CATEGORIES = [
        { id: "coins", name: "Монеты", image: "images/lot-01.svg" },
        { id: "stamps", name: "Марки", image: "images/lot-04.svg" },
        { id: "medals", name: "Медали и жетоны", image: "images/lot-06.svg" },
        { id: "banknotes", name: "Банкноты", image: "images/lot-08.svg" },
        { id: "watches", name: "Часы", image: "images/lot-10.svg" },
        { id: "books", name: "Книги", image: "images/lot-12.svg" },
        { id: "vinyl", name: "Пластинки", image: "images/lot-14.svg" },
        { id: "figures", name: "Фигурки", image: "images/lot-15.svg" }
    ];

    var ICONS = {
        heart: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
        clock: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
        chevron: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>'
    };

    function $(id) {
        return document.getElementById(id);
    }

    function escapeHtml(value) {
        return String(value === undefined || value === null ? "" : value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function plural(count, forms) {
        var n = Math.abs(count) % 100;
        var n1 = n % 10;
        if (n > 10 && n < 20) {
            return forms[2];
        }
        if (n1 > 1 && n1 < 5) {
            return forms[1];
        }
        if (n1 === 1) {
            return forms[0];
        }
        return forms[2];
    }

    function formatPrice(value) {
        return Number(value || 0).toLocaleString("ru-RU") + " ₽";
    }

    function pad2(n) {
        return n < 10 ? "0" + n : String(n);
    }

    function formatDateTime(timestamp) {
        var date = new Date(timestamp);
        var now = new Date();
        var time = pad2(date.getHours()) + ":" + pad2(date.getMinutes());
        if (date.toDateString() === now.toDateString()) {
            return "сегодня, " + time;
        }
        return pad2(date.getDate()) + "." + pad2(date.getMonth() + 1) + ", " + time;
    }

    function formatTimeLeft(endsAt) {
        var ms = endsAt - Date.now();
        if (ms <= 0) {
            return "Завершён";
        }
        var totalMin = Math.floor(ms / 60000);
        var days = Math.floor(totalMin / 1440);
        var hours = Math.floor((totalMin % 1440) / 60);
        var mins = totalMin % 60;
        if (days > 0) {
            return days + " д " + hours + " ч";
        }
        if (hours > 0) {
            return hours + " ч " + mins + " мин";
        }
        if (mins > 0) {
            return mins + " мин";
        }
        return "меньше минуты";
    }

    function initials(fullName) {
        var words = String(fullName || "").trim().split(/\s+/);
        var out = "";
        for (var i = 0; i < words.length && out.length < 2; i++) {
            if (words[i]) {
                out += words[i].charAt(0).toUpperCase();
            }
        }
        return out || "?";
    }

    function shortName(fullName) {
        var words = String(fullName || "").trim().split(/\s+/);
        if (words.length >= 2) {
            return words[0] + " " + words[1].charAt(0) + ".";
        }
        return fullName || "";
    }

    function categoryById(id) {
        for (var i = 0; i < CATEGORIES.length; i++) {
            if (CATEGORIES[i].id === id) {
                return CATEGORIES[i];
            }
        }
        return { id: id, name: "Разное", image: "images/lot-01.svg" };
    }

    function categoryName(id) {
        return categoryById(id).name;
    }

    function readJson(key, fallback) {
        try {
            var raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (e) {
            return fallback;
        }
    }

    function writeJson(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {

        }
    }

    function getUsers() {
        return readJson(KEYS.users, []);
    }

    function saveUsers(users) {
        writeJson(KEYS.users, users);
    }

    function getLots() {
        return readJson(KEYS.lots, []);
    }

    function saveLots(lots) {
        writeJson(KEYS.lots, lots);
    }

    function getSession() {
        var raw = readJson(KEYS.session, null);
        return raw && raw.userId ? raw : null;
    }

    function setSession(userId) {
        writeJson(KEYS.session, { userId: userId, at: Date.now() });
    }

    function clearSession() {
        try {
            localStorage.removeItem(KEYS.session);
        } catch (e) {  }
    }

    function currentUser() {
        var session = getSession();
        if (!session) {
            return null;
        }
        var users = getUsers();
        for (var i = 0; i < users.length; i++) {
            if (users[i].id === session.userId) {
                return users[i];
            }
        }
        return null;
    }

    function userById(id) {
        var users = getUsers();
        for (var i = 0; i < users.length; i++) {
            if (users[i].id === id) {
                return users[i];
            }
        }
        return null;
    }

    function usersMap() {
        var map = {};
        var users = getUsers();
        for (var i = 0; i < users.length; i++) {
            map[users[i].id] = users[i];
        }
        return map;
    }

    function seedData() {
        if (readJson(KEYS.users, null) && readJson(KEYS.lots, null)) {
            return;
        }

        var users = [
            { id: "u1", fullName: "Иван Петров", login: "collector", email: "collector@example.ru", password: "collector", favorites: [] },
            { id: "u2", fullName: "Анна Соколова", login: "antikvar", email: "anna@example.ru", password: "antikvar", favorites: [] },
            { id: "u3", fullName: "Дмитрий Волков", login: "numizmat", email: "dmitry@example.ru", password: "numizmat", favorites: [] }
        ];

        var now = Date.now();
        var hour = 60 * 60 * 1000;
        var minute = 60 * 1000;

        function lot(id, data) {
            return {
                id: id,
                title: data.title,
                category: data.category,
                year: data.year,
                condition: data.condition,
                description: data.description,
                image: "images/lot-" + (id < 10 ? "0" : "") + id + ".svg",
                seller: data.seller || "Галерея «Ретро»",
                sellerId: data.sellerId || null,
                type: data.type,
                startPrice: data.startPrice || data.price || 0,
                step: data.step || 0,
                price: data.price || 0,
                endsAt: data.endsAt || null,
                bids: data.bids || [],
                soldTo: null,
                createdAt: now - (17 - id) * 24 * hour
            };
        }

        var lots = [
            lot(1, { title: "Монета 1 рубль 1899 года", category: "coins", year: 1899, condition: "Отличное", type: "auction", startPrice: 12000, step: 500, endsAt: now + 2.2 * hour, seller: "Анна Соколова", sellerId: "u2", description: "Серебряная монета Российской империи. На аверсе — герб, на реверсе — номинал и год чеканки. Ровный штемпельный блеск, без забоин.", bids: [ { userId: "u3", amount: 12500, at: now - 40 * minute }, { userId: "u1", amount: 13000, at: now - 12 * minute } ] }),
            lot(2, { title: "Серебряный полтинник 1924 года", category: "coins", year: 1924, condition: "Хорошее", type: "auction", startPrice: 8500, step: 250, endsAt: now + 5 * hour, description: "Полтинник 1924 года из серебра 900 пробы. Красивый коллекционный экземпляр с лёгкой патиной.", bids: [ { userId: "u1", amount: 8750, at: now - 30 * minute } ] }),
            lot(3, { title: "Набор монет «Год Быка» 2021", category: "coins", year: 2021, condition: "Как новое", type: "buy", price: 4500, description: "Подарочный набор из трёх монет серии «Год Быка» в оригинальном футляре. Состояние — как новое." }),
            lot(4, { title: "Марка «Олимпиада-80» гашёная", category: "stamps", year: 1980, condition: "Хорошее", type: "auction", startPrice: 900, step: 50, endsAt: now + 26 * hour, description: "Гашёная почтовая марка серии «Олимпиада-80». Чёткий оттиск штемпеля, ровные поля.", bids: [ { userId: "u2", amount: 950, at: now - 2 * hour } ] }),
            lot(5, { title: "Серия марок «Космос» 1967", category: "stamps", year: 1967, condition: "Отличное", type: "buy", price: 3200, seller: "Анна Соколова", sellerId: "u2", description: "Серия из трёх марок «Космос» 1967 года. Красочное исполнение, без повреждений." }),
            lot(6, { title: "Настольная медаль «Первый полёт» 1961", category: "medals", year: 1961, condition: "Отличное", type: "auction", startPrice: 2500, step: 100, endsAt: now + 7 * hour, description: "Памятная медаль в честь первого полёта человека в космос. Тиснение, бронзовый сплав.", bids: [ { userId: "u3", amount: 2600, at: now - 1 * hour } ] }),
            lot(7, { title: "Жетон «Невский монетный двор»", category: "medals", year: 1990, condition: "Отличное", type: "buy", price: 1800, description: "Сувенирный жетон Невского монетного двора с изображением ангела-хранителя." }),
            lot(8, { title: "Банкнота 500 рублей 1912 года", category: "banknotes", year: 1912, condition: "Хорошее", type: "auction", startPrice: 6000, step: 250, endsAt: now + 8 * hour, description: "Банкнота 500 рублей образца 1912 года. Приятная полиграфия и ровные края, следы обращения минимальны.", bids: [ { userId: "u2", amount: 6250, at: now - 3 * hour } ] }),
            lot(9, { title: "Банкнота 500 рублей 1909 года", category: "banknotes", year: 1909, condition: "Отличное", type: "buy", price: 2800, description: "Государственный кредитный билет 500 рублей 1909 года. Отличная сохранность, яркие цвета." }),
            lot(10, { title: "Карманные часы «Молния» 1970", category: "watches", year: 1970, condition: "Рабочие", type: "auction", startPrice: 3500, step: 100, endsAt: now + 30 * hour, description: "Карманные часы «Молния» 1970 года выпуска. Механизм рабочий, ход проверен, корпус с патиной.", bids: [ { userId: "u3", amount: 3600, at: now - 1 * hour } ] }),
            lot(11, { title: "Наручные часы «Весна» 1980-х", category: "watches", year: 1980, condition: "Рабочие", type: "buy", price: 2200, description: "Наручные часы «Весна» 1980-х годов. Механические, на ходу, оригинальные стрелки." }),
            lot(12, { title: "Книга «Толковый словарь» 1956", category: "books", year: 1956, condition: "Хорошее", type: "buy", price: 1500, seller: "Анна Соколова", sellerId: "u2", description: "Толковый словарь 1956 года издания. Твёрдый переплёт, страницы без пометок." }),
            lot(13, { title: "Сборник «Русская поэзия» 1949", category: "books", year: 1949, condition: "Хорошее", type: "auction", startPrice: 1200, step: 50, endsAt: now + 3 * hour, description: "Сборник «Русская поэзия» 1949 года. Иллюстрированное издание, состояние для возраста отличное.", bids: [ { userId: "u2", amount: 1250, at: now - 20 * minute } ] }),
            lot(14, { title: "Пластинка «Мелодии экрана» 1978", category: "vinyl", year: 1978, condition: "Отличное", type: "buy", price: 900, seller: "Иван Петров", sellerId: "u1", description: "Виниловая пластинка «Мелодии экрана» 1978 года. Обложка и диск в хорошем состоянии, без царапин." }),
            lot(15, { title: "Фигурка «Гагарин» 1970-е", category: "figures", year: 1970, condition: "Хорошее", type: "buy", price: 2600, description: "Оловянная фигурка «Гагарин» 1970-х годов. Выкрашена вручную, историческая патина." }),
            lot(16, { title: "Фарфоровая статуэтка «Медвежонок»", category: "figures", year: 1965, condition: "Отличное", type: "auction", startPrice: 2000, step: 100, endsAt: now + 6 * hour, description: "Фарфоровая статуэтка «Медвежонок» 1965 года. Винтажный декор, без сколов и трещин.", bids: [ { userId: "u3", amount: 2100, at: now - 1 * hour } ] })
        ];

        saveUsers(users);
        saveLots(lots);
    }

    function getLot(id) {
        var lots = getLots();
        for (var i = 0; i < lots.length; i++) {
            if (Number(lots[i].id) === Number(id)) {
                return lots[i];
            }
        }
        return null;
    }

    function currentPrice(lot) {
        if (lot.type === "auction") {
            if (lot.bids && lot.bids.length) {
                return lot.bids[lot.bids.length - 1].amount;
            }
            return lot.startPrice;
        }
        return lot.price;
    }

    function isAuctionEnded(lot) {
        return lot.type === "auction" && Date.now() >= Number(lot.endsAt);
    }

    function auctionWinner(lot) {
        if (lot.type !== "auction" || !lot.bids || !lot.bids.length) {
            return null;
        }
        return lot.bids[lot.bids.length - 1];
    }

    function isFavorite(user, lotId) {
        return Boolean(user && user.favorites && user.favorites.indexOf(Number(lotId)) !== -1);
    }

    function toggleFavorite(lotId) {
        var user = currentUser();
        if (!user) {
            showToast("Войдите, чтобы добавлять лоты в избранное", true);
            return;
        }
        var users = getUsers();
        for (var i = 0; i < users.length; i++) {
            if (users[i].id === user.id) {
                if (!users[i].favorites) {
                    users[i].favorites = [];
                }
                var index = users[i].favorites.indexOf(lotId);
                if (index === -1) {
                    users[i].favorites.push(lotId);
                    showToast("Лот добавлен в избранное");
                } else {
                    users[i].favorites.splice(index, 1);
                    showToast("Лот удалён из избранного");
                }
            }
        }
        saveUsers(users);

        var buttons = document.querySelectorAll('[data-fav="' + lotId + '"]');
        var active = isFavorite(currentUser(), lotId);
        for (var j = 0; j < buttons.length; j++) {
            buttons[j].classList.toggle("is-active", active);
            buttons[j].setAttribute("aria-pressed", active ? "true" : "false");
        }
        renderHeader();
        if (typeof window.__raritetAccountRefresh === "function") {
            window.__raritetAccountRefresh();
        }
        document.dispatchEvent(new CustomEvent("raritet:favorite-changed"));
    }

    function showToast(message, isError) {
        var toast = $("toast");
        if (!toast) {
            return;
        }
        toast.textContent = message;
        toast.classList.toggle("toast--error", Boolean(isError));
        toast.classList.add("is-visible");
        window.setTimeout(function () {
            toast.classList.remove("is-visible");
        }, 2800);
    }

    function renderHeader() {
        var auth = $("headerAuth");
        var user = currentUser();
        if (auth) {
            if (user) {
                auth.innerHTML =
                    '<a class="user-chip" href="account.html" title="Личный кабинет">' +
                    '<span class="user-chip__avatar">' + escapeHtml(initials(user.fullName)) + "</span>" +
                    '<span class="user-chip__name">' + escapeHtml(shortName(user.fullName)) + "</span></a>" +
                    '<button class="link-light" type="button" data-logout>Выйти</button>';
            } else {
                auth.innerHTML =
                    '<a class="btn btn--sm btn--light" href="login.html">Войти</a>' +
                    '<a class="btn btn--sm btn--gold" href="register.html">Регистрация</a>';
            }
        }
        var fav = $("favoritesCount");
        if (fav) {
            var count = user && user.favorites ? user.favorites.length : 0;
            fav.textContent = String(count);
        }
    }

    function lotCard(lot) {
        var user = currentUser();
        var ended = isAuctionEnded(lot);
        var sold = Boolean(lot.soldTo);
        var fav = isFavorite(user, lot.id);
        var price = currentPrice(lot);

        var badge;
        if (lot.type === "auction") {
            badge = ended ? '<span class="badge badge--ended">Аукцион завершён</span>' : '<span class="badge badge--auction">Аукцион</span>';
        } else {
            badge = sold ? '<span class="badge badge--sold">Продан</span>' : '<span class="badge badge--buy">Фиксированная цена</span>';
        }

        var timer = "";
        var label = lot.type === "auction" ? (ended ? "Итоговая цена" : "Текущая ставка") : "Цена";
        if (lot.type === "auction") {
            if (ended) {
                timer = '<span class="timer timer--ended">Завершён</span>';
            } else {
                timer = '<span class="timer ' + (lot.endsAt - Date.now() <= 3600000 ? "is-ending" : "") + '" data-ends="' + lot.endsAt + '">' + formatTimeLeft(lot.endsAt) + "</span>";
            }
        }

        return '<article class="lot-card">' +
            '<a class="lot-card__media" href="lot.html?id=' + lot.id + '" aria-label="' + escapeHtml(lot.title) + '">' +
                '<img src="' + lot.image + '" alt="' + escapeHtml(lot.title) + '" loading="lazy">' +
                '<span class="lot-card__badges">' + badge + "</span>" +
            "</a>" +
            '<button class="fav-btn' + (fav ? " is-active" : "") + '" type="button" data-fav="' + lot.id + '" aria-label="В избранное" aria-pressed="' + (fav ? "true" : "false") + '">' + ICONS.heart + "</button>" +
            '<div class="lot-card__body">' +
                '<p class="lot-card__meta"><span>' + escapeHtml(categoryName(lot.category)) + "</span><span>" + lot.year + " г.</span><span>" + escapeHtml(lot.condition) + "</span></p>" +
                '<h3 class="lot-card__title"><a href="lot.html?id=' + lot.id + '">' + escapeHtml(lot.title) + "</a></h3>" +
                '<div class="lot-card__foot"><div><div class="price-label">' + label + '</div><div class="lot-card__price">' + formatPrice(price) + "</div></div>" + timer + "</div>" +
            "</div>" +
        "</article>";
    }

    function emptyState(title, text, linkHref, linkText) {
        return '<div class="empty"><p class="empty__title">' + title + '</p><p class="empty__text">' + text + "</p>" +
            (linkHref ? '<a class="btn" href="' + linkHref + '">' + linkText + "</a>" : "") + "</div>";
    }

    function tickTimers() {
        var nodes = document.querySelectorAll("[data-ends]");
        var anyEnded = false;
        for (var i = 0; i < nodes.length; i++) {
            var node = nodes[i];
            var endsAt = Number(node.getAttribute("data-ends"));
            var left = endsAt - Date.now();
            if (left <= 0) {
                if (!node.hasAttribute("data-ended")) {
                    node.setAttribute("data-ended", "1");
                    anyEnded = true;
                }
                node.textContent = "Завершён";
                node.classList.remove("is-ending");
                node.classList.add("timer--ended");
            } else {
                node.textContent = formatTimeLeft(endsAt);
                node.classList.toggle("is-ending", left <= 3600000);
            }
        }
        if (anyEnded) {
            document.dispatchEvent(new CustomEvent("raritet:tick-ended"));
        }
    }

    function initHome() {
        var lots = getLots();
        var users = getUsers();
        var activeAuctions = lots.filter(function (lot) {
            return lot.type === "auction" && !isAuctionEnded(lot);
        }).sort(function (a, b) {
            return a.endsAt - b.endsAt;
        });

        var stats = $("heroStats");
        if (stats) {
            stats.innerHTML =
                '<div><div class="hero-stat__value">' + lots.length + '</div><div class="hero-stat__label">' + plural(lots.length, ["лот", "лота", "лотов"]) + "</div></div>" +
                '<div><div class="hero-stat__value">' + CATEGORIES.length + '</div><div class="hero-stat__label">категорий</div></div>' +
                '<div><div class="hero-stat__value">' + users.length + '</div><div class="hero-stat__label">' + plural(users.length, ["коллекционер", "коллекционера", "коллекционеров"]) + "</div></div>";
        }

        var featured = $("featuredLot");
        if (featured) {
            var main = activeAuctions[0];
            if (main) {
                featured.innerHTML =
                    '<div class="featured">' +
                        '<a class="featured__media" href="lot.html?id=' + main.id + '"><img src="' + main.image + '" alt="' + escapeHtml(main.title) + '"></a>' +
                        '<div class="featured__body">' +
                            '<p class="featured__kicker">Главный лот аукциона</p>' +
                            '<h3 class="featured__title"><a href="lot.html?id=' + main.id + '">' + escapeHtml(main.title) + "</a></h3>" +
                            '<div class="featured__row"><div><div class="price-label">Текущая ставка</div><div class="price-value">' + formatPrice(currentPrice(main)) + "</div></div>" +
                            '<span class="timer" data-ends="' + main.endsAt + '">' + formatTimeLeft(main.endsAt) + "</span></div>" +
                        "</div>" +
                    "</div>";
            } else {
                featured.innerHTML = '<div class="featured"><div class="featured__body"><p class="featured__kicker">Аукционы</p><h3 class="featured__title">Сейчас активных аукционов нет</h3></div></div>';
            }
        }

        var grid = $("auctionGrid");
        if (grid) {
            var top = activeAuctions.slice(0, 3);
            grid.innerHTML = top.length ? top.map(lotCard).join("") : emptyState("Аукционов пока нет", "Загляните в каталог — там есть лоты по фиксированной цене.", "catalog.html", "Открыть каталог");
        }

        var cats = $("categoriesGrid");
        if (cats) {
            cats.innerHTML = CATEGORIES.map(function (cat) {
                var count = lots.filter(function (lot) { return lot.category === cat.id; }).length;
                return '<a class="cat-card" href="catalog.html?category=' + cat.id + '">' +
                    '<img class="cat-card__img" src="' + cat.image + '" alt="">' +
                    "<div><div class=\"cat-card__name\">" + escapeHtml(cat.name) + '</div><div class="cat-card__count">' + count + " " + plural(count, ["лот", "лота", "лотов"]) + "</div></div>" +
                    '<span class="cat-card__arrow">' + ICONS.chevron + "</span>" +
                "</a>";
            }).join("");
        }
    }

    function initCatalog() {
        var params = new URLSearchParams(window.location.search);
        var state = {
            q: params.get("q") || "",
            type: params.get("type") || "",
            category: params.get("category") || "",
            categories: [],
            condition: "",
            priceMin: "",
            priceMax: "",
            sort: "popular",
            visible: 6
        };
        if (state.category) {
            state.categories = [state.category];
        }

        var form = $("catalogFilters");
        var categoryBox = $("categoryFilters");
        var conditionSelect = $("filterCondition");
        var priceMinInput = $("filterPriceMin");
        var priceMaxInput = $("filterPriceMax");
        var searchInput = $("catalogSearch");
        var sortSelect = $("catalogSort");
        var chips = $("typeChips");
        var grid = $("catalogGrid");
        var meta = $("catalogMeta");
        var loadMoreWrap = $("loadMoreWrap");
        var loadMoreBtn = $("loadMore");
        var resetBtn = $("filtersReset");
        var lead = $("catalogLead");

        if (lead) {
            lead.textContent = "Найдите редкость по категории, цене или ключевому слову";
        }
        if (searchInput) {
            searchInput.value = state.q;
        }
        if (sortSelect) {
            sortSelect.value = state.sort;
        }

        function renderCategoryFilters() {
            var lots = getLots();
            categoryBox.innerHTML = CATEGORIES.map(function (cat) {
                var count = lots.filter(function (lot) { return lot.category === cat.id; }).length;
                return '<label class="filter-check"><input type="checkbox" value="' + cat.id + '"' + (state.categories.indexOf(cat.id) !== -1 ? " checked" : "") + ">" +
                    "<span>" + escapeHtml(cat.name) + '</span><span class="filter-check__count">' + count + "</span></label>";
            }).join("");
        }

        function syncChips() {
            var buttons = chips.querySelectorAll("[data-type]");
            for (var i = 0; i < buttons.length; i++) {
                buttons[i].classList.toggle("is-active", buttons[i].getAttribute("data-type") === state.type);
            }
        }

        function filteredLots() {
            var lots = getLots();
            var q = String(state.q || "").trim().toLowerCase();
            var result = lots.filter(function (lot) {
                if (state.type && lot.type !== state.type) {
                    return false;
                }
                if (state.categories.length && state.categories.indexOf(lot.category) === -1) {
                    return false;
                }
                if (state.condition && lot.condition !== state.condition) {
                    return false;
                }
                var price = currentPrice(lot);
                if (state.priceMin !== "" && !isNaN(Number(state.priceMin)) && price < Number(state.priceMin)) {
                    return false;
                }
                if (state.priceMax !== "" && !isNaN(Number(state.priceMax)) && price > Number(state.priceMax)) {
                    return false;
                }
                if (q) {
                    var haystack = (lot.title + " " + lot.description + " " + categoryName(lot.category) + " " + lot.seller).toLowerCase();
                    if (haystack.indexOf(q) === -1) {
                        return false;
                    }
                }
                return true;
            });

            result.sort(function (a, b) {
                if (state.sort === "price-asc") {
                    return currentPrice(a) - currentPrice(b);
                }
                if (state.sort === "price-desc") {
                    return currentPrice(b) - currentPrice(a);
                }
                if (state.sort === "title") {
                    return a.title.localeCompare(b.title, "ru");
                }
                if (state.sort === "ending") {
                    var aActive = a.type === "auction" && !isAuctionEnded(a);
                    var bActive = b.type === "auction" && !isAuctionEnded(b);
                    if (aActive && bActive) {
                        return a.endsAt - b.endsAt;
                    }
                    if (aActive !== bActive) {
                        return aActive ? -1 : 1;
                    }
                    return b.id - a.id;
                }
                var bidDiff = (b.bids ? b.bids.length : 0) - (a.bids ? a.bids.length : 0);
                return bidDiff !== 0 ? bidDiff : b.id - a.id;
            });
            return result;
        }

        function render() {
            var all = getLots().length;
            var result = filteredLots();
            if (meta) {
                meta.textContent = "Найдено " + result.length + " " + plural(result.length, ["лот", "лота", "лотов"]) + " из " + all;
            }
            if (!result.length) {
                grid.innerHTML = emptyState("Ничего не найдено", "Попробуйте изменить категорию, цену или поисковый запрос.", "catalog.html", "Сбросить фильтры");
            } else {
                grid.innerHTML = result.slice(0, state.visible).map(lotCard).join("");
            }
            if (loadMoreWrap) {
                loadMoreWrap.hidden = result.length <= state.visible;
            }
        }

        function resetFilters() {
            state.q = "";
            state.type = "";
            state.categories = [];
            state.condition = "";
            state.priceMin = "";
            state.priceMax = "";
            state.sort = "popular";
            state.visible = 6;
            searchInput.value = "";
            sortSelect.value = "popular";
            conditionSelect.value = "";
            priceMinInput.value = "";
            priceMaxInput.value = "";
            renderCategoryFilters();
            syncChips();
            render();
        }

        renderCategoryFilters();
        syncChips();

        categoryBox.addEventListener("change", function () {
            var checked = categoryBox.querySelectorAll("input:checked");
            state.categories = [];
            for (var i = 0; i < checked.length; i++) {
                state.categories.push(checked[i].value);
            }
            state.visible = 6;
            render();
        });

        conditionSelect.addEventListener("change", function () {
            state.condition = this.value;
            state.visible = 6;
            render();
        });

        function applyPrice() {
            state.priceMin = priceMinInput.value.trim();
            state.priceMax = priceMaxInput.value.trim();
            state.visible = 6;
            render();
        }

        if (form) {
            form.addEventListener("submit", function (event) {
                event.preventDefault();
                applyPrice();
            });
        }
        priceMinInput.addEventListener("change", applyPrice);
        priceMaxInput.addEventListener("change", applyPrice);

        searchInput.addEventListener("input", function () {
            state.q = this.value;
            state.visible = 6;
            render();
        });

        sortSelect.addEventListener("change", function () {
            state.sort = this.value;
            state.visible = 6;
            render();
        });

        chips.addEventListener("click", function (event) {
            var button = event.target.closest("[data-type]");
            if (!button) {
                return;
            }
            state.type = button.getAttribute("data-type");
            state.visible = 6;
            syncChips();
            render();
        });

        resetBtn.addEventListener("click", resetFilters);

        loadMoreBtn.addEventListener("click", function () {
            state.visible += 6;
            render();
        });

        document.addEventListener("raritet:tick-ended", render);
        render();
    }

    function initLot() {
        var root = $("lotRoot");
        var id = Number(new URLSearchParams(window.location.search).get("id"));
        var lot = getLot(id);

        if (!lot) {
            var crumb = $("crumbTitle");
            if (crumb) {
                crumb.textContent = "Лот не найден";
            }
            root.innerHTML = emptyState("Лот не найден", "Возможно, он был удалён или ссылка неверна.", "catalog.html", "Перейти в каталог");
            return;
        }

        var crumbTitle = $("crumbTitle");
        if (crumbTitle) {
            crumbTitle.textContent = lot.title;
        }
        document.title = lot.title + " — Раритет";

        function factsHtml() {
            return '<div class="lot__facts">' +
                '<div class="lot-fact"><div class="lot-fact__label">Категория</div><div class="lot-fact__value">' + escapeHtml(categoryName(lot.category)) + "</div></div>" +
                '<div class="lot-fact"><div class="lot-fact__label">Год выпуска</div><div class="lot-fact__value">' + lot.year + " г.</div></div>" +
                '<div class="lot-fact"><div class="lot-fact__label">Состояние</div><div class="lot-fact__value">' + escapeHtml(lot.condition) + "</div></div>" +
            "</div>";
        }

        function panelHtml() {
            var user = currentUser();
            var ended = isAuctionEnded(lot);
            var price = currentPrice(lot);
            var mine = Boolean(user && lot.sellerId === user.id);

            if (lot.type === "auction") {
                var timerHtml = ended
                    ? '<span class="timer timer--ended">Завершён</span>'
                    : '<span class="timer ' + (lot.endsAt - Date.now() <= 3600000 ? "is-ending" : "") + '" data-ends="' + lot.endsAt + '">' + formatTimeLeft(lot.endsAt) + "</span>";
                var html = '<div class="bid-panel">' +
                    '<div class="bid-panel__top"><div>' +
                        '<div class="bid-panel__label">' + (ended ? "Итоговая цена" : "Текущая ставка") + "</div>" +
                        '<div class="bid-panel__price">' + formatPrice(price) + "</div>" +
                        '<div class="bid-panel__meta">Ставок: ' + lot.bids.length + " · шаг " + formatPrice(lot.step) + "</div>" +
                    "</div>" +
                    '<div class="bid-panel__timer">' + timerHtml + '<div class="bid-panel__meta">' + (ended ? "Торги окончены" : "До окончания") + "</div></div>" +
                    "</div>";

                if (ended) {
                    var winner = auctionWinner(lot);
                    html += '<div class="bid-hint">' + (winner
                        ? "Победитель: " + escapeHtml((userById(winner.userId) || { fullName: "Коллекционер" }).fullName) + " — " + formatPrice(winner.amount)
                        : "Аукцион завершён без ставок") + "</div>";
                } else if (mine) {
                    html += '<div class="bid-hint">Это ваш лот — вы не можете делать ставки.</div>';
                } else if (!user) {
                    html += '<a class="btn btn--gold" href="login.html?next=' + encodeURIComponent("lot.html?id=" + lot.id) + '">Войти и сделать ставку</a>' +
                        '<div class="bid-hint">Минимальная ставка: ' + formatPrice(price + lot.step) + "</div>";
                } else {
                    var minBid = price + lot.step;
                    html += '<form class="bid-form" id="bidForm" novalidate>' +
                        '<input id="bidAmount" type="number" min="' + minBid + '" step="1" placeholder="Ваша ставка, от ' + minBid + '" aria-label="Сумма ставки" required>' +
                        '<button class="btn btn--gold" type="submit">Сделать ставку</button>' +
                        "</form>" +
                        '<div class="bid-hint">Минимальная ставка: ' + formatPrice(minBid) + " (текущая цена + шаг " + formatPrice(lot.step) + ")</div>";
                }
                html += '<div class="bid-message" id="bidMessage" role="alert"></div>';
                html += "</div>";
                return html;
            }

            var sold = Boolean(lot.soldTo);
            var buyer = sold ? userById(lot.soldTo) : null;
            var buyHtml = '<div class="buy-panel">' +
                '<div class="buy-panel__price">' + formatPrice(lot.price) + "</div>";
            if (sold) {
                buyHtml += '<div class="buy-panel__status">Продан' + (buyer ? ": " + escapeHtml(buyer.fullName) : "") + "</div>";
            } else if (mine) {
                buyHtml += '<p class="buy-panel__note">Это ваш лот — он выставлен на продажу по фиксированной цене.</p>';
            } else if (!user) {
                buyHtml += '<p class="buy-panel__note">Войдите, чтобы оформить покупку.</p>' +
                    '<a class="btn btn--gold" href="login.html?next=' + encodeURIComponent("lot.html?id=" + lot.id) + '">Войти и купить</a>';
            } else {
                buyHtml += '<p class="buy-panel__note">Фиксированная цена. Оформление покупки происходит сразу.</p>' +
                    '<button class="btn btn--gold" type="button" data-buy="' + lot.id + '">Купить сейчас</button>';
            }
            buyHtml += '<div class="bid-message" id="lotMessage" role="alert"></div></div>';
            return buyHtml;
        }

        function bidsHtml() {
            if (lot.type !== "auction") {
                return "";
            }
            var user = currentUser();
            var map = usersMap();
            var rows = lot.bids.slice().reverse().slice(0, 8).map(function (bid) {
                var bidder = map[bid.userId];
                return '<div class="bid-row' + (user && bid.userId === user.id ? " bid-row--mine" : "") + '">' +
                    '<span class="bid-row__who">' + escapeHtml(bidder ? bidder.fullName : "Коллекционер") + "</span>" +
                    '<span class="bid-row__amount">' + formatPrice(bid.amount) + "</span>" +
                    '<span class="bid-row__time">' + formatDateTime(bid.at) + "</span>" +
                "</div>";
            }).join("");
            return '<div class="bids"><h2 class="bids__title">История ставок</h2><div class="bids__list">' +
                (rows || '<div class="bid-hint" style="color: var(--muted)">Ставок пока нет — станьте первым.</div>') +
                "</div></div>";
        }

        function render() {
            var user = currentUser();
            var fav = isFavorite(user, lot.id);
            var ended = isAuctionEnded(lot);
            var sold = Boolean(lot.soldTo);

            var badges = "";
            if (lot.type === "auction") {
                badges = ended ? '<span class="badge badge--ended">Аукцион завершён</span>' : '<span class="badge badge--auction">Аукцион</span>';
            } else {
                badges = sold ? '<span class="badge badge--sold">Продан</span>' : '<span class="badge badge--buy">Фиксированная цена</span>';
            }

            root.innerHTML = '<article class="lot">' +
                '<div class="lot__gallery">' +
                    '<img src="' + lot.image + '" alt="' + escapeHtml(lot.title) + '">' +
                    '<span class="lot-card__badges">' + badges + "</span>" +
                    '<button class="fav-btn' + (fav ? " is-active" : "") + '" type="button" data-fav="' + lot.id + '" aria-label="В избранное" aria-pressed="' + (fav ? "true" : "false") + '">' + ICONS.heart + "</button>" +
                "</div>" +
                '<div class="lot__info">' +
                    '<div class="lot__meta"><span class="price-label" style="letter-spacing:0.08em; text-transform:uppercase; font-size:11px; color:var(--wine); font-weight:700">' + escapeHtml(categoryName(lot.category)) + "</span></div>" +
                    '<h1 class="lot__title">' + escapeHtml(lot.title) + "</h1>" +
                    factsHtml() +
                    '<p class="lot__desc">' + escapeHtml(lot.description) + "</p>" +
                    '<p style="font-size:13px; color:var(--muted); margin-bottom:16px">Продавец: <b style="color:var(--text)">' + escapeHtml(lot.seller) + "</b></p>" +
                    panelHtml() +
                    '<button class="fav-toggle' + (fav ? " is-active" : "") + '" type="button" data-fav="' + lot.id + '" aria-pressed="' + (fav ? "true" : "false") + '">' +
                        ICONS.heart.replace('class="icon"', 'class="icon' + (fav ? " is-filled" : "") + '"') +
                        "<span>" + (fav ? "В избранном" : "В избранное") + "</span>" +
                    "</button>" +
                    bidsHtml() +
                "</div>" +
            "</article>";

            var bidForm = $("bidForm");
            if (bidForm) {
                bidForm.addEventListener("submit", handleBid);
            }
            var buyBtn = root.querySelector("[data-buy]");
            if (buyBtn) {
                buyBtn.addEventListener("click", handleBuy);
            }
        }

        function showLotMessage(message, isOk) {
            var messageNode = $("bidMessage") || $("lotMessage");
            if (!messageNode) {
                return;
            }
            messageNode.textContent = message;
            messageNode.className = "bid-message is-visible " + (isOk ? "bid-message--ok" : "bid-message--error");
        }

        function handleBid(event) {
            event.preventDefault();
            var user = currentUser();
            if (!user) {
                window.location.href = "login.html?next=" + encodeURIComponent("lot.html?id=" + lot.id);
                return;
            }
            var input = $("bidAmount");
            var amount = Math.floor(Number(input.value));
            var fresh = getLot(lot.id);
            if (!fresh || isAuctionEnded(fresh) || fresh.soldTo) {
                showLotMessage("Аукцион уже завершён.", false);
                return;
            }
            var price = currentPrice(fresh);
            var minimum = price + fresh.step;
            if (!amount || amount < minimum) {
                showLotMessage("Ставка должна быть не меньше " + formatPrice(minimum) + ".", false);
                return;
            }
            fresh.bids.push({ userId: user.id, amount: amount, at: Date.now() });
            var lots = getLots();
            for (var i = 0; i < lots.length; i++) {
                if (lots[i].id === fresh.id) {
                    lots[i] = fresh;
                }
            }
            saveLots(lots);
            lot = fresh;
            render();
            showToast("Ставка " + formatPrice(amount) + " принята");
            var msg = $("bidMessage");
            if (msg) {
                msg.textContent = "Ваша ставка " + formatPrice(amount) + " принята. Вы лидируете.";
                msg.className = "bid-message is-visible bid-message--ok";
            }
        }

        function handleBuy() {
            var user = currentUser();
            if (!user) {
                window.location.href = "login.html?next=" + encodeURIComponent("lot.html?id=" + lot.id);
                return;
            }
            var fresh = getLot(lot.id);
            if (!fresh || fresh.soldTo) {
                showLotMessage("Этот лот уже продан.", false);
                return;
            }
            if (!window.confirm("Купить «" + fresh.title + "» за " + formatPrice(fresh.price) + "?")) {
                return;
            }
            fresh.soldTo = user.id;
            fresh.soldAt = Date.now();
            var lots = getLots();
            for (var i = 0; i < lots.length; i++) {
                if (lots[i].id === fresh.id) {
                    lots[i] = fresh;
                }
            }
            saveLots(lots);
            lot = fresh;
            render();
            showToast("Покупка оформлена. Предмет ваш!");
        }

        function renderSimilar() {
            var section = $("similarSection");
            var grid = $("similarLots");
            if (!section || !grid) {
                return;
            }
            var similar = getLots().filter(function (item) {
                return item.category === lot.category && item.id !== lot.id;
            }).slice(0, 3);
            if (!similar.length) {
                section.hidden = true;
                return;
            }
            section.hidden = false;
            grid.innerHTML = similar.map(lotCard).join("");
        }

        document.addEventListener("raritet:tick-ended", function () {
            var fresh = getLot(lot.id);
            if (fresh) {
                lot = fresh;
                render();
            }
        });
        document.addEventListener("raritet:favorite-changed", function () {
            render();
        });

        render();
        renderSimilar();
    }

    function showAlert(node, message, isOk) {
        if (!node) {
            return;
        }
        if (!message) {
            node.classList.remove("is-visible");
            node.textContent = "";
            return;
        }
        node.textContent = message;
        node.classList.remove("form-alert--error", "form-alert--ok");
        node.classList.add(isOk ? "form-alert--ok" : "form-alert--error", "is-visible");
    }

    function setError(input, errorNode, message) {
        if (input) {
            input.classList.toggle("is-invalid", Boolean(message));
        }
        if (errorNode) {
            errorNode.textContent = message || "";
            errorNode.classList.toggle("is-visible", Boolean(message));
        }
    }

    function initLogin() {
        var form = $("loginForm");
        if (!form) {
            return;
        }
        var loginInput = $("loginName");
        var passwordInput = $("loginPassword");
        var alertNode = $("loginAlert");
        var notice = $("loginNotice");
        var errLogin = $("errLoginName");
        var errPassword = $("errLoginPassword");

        var params = new URLSearchParams(window.location.search);
        if (params.get("registered") === "1") {
            notice.textContent = "Аккаунт создан. Войдите в систему.";
            notice.classList.add("is-visible");
        }

        function clearErrors() {
            alertNode.classList.remove("is-visible");
            setError(loginInput, errLogin, "");
            setError(passwordInput, errPassword, "");
        }

        loginInput.addEventListener("input", clearErrors);
        passwordInput.addEventListener("input", clearErrors);

        form.addEventListener("submit", function (event) {
            event.preventDefault();
            clearErrors();
            notice.classList.remove("is-visible");

            var login = loginInput.value.trim();
            var password = passwordInput.value;
            var ok = true;
            if (!login) {
                setError(loginInput, errLogin, "Введите логин");
                ok = false;
            }
            if (!password) {
                setError(passwordInput, errPassword, "Введите пароль");
                ok = false;
            }
            if (!ok) {
                return;
            }

            var users = getUsers();
            var found = null;
            for (var i = 0; i < users.length; i++) {
                if (users[i].login.toLowerCase() === login.toLowerCase() && users[i].password === password) {
                    found = users[i];
                    break;
                }
            }
            if (!found) {
                alertNode.textContent = "Неверный логин или пароль. Проверьте раскладку клавиатуры.";
                alertNode.classList.add("is-visible");
                loginInput.classList.add("is-invalid");
                passwordInput.classList.add("is-invalid");
                return;
            }

            setSession(found.id);
            var next = params.get("next");
            if (next && next.indexOf("://") === -1 && next.indexOf("//") !== 0) {
                window.location.href = next;
            } else {
                window.location.href = "index.html";
            }
        });
    }

    function initRegister() {
        var form = $("registerForm");
        if (!form) {
            return;
        }
        var alertNode = $("registerAlert");
        var fields = {
            fullName: $("regFullName"),
            login: $("regLogin"),
            email: $("regEmail"),
            password: $("regPassword"),
            password2: $("regPassword2")
        };
        var errors = {
            fullName: $("errRegFullName"),
            login: $("errRegLogin"),
            email: $("errRegEmail"),
            password: $("errRegPassword"),
            password2: $("errRegPassword2")
        };
        var agree = $("regAgree");
        var errAgree = $("errRegAgree");

        function validate() {
            var ok = true;
            var v;

            v = fields.fullName.value.trim();
            if (!v) {
                setError(fields.fullName, errors.fullName, "Укажите имя и фамилию");
                ok = false;
            } else if (!/^[А-Яа-яЁёA-Za-z\s-]+$/.test(v)) {
                setError(fields.fullName, errors.fullName, "Имя может содержать только буквы, пробелы и дефис");
                ok = false;
            } else {
                setError(fields.fullName, errors.fullName, "");
            }

            v = fields.login.value.trim();
            if (!/^[a-zA-Z0-9]{4,}$/.test(v)) {
                setError(fields.login, errors.login, "Логин — латинские буквы и цифры, не менее 4 символов");
                ok = false;
            } else {
                var taken = getUsers().some(function (u) { return u.login.toLowerCase() === v.toLowerCase(); });
                if (taken) {
                    setError(fields.login, errors.login, "Такой логин уже занят");
                    ok = false;
                } else {
                    setError(fields.login, errors.login, "");
                }
            }

            v = fields.email.value.trim();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
                setError(fields.email, errors.email, "Укажите корректный e-mail");
                ok = false;
            } else {
                setError(fields.email, errors.email, "");
            }

            v = fields.password.value;
            if (v.length < 6) {
                setError(fields.password, errors.password, "Пароль — минимум 6 символов");
                ok = false;
            } else {
                setError(fields.password, errors.password, "");
            }

            if (fields.password2.value !== v || !fields.password2.value) {
                setError(fields.password2, errors.password2, "Пароли не совпадают");
                ok = false;
            } else {
                setError(fields.password2, errors.password2, "");
            }

            if (!agree.checked) {
                setError(null, errAgree, "Нужно согласие с правилами");
                ok = false;
            } else {
                setError(null, errAgree, "");
            }
            return ok;
        }

        Object.keys(fields).forEach(function (key) {
            fields[key].addEventListener("input", function () {
                setError(fields[key], errors[key], "");
            });
        });
        agree.addEventListener("change", function () {
            setError(null, errAgree, "");
        });

        form.addEventListener("submit", function (event) {
            event.preventDefault();
            showAlert(alertNode, "");
            if (!validate()) {
                showAlert(alertNode, "Проверьте правильность заполнения полей.");
                return;
            }
            var users = getUsers();
            users.push({
                id: "u" + Date.now(),
                fullName: fields.fullName.value.trim().replace(/\s+/g, " "),
                login: fields.login.value.trim(),
                email: fields.email.value.trim(),
                password: fields.password.value,
                favorites: []
            });
            saveUsers(users);
            window.location.href = "login.html?registered=1";
        });
    }

    function initAccount() {
        var user = currentUser();
        if (!user) {
            window.location.href = "login.html?next=" + encodeURIComponent("account.html");
            return;
        }

        var profile = $("profileCard");
        var tabsNode = $("accountTabs");
        var content = $("accountContent");
        var state = { tab: location.hash === "#favorites" ? "favorites" : "bids" };

        function myBidsLots(u) {
            return getLots().filter(function (lot) {
                return lot.bids && lot.bids.some(function (bid) { return bid.userId === u.id; });
            }).sort(function (a, b) { return b.id - a.id; });
        }

        function myLots(u) {
            return getLots().filter(function (lot) { return lot.sellerId === u.id; }).sort(function (a, b) { return b.id - a.id; });
        }

        function favoriteLots(u) {
            var ids = u.favorites || [];
            return getLots().filter(function (lot) { return ids.indexOf(lot.id) !== -1; });
        }

        function myMaxBid(lot, u) {
            var max = 0;
            for (var i = 0; i < lot.bids.length; i++) {
                if (lot.bids[i].userId === u.id && lot.bids[i].amount > max) {
                    max = lot.bids[i].amount;
                }
            }
            return max;
        }

        function bidStatus(lot, u) {
            var ended = isAuctionEnded(lot);
            var winner = auctionWinner(lot);
            var leader = winner && winner.userId === u.id;
            if (ended) {
                return { text: leader ? "Победа в аукционе" : (winner ? "Ставка перебита" : "Аукцион завершён без ставок"), ok: leader };
            }
            return leader ? { text: "Ваша ставка лидирует", ok: true } : { text: "Ставка перебита", ok: false };
        }

        function renderProfile(u) {
            profile.innerHTML =
                '<div class="profile__avatar">' + escapeHtml(initials(u.fullName)) + "</div>" +
                '<div class="profile__name">' + escapeHtml(u.fullName) + "</div>" +
                '<div class="profile__login">@' + escapeHtml(u.login) + " · " + escapeHtml(u.email) + "</div>" +
                '<div style="display:flex; flex-direction:column; gap:10px; margin-top:14px">' +
                    '<a class="btn btn--gold btn--sm" href="new-lot.html">Выставить лот</a>' +
                    '<button class="btn btn--ghost btn--sm" type="button" data-logout>Выйти из аккаунта</button>' +
                "</div>";
        }

        function renderTabs(u) {
            var defs = [
                { id: "bids", label: "Мои ставки", count: myBidsLots(u).length },
                { id: "lots", label: "Мои лоты", count: myLots(u).length },
                { id: "favorites", label: "Избранное", count: favoriteLots(u).length }
            ];
            tabsNode.innerHTML = defs.map(function (tab) {
                return '<button class="account-tab' + (state.tab === tab.id ? " is-active" : "") + '" type="button" role="tab" aria-selected="' +
                    (state.tab === tab.id ? "true" : "false") + '" data-account-tab="' + tab.id + '">' +
                    tab.label + ' <span class="account-tab__count">' + tab.count + "</span></button>";
            }).join("");
            var buttons = tabsNode.querySelectorAll("[data-account-tab]");
            for (var i = 0; i < buttons.length; i++) {
                buttons[i].addEventListener("click", function () {
                    state.tab = this.getAttribute("data-account-tab");
                    renderTabs(currentUser());
                    renderContent(currentUser());
                });
            }
        }

        function renderContent(u) {
            if (state.tab === "bids") {
                var lots = myBidsLots(u);
                if (!lots.length) {
                    content.innerHTML = emptyState("Ставок пока нет", "Найдите интересный лот на аукционе и сделайте первую ставку.", "catalog.html?type=auction", "Смотреть аукционы");
                    return;
                }
                content.innerHTML = '<div class="bids__list">' + lots.map(function (lot) {
                    var status = bidStatus(lot, u);
                    return '<div class="bid-row">' +
                        '<div><div class="bid-row__who"><a href="lot.html?id=' + lot.id + '">' + escapeHtml(lot.title) + "</a></div>" +
                        '<div class="bid-row__time">Ваша ставка: ' + formatPrice(myMaxBid(lot, u)) + " · Текущая: " + formatPrice(currentPrice(lot)) + " · " +
                        '<span style="color:' + (status.ok ? "var(--green)" : "var(--danger)") + '; font-weight:600">' + status.text + "</span></div></div>" +
                        '<a class="btn btn--sm btn--ghost" href="lot.html?id=' + lot.id + '">Открыть</a></div>';
                }).join("") + "</div>";
                return;
            }

            if (state.tab === "lots") {
                var my = myLots(u);
                if (!my.length) {
                    content.innerHTML = emptyState("У вас пока нет лотов", "Выставьте первый предмет на аукцион или по фиксированной цене.", "new-lot.html", "Выставить лот");
                    return;
                }
                content.innerHTML = '<div class="bids__list">' + my.map(function (lot) {
                    var statusText;
                    if (lot.type === "auction") {
                        statusText = isAuctionEnded(lot) ? "Аукцион завершён" : "Аукцион идёт · " + formatTimeLeft(lot.endsAt);
                    } else {
                        statusText = lot.soldTo ? "Продан" : "В продаже";
                    }
                    return '<div class="bid-row">' +
                        '<div><div class="bid-row__who"><a href="lot.html?id=' + lot.id + '">' + escapeHtml(lot.title) + "</a></div>" +
                        '<div class="bid-row__time">' + (lot.type === "auction" ? "Аукцион" : "Фиксированная цена") + " · " + formatPrice(currentPrice(lot)) + " · " + statusText + "</div></div>" +
                        '<a class="btn btn--sm btn--ghost" href="lot.html?id=' + lot.id + '">Открыть</a></div>';
                }).join("") + "</div>";
                return;
            }

            var favorites = favoriteLots(u);
            if (!favorites.length) {
                content.innerHTML = emptyState("В избранном пока пусто", "Нажимайте на сердечко у лота, чтобы сохранить его здесь.", "catalog.html", "Перейти в каталог");
                return;
            }
            content.innerHTML = '<div class="lots-grid">' + favorites.map(lotCard).join("") + "</div>";
        }

        function refresh() {
            var fresh = currentUser();
            if (!fresh) {
                window.location.href = "login.html?next=" + encodeURIComponent("account.html");
                return;
            }
            profile = $("profileCard");
            tabsNode = $("accountTabs");
            content = $("accountContent");
            renderProfile(fresh);
            renderTabs(fresh);
            renderContent(fresh);
        }

        window.__raritetAccountRefresh = refresh;
        refresh();
    }

    function initNewLot() {
        var form = $("newLotForm");
        if (!form) {
            return;
        }
        var user = currentUser();
        if (!user) {
            window.location.href = "login.html?next=" + encodeURIComponent("new-lot.html");
            return;
        }

        var alertNode = $("newLotAlert");
        var categorySelect = $("lotCategory");
        var titleInput = $("lotTitle");
        var conditionSelect = $("lotCondition");
        var yearInput = $("lotYear");
        var descriptionInput = $("lotDescription");
        var priceInput = $("lotPrice");
        var stepInput = $("lotStep");
        var durationSelect = $("lotDuration");
        var stepField = $("stepField");
        var durationField = $("durationField");
        var priceLabel = $("lotPriceLabel");
        var sellerInput = $("lotSeller");

        var errors = {
            title: $("errLotTitle"), category: $("errLotCategory"), condition: $("errLotCondition"),
            year: $("errLotYear"), description: $("errLotDescription"), price: $("errLotPrice"), step: $("errLotStep")
        };

        categorySelect.innerHTML = '<option value="">Выберите категорию</option>' + CATEGORIES.map(function (cat) {
            return '<option value="' + cat.id + '">' + escapeHtml(cat.name) + "</option>";
        }).join("");
        sellerInput.value = user.fullName;

        var typeInputs = form.querySelectorAll('input[name="lotType"]');
        function currentType() {
            var checked = form.querySelector('input[name="lotType"]:checked');
            return checked ? checked.value : "auction";
        }
        function applyType() {
            var type = currentType();
            var cards = form.querySelectorAll(".radio-card");
            for (var i = 0; i < cards.length; i++) {
                cards[i].classList.toggle("is-checked", cards[i].querySelector("input").checked);
            }
            if (type === "auction") {
                stepField.hidden = false;
                durationField.hidden = false;
                priceLabel.textContent = "Стартовая цена, ₽";
            } else {
                stepField.hidden = true;
                durationField.hidden = true;
                priceLabel.textContent = "Цена, ₽";
            }
        }
        for (var t = 0; t < typeInputs.length; t++) {
            typeInputs[t].addEventListener("change", applyType);
        }
        applyType();

        [titleInput, conditionSelect, yearInput, descriptionInput, priceInput, stepInput].forEach(function (input) {
            input.addEventListener("input", function () {
                input.classList.remove("is-invalid");
            });
            input.addEventListener("change", function () {
                input.classList.remove("is-invalid");
            });
        });

        form.addEventListener("submit", function (event) {
            event.preventDefault();
            showAlert(alertNode, "");
            var ok = true;

            function check(input, errorNode, message) {
                if (message) {
                    setError(input, errorNode, message);
                    ok = false;
                } else {
                    setError(input, errorNode, "");
                }
            }

            var title = titleInput.value.trim();
            check(titleInput, errors.title, title.length < 3 ? "Укажите название лота (не короче 3 символов)" : "");
            check(categorySelect, errors.category, categorySelect.value ? "" : "Выберите категорию");
            check(conditionSelect, errors.condition, conditionSelect.value ? "" : "Выберите состояние");
            var year = Number(yearInput.value);
            check(yearInput, errors.year, (yearInput.value === "" || !Number.isInteger(year) || year < 1500 || year > 2026) ? "Укажите год от 1500 до 2026" : "");
            var description = descriptionInput.value.trim();
            check(descriptionInput, errors.description, description.length < 10 ? "Опишите предмет (не короче 10 символов)" : "");
            var price = Number(priceInput.value);
            check(priceInput, errors.price, (!price || !Number.isInteger(price) || price < 1) ? "Укажите цену больше нуля" : "");

            var type = currentType();
            var step = Number(stepInput.value);
            if (type === "auction") {
                check(stepInput, errors.step, (!step || !Number.isInteger(step) || step < 1) ? "Шаг ставки — целое число больше нуля" : "");
                if (!errors.step.textContent && step >= price) {
                    setError(stepInput, errors.step, "Шаг должен быть меньше стартовой цены");
                    ok = false;
                }
            }

            if (!ok) {
                showAlert(alertNode, "Проверьте правильность заполнения полей.");
                var firstInvalid = form.querySelector(".is-invalid");
                if (firstInvalid) {
                    firstInvalid.focus();
                }
                return;
            }

            var lots = getLots();
            var maxId = 0;
            for (var i = 0; i < lots.length; i++) {
                if (lots[i].id > maxId) {
                    maxId = lots[i].id;
                }
            }
            var newId = maxId + 1;
            var category = categorySelect.value;
            var hours = Number(durationSelect.value);
            lots.push({
                id: newId,
                title: title,
                category: category,
                year: year,
                condition: conditionSelect.value,
                description: description,
                image: categoryById(category).image,
                seller: user.fullName,
                sellerId: user.id,
                type: type,
                startPrice: type === "auction" ? price : price,
                step: type === "auction" ? step : 0,
                price: price,
                endsAt: type === "auction" ? Date.now() + hours * 60 * 60 * 1000 : null,
                bids: [],
                soldTo: null,
                createdAt: Date.now()
            });
            saveLots(lots);
            window.location.href = "lot.html?id=" + newId;
        });
    }

    seedData();
    renderHeader();

    document.addEventListener("click", function (event) {
        var logoutButton = event.target.closest("[data-logout]");
        if (logoutButton) {
            event.preventDefault();
            clearSession();
            window.location.href = "index.html";
            return;
        }
        var favButton = event.target.closest("[data-fav]");
        if (favButton) {
            event.preventDefault();
            toggleFavorite(Number(favButton.getAttribute("data-fav")));
        }
    });

    window.setInterval(tickTimers, 1000);
    tickTimers();

    var page = document.body.getAttribute("data-page");
    if (page === "home") {
        initHome();
    } else if (page === "catalog") {
        initCatalog();
    } else if (page === "lot") {
        initLot();
    } else if (page === "account") {
        initAccount();
    } else if (page === "login") {
        initLogin();
    } else if (page === "register") {
        initRegister();
    } else if (page === "new-lot") {
        initNewLot();
    }
})();
