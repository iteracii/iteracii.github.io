jQuery(document).ready(function ($) {
	const $filterLinks = $('.filters-list .filter-link');
	const $contentResult = $('#contentResult ul.works-list');
	const $loadMoreBtn = $('#loadMoreBtn');
	let isLoading = false;
	let scrollDelayTimer = null;

	function updateLoadMoreButton(hasMore) {
		if (hasMore) {
			$loadMoreBtn.show().prop('disabled', false);
			$loadMoreBtn.find('.btn-label').text('View More');
		} else {
			$loadMoreBtn.hide();
		}
	}

	const initialHasMore = $loadMoreBtn.data('max-pages') > 1;
	updateLoadMoreButton(initialHasMore);

	$filterLinks.on('click', function (e) {
		e.preventDefault();

		$filterLinks.removeClass('active');
		$(this).addClass('active');

		const category = $(this).data('category');

		const data = {
			action: 'filter_projects',
			category: category,
		};

		$.ajax({
			url: my_ajax_object.ajax_url,
			method: 'POST',
			data: data,
			dataType: 'json',
			success: function (response) {
				if (response.success) {
					$contentResult.html(response.data.html);

					const $newItems = $contentResult.find('li');
					animateNewItems($newItems);

					$loadMoreBtn.data('page', 1);
					updateLoadMoreButton(response.data.has_more);
				} else {
					$contentResult.html('<li>Error loading projects.</li>');
					$loadMoreBtn.hide();
				}
			},
			error: function () {
				$contentResult.html('<li>Error loading projects.</li>');
				$loadMoreBtn.hide();
			}
		});
	});

	function animateNewItems($items) {
		$items.css({
			opacity: 0,
			transform: 'scale(0.85)',
			display: 'block'
		});

		$items.each(function (index) {
			const $el = $(this);
			setTimeout(() => {
				$el.animate({ opacity: 1 }, {
					duration: 400,
					step: function (now) {
						const scale = 0.85 + 0.15 * now;
						$el.css('transform', 'scale(' + scale + ')');
					}
				});
			}, index * 100);
		});
	}

	function loadMorePosts(triggeredByClick = false) {
		if (isLoading) return;
		const page = parseInt($loadMoreBtn.data('page'), 10);
		const activeCategory = $('.filter-link.active').data('category') || 'all';

		if (!$loadMoreBtn.is(':visible')) return;

		isLoading = true;
		$loadMoreBtn.prop('disabled', true);
		$loadMoreBtn.find('.btn-label').text('Loading...');

		const data = {
			action: 'load_more_projects',
			page: page + 1,
			category: activeCategory,
		};

		$.ajax({
			url: my_ajax_object.ajax_url,
			method: 'POST',
			data: data,
			dataType: 'json',
			success: function (response) {
				if (response.success && $.trim(response.data.html)) {
					const $newItems = $(response.data.html).css('display', 'none');
					$contentResult.append($newItems);
					animateNewItems($newItems);

					$loadMoreBtn.data('page', page + 1);
					updateLoadMoreButton(response.data.has_more);

					// if (triggeredByClick) {
					// 	$('html, body').animate({
					// 		scrollTop: $loadMoreBtn.offset().top - 50
					// 	}, 2400);
					// }

					$loadMoreBtn.prop('disabled', false);
					$loadMoreBtn.find('.btn-label').text('View More');
				} else {
					$loadMoreBtn.hide();
				}
				isLoading = false;
			},
			error: function () {
				$loadMoreBtn.prop('disabled', false);
				$loadMoreBtn.find('.btn-label').text('Error. Try Again');
				isLoading = false;
			}
		});
	}

	$loadMoreBtn.on('click', function () {
		loadMorePosts(true);
	});

	// $(window).on('scroll', function () {
	// 	if (scrollDelayTimer) clearTimeout(scrollDelayTimer);
	//
	// 	scrollDelayTimer = setTimeout(function () {
	// 		const scrollPosition = $(window).scrollTop() + $(window).height();
	// 		const nearBottom = $(document).height() - 100;
	//
	// 		if (scrollPosition >= nearBottom) {
	// 			loadMorePosts();
	// 		}
	// 	}, 300);
	// });

	$(document).on('mouseenter', '.filters-list .list-item', function () {
		$(this).find('.quantity').stop(true, true).fadeIn(100);
	});
	$(document).on('mouseleave', '.filters-list .list-item', function () {
		$(this).find('.quantity').stop(true, true).fadeOut(100);
	});
});
