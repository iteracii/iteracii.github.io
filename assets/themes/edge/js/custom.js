/**
 * Студия Грань — поведенческие доработки поверх темы.
 * Синхронизация ARIA-состояний и восстановление доступности интерактива.
 */
(function () {
    'use strict';

    /* ── FAQ: держим aria-expanded в соответствии с классом .active на карточке ── */
    function syncFaq(scope) {
        (scope || document).querySelectorAll('.card-question').forEach(function (card) {
            var btn = card.querySelector('.btn-icon');
            var body = card.querySelector('.card-body');
            if (!btn) return;
            var expanded = card.classList.contains('active');
            btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
            // имя кнопки меняется вместе с состоянием — скринридер читает действие, а не только вопрос
            if (btn.getAttribute('aria-label')) {
                var lang = document.documentElement.lang === 'en' ? 'en' : 'ru';
                var base = (btn.getAttribute('data-aria-label-' + lang) || btn.getAttribute('aria-label'))
                    .replace(/^(Показать|Скрыть) ответ: |^(Show|Hide) answer: /, '');
                var prefix = lang === 'en' ? (expanded ? 'Hide answer: ' : 'Show answer: ')
                    : (expanded ? 'Скрыть ответ: ' : 'Показать ответ: ');
                btn.setAttribute('aria-label', prefix + base);
            }
            if (body) body.hidden = !expanded;   // скрытый ответ не должен попадать в таб-порядок
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        syncFaq(document);
        document.addEventListener('gran:languagechange', function () { syncFaq(document); });

        // Клик по карточке меняет класс — отражаем это в ARIA
        document.addEventListener('click', function (e) {
            var card = e.target.closest ? e.target.closest('.card-question') : null;
            if (!card) return;
            // обработчик темы срабатывает раньше, поэтому обновляем на следующем кадре
            requestAnimationFrame(function () { syncFaq(card.parentNode); });
        });

        /* ── Мобильное меню: aria-expanded следует за фактическим состоянием ── */
        var burger = document.querySelector('.btn-toggle-menu');
        if (burger) {
            var body = document.body;
            var observer = new MutationObserver(function () {
                var open = burger.classList.contains('btn-close');
                burger.setAttribute('aria-expanded', open ? 'true' : 'false');
                var en = document.documentElement.lang === 'en';
                burger.setAttribute('aria-label', en ? (open ? 'Close menu' : 'Open menu')
                    : (open ? 'Закрыть меню' : 'Открыть меню'));
            });
            observer.observe(body, { attributes: true, attributeFilter: ['class'] });
        }

        /* ── Переключатель языка: aria-pressed на активной кнопке ── */
        var langBtns = document.querySelectorAll('.gran-lang-btn');
        langBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                langBtns.forEach(function (b) {
                    b.classList.toggle('active', b === btn);
                    b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
                });
                // Мета и адрес страницы должны следовать за выбранным языком
                var lang = btn.getAttribute('data-lang') || (btn.textContent.trim().toLowerCase() === 'en' ? 'en' : 'ru');
                var html = document.documentElement;
                if (html.getAttribute('lang') !== lang) html.setAttribute('lang', lang);

                var canonical = document.querySelector('link[rel=canonical]');
                var ogUrl = document.querySelector('meta[property="og:url"]');
                var base = (canonical ? canonical.getAttribute('href') : '/').split('?')[0];
                var target = lang === 'ru' ? base : base + '?lang=' + lang;
                if (canonical) canonical.setAttribute('href', target);
                if (ogUrl) ogUrl.setAttribute('content', target);
            });
        });

        /* ── Шоурил: полноэкранный показ и возврат ── */
        var video = document.getElementById('videoo');
        var playBtn = document.querySelector('.btn-videoo-play');
        var closeBtn = document.querySelector('.btn-videoo-close');

        /** Переключает полноэкранный режим и озвучивает состояние. */
        function setFullscreen(on) {
            var wrap = video && video.closest('.videoo-wrapper');
            if (!wrap) return;
            wrap.classList.toggle('is-fullscreen', on);
            document.body.classList.toggle('videoo-open', on);
            if (on) {
                if (video.requestFullscreen) video.requestFullscreen().catch(function () {});
                video.muted = false;
                video.controls = true;
                if (playBtn) playBtn.setAttribute('aria-expanded', 'true');
            } else {
                if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
                video.muted = true;
                video.controls = false;
                if (playBtn) playBtn.setAttribute('aria-expanded', 'false');
            }
        }

        if (playBtn) {
            playBtn.setAttribute('aria-expanded', 'false');
            playBtn.addEventListener('click', function () { setFullscreen(true); });
        }
        if (closeBtn) {
            closeBtn.addEventListener('click', function () { setFullscreen(false); });
        }
        // Esc закрывает показ — привычное поведение для клавиатуры
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && document.body.classList.contains('videoo-open')) setFullscreen(false);
        });
    });
})();
