/**
 * Статический каталог работ: фильтрация по категориям без WordPress AJAX.
 * Заменяет assets/themes/edge/js/load-more.js, который на статике не работает.
 */
(function () {
	'use strict';

	async function init() {
		var $ = window.jQuery;
		if (!$) return;

		var $links = $('.filters-list .filter-link');
		var $list = $('#contentResult ul.works-list');
		var $items = $list.children('li');
		var $preview = $items.clone();
		var isPreview = $list.attr('data-catalog') === 'preview';
		var catalogReady = isPreview ? fetch('/work.html').then(function (response) {
			if (!response.ok) throw new Error('Portfolio HTTP ' + response.status);
			return response.text();
		}).then(function (html) {
			var doc = new DOMParser().parseFromString(html, 'text/html');
			var items = doc.querySelectorAll('#contentResult ul.works-list > li[data-cats]');
			if (!items.length) throw new Error('Portfolio catalog is empty');
			$items = $(Array.from(items));
		}).catch(function (error) {
			console.error('Portfolio catalog unavailable:', error);
		}) : Promise.resolve();

		// Bind immediately so clicks during catalog loading are not lost.
		$links.on('click', async function (e) {
			e.preventDefault();
			$links.removeClass('active');
			$(this).addClass('active');
			await catalogReady;
			if (!$(this).hasClass('active')) return;
			var cat = $(this).data('category');
			if (isPreview) {
				var matches = cat === 'all' ? $preview : $items.filter(function () {
					return ($(this).data('cats') || '').split(' ').indexOf(cat) !== -1;
				});
				$list.empty().append(matches.clone().css({ opacity: 1, transform: 'none' }));
				if (window.ScrollTrigger) window.ScrollTrigger.refresh();
				return;
			}
			$items.each(function () {
				var el = $(this);
				var show = cat === 'all' || (el.data('cats') || '').split(' ').indexOf(cat) !== -1;
				el.stop(true, true).toggleClass('is-hidden', !show).css({ display: show ? '' : 'none', opacity: 1 });
			});
		});
		await catalogReady;

		// Счётчики реальных проектов по категориям
		var counts = { all: $items.length };
		$items.each(function () {
			($(this).data('cats') || '').split(' ').forEach(function (c) {
				if (!c) return;
				counts[c] = (counts[c] || 0) + 1;
			});
		});

		// Проставляем количества в фильтры
		$links.each(function () {
			var cat = $(this).data('category');
			var $txt = $(this).closest('.list-item').find('.quantity text');
			if ($txt.length && counts[cat] !== undefined) {
				$txt.text(counts[cat]);
			}
		});

	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
})();
