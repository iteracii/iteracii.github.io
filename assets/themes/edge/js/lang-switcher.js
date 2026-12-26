/**
 * Студия Грань — Модуль переключения языков (RU / EN)
 * Сохраняет выбранный язык в localStorage, переводит интерфейс и динамический контент.
 */
(function () {
    'use strict';

    // Текущий выбранный язык (по умолчанию RU)
    var currentLang = 'ru';
    try { currentLang = sessionStorage.getItem('gran_site_lang') || 'ru'; } catch (e) {}
    var requestedLang = new URLSearchParams(window.location.search).get('lang');
    if (requestedLang === 'ru' || requestedLang === 'en') currentLang = requestedLang;
    if (currentLang !== 'en') currentLang = 'ru';
    var dict = {};
    var isInitialized = false;

    // Загрузка словаря переводов
    function loadDictionary(callback) {
        if (window.__GRAN_DICT) {
            dict = window.__GRAN_DICT;
            if (callback) callback();
            return;
        }
        var xhr = new XMLHttpRequest();
        xhr.open('GET', '/assets/themes/edge/js/translations.json?v=20261223-en-cases', true);
        xhr.onreadystatechange = function () {
            if (xhr.readyState === 4) {
                if (xhr.status === 200 || xhr.status === 0) {
                    try {
                        dict = JSON.parse(xhr.responseText);
                        window.__GRAN_DICT = dict;
                    } catch (e) {
                        console.error('Gran i18n parse error:', e);
                    }
                }
                if (callback) callback();
            }
        };
        xhr.send();
    }

    // Сохранение исходного текста страницы перед первым переводом
    function cacheOriginals(root) {
        var walker = document.createTreeWalker(
            root,
            NodeFilter.SHOW_TEXT,
            {
                acceptNode: function (node) {
                    var parent = node.parentElement;
                    if (!parent) return NodeFilter.FILTER_REJECT;
                    var tag = parent.tagName.toLowerCase();
                    if (tag === 'script' || tag === 'style' || tag === 'svg' || tag === 'noscript') {
                        return NodeFilter.FILTER_REJECT;
                    }
                    if (parent.closest('.gran-lang-switch') || parent.closest('.gran-gyro-logo')) {
                        return NodeFilter.FILTER_REJECT;
                    }
                    return NodeFilter.FILTER_ACCEPT;
                }
            },
            false
        );

        var node;
        while ((node = walker.nextNode())) {
            if (typeof node._gran_orig === 'undefined') {
                node._gran_orig = node.nodeValue;
            }
        }

        if (typeof document._gran_orig_title === 'undefined') {
            document._gran_orig_title = document.title;
        }
    }

    // Поиск перевода для строки
    function translateString(str, toLang) {
        if (!str || typeof str !== 'string') return str;
        var trimmed = str.trim();
        if (!trimmed) return str;

        if (toLang === 'ru') {
            if (dict[trimmed]) {
                return str.replace(trimmed, dict[trimmed]);
            }
            // Нормализация множественных пробелов и переносов строк
            var normalized = trimmed.replace(/\s+/g, ' ').trim();
            for (var key in dict) {
                if (dict.hasOwnProperty(key)) {
                    if (key.replace(/\s+/g, ' ').trim() === normalized) {
                        return str.replace(trimmed, dict[key]);
                    }
                }
            }
        } else if (toLang === 'en') {
            // Обратный перевод из RU в EN
            var normalizedRu = trimmed.replace(/\s+/g, ' ').trim();
            for (var enKey in dict) {
                if (dict.hasOwnProperty(enKey)) {
                    var ruVal = dict[enKey];
                    if (ruVal === trimmed) {
                        return str.replace(trimmed, enKey);
                    }
                    if (ruVal.replace(/\s+/g, ' ').trim() === normalizedRu) {
                        return str.replace(trimmed, enKey);
                    }
                }
            }
        }
        return str;
    }

    // Применение перевода ко всему DOM
    function translateDOM(root, toLang) {
        cacheOriginals(root);

        // Перевод элементов с явными атрибутами data-ru / data-en (приоритетный путь)
        var attrNodes = Array.prototype.slice.call(root.querySelectorAll('[data-ru], [data-en]'));
        if (root.matches && root.matches('[data-ru], [data-en]')) attrNodes.unshift(root);
        for (var a = 0; a < attrNodes.length; a++) {
            var el = attrNodes[a];
            var value = (toLang === 'en') ? el.getAttribute('data-en') : el.getAttribute('data-ru');
            if (value === null) continue;
            // Templates put attributes on text leaves, not interactive containers.
            // Only animation-generated description spans may be replaced.
            if (el.children.length && !el.classList.contains('description')) continue;
            if (el.textContent !== value) el.textContent = value;
            // Синхронизируем всплывающую подсказку, если она объявлена
            if (el.hasAttribute('title')) {
                el.setAttribute('title', value);
            }
            // Абзацы заново разбиваем на строки-спаны для анимации
            if (el.classList && el.classList.contains('description') && typeof window.granSplitDescription === 'function') {
                window.granSplitDescription(el);
            }
        }

        ['placeholder', 'aria-label', 'alt', 'title', 'content'].forEach(function (attribute) {
            var selector = '[data-' + attribute + '-' + toLang + ']';
            var elements = Array.prototype.slice.call(root.querySelectorAll(selector));
            if (root.matches && root.matches(selector)) elements.unshift(root);
            elements.forEach(function (element) {
                element.setAttribute(attribute, element.getAttribute('data-' + attribute + '-' + toLang));
            });
        });

        var walker = document.createTreeWalker(
            root,
            NodeFilter.SHOW_TEXT,
            {
                acceptNode: function (node) {
                    var parent = node.parentElement;
                    if (!parent) return NodeFilter.FILTER_REJECT;
                    var tag = parent.tagName.toLowerCase();
                    if (parent.closest('script, style, svg, noscript')) {
                        return NodeFilter.FILTER_REJECT;
                    }
                    if (parent.closest('.gran-lang-switch') || parent.closest('.gran-gyro-logo')) {
                        return NodeFilter.FILTER_REJECT;
                    }
                    // Узлы внутри элементов с data-ru/data-en уже обработаны выше
                    if (parent.closest('[data-ru][data-en]')) {
                        return NodeFilter.FILTER_REJECT;
                    }
                    return NodeFilter.FILTER_ACCEPT;
                }
            },
            false
        );

        var node;
        while ((node = walker.nextNode())) {
            var baseText = (typeof node._gran_orig !== 'undefined') ? node._gran_orig : node.nodeValue;
            var translated = translateString(baseText, toLang);
            if (translated !== node.nodeValue) {
                node.nodeValue = translated;
            }
        }

        // Перевод заголовка вкладки document.title
        var baseTitle = (typeof document._gran_orig_title !== 'undefined') ? document._gran_orig_title : document.title;
        var title = document.querySelector('title');
        var newTitle = (title && title.getAttribute('data-' + toLang)) || translateString(baseTitle, toLang);
        if (newTitle !== document.title) {
            document.title = newTitle;
        }

        // Перевод кнопки меню
        var menuBtn = document.querySelector('.btn-toggle-menu');
        if (menuBtn && !menuBtn.querySelector('[data-ru], [data-en]') && !menuBtn.classList.contains('btn-close')) {
            if (toLang === 'ru') {
                menuBtn.textContent = 'Меню';
            } else if (toLang === 'en') {
                menuBtn.textContent = 'Menu';
            }
        }
    }

    function syncMenuLanguage() {
        var burger = document.querySelector('.btn-toggle-menu');
        if (!burger) return;
        var open = burger.classList.contains('btn-close');
        burger.setAttribute('aria-expanded', String(open));
        burger.setAttribute('aria-label', currentLang === 'en'
            ? (open ? 'Close menu' : 'Open menu')
            : (open ? 'Закрыть меню' : 'Открыть меню'));
    }

    // Привязка обработчиков событий переключения языка
    function bindSwitcherEvents() {
        // Делегирование кликов по кнопкам языка на уровне документа
        document.addEventListener('click', function (e) {
            var btn = e.target.closest('.gran-lang-btn');
            if (!btn) return;
            e.preventDefault();
            e.stopPropagation();

            var targetLang = btn.getAttribute('data-lang');
            if (!targetLang) return;
            setLanguage(targetLang);
        }, true);

        // Если в разметке страницы нет переключателя, добавляем его в навигацию
        var navList = document.querySelector('.nav-list');
        if (navList && !document.querySelector('.gran-lang-item')) {
            var li = document.createElement('li');
            li.className = 'list-item gran-lang-item';
            li.innerHTML =
                '<div class="gran-lang-switch">' +
                '<button type="button" class="gran-lang-btn' + (currentLang === 'ru' ? ' active' : '') + '" data-lang="ru">RU</button>' +
                '<span class="gran-lang-sep">/</span>' +
                '<button type="button" class="gran-lang-btn' + (currentLang === 'en' ? ' active' : '') + '" data-lang="en">EN</button>' +
                '</div>';
            navList.appendChild(li);
        }

        updateUIButtons(currentLang);
    }

    // Обновление активного класса кнопок
    function updateUIButtons(lang) {
        var buttons = document.querySelectorAll('.gran-lang-btn');
        for (var i = 0; i < buttons.length; i++) {
            var b = buttons[i];
            b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang));
            if (b.getAttribute('data-lang') === lang) {
                b.classList.add('active');
            } else {
                b.classList.remove('active');
            }
        }
    }

    // Смена языка
    function setLanguage(lang) {
        if (lang !== 'ru' && lang !== 'en') return;
        currentLang = lang;
        window.__GRAN_LANG = lang;
        try {
            sessionStorage.setItem('gran_site_lang', lang);
        } catch (e) {}

        updateUIButtons(lang);
        // Тег html[lang] и мета-адрес должны следовать за выбранным языком
        document.documentElement.setAttribute('lang', lang);
        var canonical = document.querySelector('link[rel=canonical]');
        var ogUrl = document.querySelector('meta[property="og:url"]');
        var base = ((canonical && canonical.getAttribute('href')) || '/').split('?')[0];
        var target = lang === 'ru' ? base : base + '?lang=' + lang;
        if (canonical) canonical.setAttribute('href', target);
        if (ogUrl) ogUrl.setAttribute('content', target);
        // Explicit template translations never depend on a network request.
        translateDOM(document.documentElement, lang);
        document.dispatchEvent(new CustomEvent('gran:languagechange', { detail: { lang: lang } }));
        // Legacy portfolio nodes still use the dictionary. Ignore stale requests.
        loadDictionary(function () {
            if (currentLang !== lang) return;
            translateDOM(document.documentElement, lang);
            document.dispatchEvent(new CustomEvent('gran:languagechange', { detail: { lang: lang } }));
        });
    }

    // Точка входа
    function init() {
        if (isInitialized) return;
        isInitialized = true;

        bindSwitcherEvents();
        document.addEventListener('gran:languagechange', syncMenuLanguage);
        var burger = document.querySelector('.btn-toggle-menu');
        if (burger) new MutationObserver(syncMenuLanguage).observe(burger, { attributes: true, attributeFilter: ['class'] });
        setLanguage(currentLang);

        // Translate newly inserted attribute-bearing content without polling.
        var observer = new MutationObserver(function (records) {
            var roots = [];
            records.forEach(function (record) {
                Array.prototype.forEach.call(record.addedNodes, function (node) {
                    if (node.nodeType === 1 && !node.closest('script, style, svg') &&
                        (node.matches('[data-ru], [data-en]') || node.querySelector('[data-ru], [data-en]'))) roots.push(node);
                });
            });
            if (!roots.length) return;
            observer.disconnect();
            roots.forEach(function (root) { translateDOM(root, currentLang); });
            observer.observe(document.body, { childList: true, subtree: true });
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
