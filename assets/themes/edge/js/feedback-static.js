/**
 * Студия Грань — отправка формы «Начать проект».
 * POST JSON на Formspree (без файловых вложений).
 */
(function () {
    'use strict';

    // Тексты статусов по текущему языку страницы
    var messagePairs = Object.create(null);
    function t(ru, en) {
        messagePairs[ru] = messagePairs[en] = { ru: ru, en: en };
        return window.__GRAN_LANG === 'en' ? en : ru;
    }

    function setMessage(element, text) {
        var pair = messagePairs[text];
        if (pair) {
            element.setAttribute('data-ru', pair.ru);
            element.setAttribute('data-en', pair.en);
        } else {
            element.removeAttribute('data-ru');
            element.removeAttribute('data-en');
        }
        element.textContent = text;
    }

    // Плавающая подпись поля: поднимается, если поле заполнено
    function updateLabel(input) {
        var label = input.parentElement.querySelector('label');
        if (!label) return;
        if (input.value.trim() !== '') {
            label.classList.add('freeze');   // подпись уходит наверх
        } else {
            label.classList.remove('freeze'); // подпись возвращается внутрь поля
        }
    }

    // Привязка контроля подписей ко всем полям формы
    function bindFields(form) {
        var fields = form.querySelectorAll('.form-control');
        for (var i = 0; i < fields.length; i++) {
            (function (input) {
                ['input', 'change', 'blur', 'focus'].forEach(function (evt) {
                    input.addEventListener(evt, function () { updateLabel(input); });
                });
                updateLabel(input); // начальное состояние при загрузке
            })(fields[i]);
        }
    }

    // Показ сообщения о результате отправки
    function showNote(form, text, isError) {
        var old = form.parentNode.querySelector('.message-success, .message-error');
        if (old) old.remove();   // не копим сообщения

        var note = document.createElement('div');
        note.className = isError ? 'message-error' : 'message-success';
        note.setAttribute('role', isError ? 'alert' : 'status');
        setMessage(note, text);
        form.parentNode.insertBefore(note, form.nextSibling);
        if (!isError) {
            setTimeout(function () {
                if (note.parentNode) note.remove();
            }, 4900);   // успех сам убирается через 4 секунды
        }
    }

    // Проверка полей перед отправкой; возвращает объект ошибок
    function validate(form) {
        var errors = {};
        var name = form.querySelector('#name');
        var email = form.querySelector('#email');
        var message = form.querySelector('#message');

        [[name, 'name'], [email, 'email'], [message, 'message']].forEach(function (pair) {
            var field = pair[0];
            if (!field) return;
            var row = field.closest('.form-row');
            var value = field.value.trim();
            var bad = value === '';
            if (pair[1] === 'email' && !bad) bad = !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(value);
            if (pair[1] === 'message' && !bad) bad = value.length < 10;
            if (bad) {
                row.classList.add('has-error');
                errors[pair[1]] = true;
            } else {
                row.classList.remove('has-error');
            }
        });
        return errors;
    }

    // Собираем выбранные теги-чипы
    function selectedTags(form) {
        var values = [];
        var boxes = form.querySelectorAll('input[type="checkbox"]');
        for (var i = 0; i < boxes.length; i++) {
            if (boxes[i].checked) values.push(boxes[i].value);
        }
        return values;
    }

    // Сбор JSON-пейлоя для Formspree (без файлов)
    function buildPayload(form) {
        return {
            name: (form.querySelector('#name') || {}).value || '',
            email: (form.querySelector('#email') || {}).value || '',
            message: (form.querySelector('#message') || {}).value || '',
            interests: selectedTags(form).join(', ')
        };
    }

    // Отправка формы на Formspree без перезагрузки страницы
    function bindSubmit(form) {
        var submit = form.querySelector('#submit-feedback');

        form.addEventListener('submit', function (e) {
            e.preventDefault();   // отправляем через fetch

            var errors = validate(form);
            if (Object.keys(errors).length) {
                showNote(form, t('Проверьте выделенные поля', 'Please check the highlighted fields'), true);
                var firstBad = form.querySelector('.form-row.has-error .form-control');
                if (firstBad) firstBad.focus();
                return;
            }

            var label = submit ? submit.querySelector('span') : null;
            if (submit) submit.disabled = true;   // защита от двойной отправки
            if (label) setMessage(label, t('Отправляем…', 'Sending…'));

            var payload = buildPayload(form);

            fetch('https://formspree.io/f/mdezljol', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify(payload)
            })
                .then(function (res) {
                    return res.json().catch(function () { return {}; }).then(function (body) {
                        return { status: res.status, body: body };
                    });
                })
                .then(function (r) {
                    if (r.status === 200 && r.body.ok) {
                        showNote(form, t('Спасибо! Ваша заявка отправлена.', 'Thank you! Your request has been sent.'), false);
                        form.reset();
                        var labels = form.querySelectorAll('label.freeze');
                        for (var i = 0; i < labels.length; i++) labels[i].classList.remove('freeze');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                        return;
                    }
                    // Неуспех — логируем и показываем текст
                    console.error('Formspree error:', r.status, r.body);
                    var text = r.status === 429
                        ? t('Слишком много заявок. Попробуйте позже.', 'Too many requests. Try again later.')
                        : r.status === 422
                            ? t('Проверьте поля формы.', 'Please check the form fields.')
                            : t('Не удалось отправить. Напишите мне в Telegram.', 'Could not send. Message us on Telegram.');
                    showNote(form, text, true);
                })
                .catch(function () {
                    // Сеть недоступна — предлагаем резервный канал
                    showNote(form, t('Нет связи с сервером. Напишите мне в Telegram.', 'No connection. Message us on Telegram.'), true);
                })
                .finally(function () {
                    if (submit) submit.disabled = false;
                    if (label) setMessage(label, t('Отправить', 'Send'));
                });
        });
    }

    function init() {
        var form = document.getElementById('feedback');
        if (!form) return;
        bindFields(form);
        bindSubmit(form);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
