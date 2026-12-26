/**
 * portfolio page animation
 */
var sectionPortfolioAnimation = gsap.timeline({delay: 0.3});
gsap.set(".section-portfolio .filters-list .list-item", {opacity: 0});
sectionPortfolioAnimation.to(".section-portfolio .section-title", {duration: 0.65, opacity: 1, scale: 1})
    .to(".section-portfolio .filters-list", {duration: 1, opacity: 1, x: 0}, "<")
    .to(".section-portfolio .filters-list .list-item:first-child", {duration: 1, opacity: 1}, "<")
    .to(".section-portfolio .filters-list .list-item:nth-child(2)", {duration: 1, opacity: 1}, "-=1.1")
    .to(".section-portfolio .filters-list .list-item:nth-child(3)", {duration: 1, opacity: 1}, "-=1.1")
    .to(".section-portfolio .filters-list .list-item:nth-child(4)", {duration: 1, opacity: 1}, "-=1.1")
    .to(".section-portfolio .filters-list .list-item:nth-child(5)", {duration: 1, opacity: 1}, "-=1.1")
    .to(".section-portfolio .filters-list .list-item:nth-child(6)", {duration: 1, opacity: 1}, "-=1.1")
    .to(".section-portfolio .filters-list .list-item:nth-child(7)", {duration: 1, opacity: 1}, "-=1.1")

sectionPortfolioAnimation.to(".works-list .card-image img", {duration: 0.25, scale: 1, opacity: 1})

/**
 * parallax for project image
 */
$('.card-work img').each(function() {
    gsap.to($(this), {
        yPercent: -15,
        ease: "none",
        scrollTrigger: {
            trigger: $(this),
            scrub: true
        },
    });
});

var filterOnce = '';
$(window).on('scroll', function () {
    $(".section-portfolio .section-filter .number-wrapper text").each(function(i, el) {
        if ($(".section-portfolio .section-filter .number-wrapper text").visible(true) && $(filterOnce == '')) {
            $(el).css("animation-name", "stroke");
            filterOnce = true;
        }
    });
})

$(function() {
    $('.filters-list li:first').mouseenter().mouseleave();
})

var type = getUrlParameter('type');
if (type) {
    $(document).ready(function(){
        $('.filters-list .list-item #'+type).trigger('mouseover');
        $('.filters-list .list-item #'+type).trigger('click');
        window.history.replaceState(null, null, window.location.pathname);
    });
}

// $('.filters-list .list-item').hover(
//     function() {
//         var count = parseInt($(this).data('count'), 10) + 1;
//         $(this).data('count', count);
//         var countData = ($(this).data('count'));
//
//         if ($(this).children('.filter-link.active').length > 0 && countData > 1) {
//             return;
//         }
//
//         var title = $.trim($(this).text().replace(/\d+\s/g, ''));
//
//
//         if (title === 'Web design') {
//             title = 'design';
//         }
//
//         if (title === 'Mobile app') {
//             title = 'app';
//         }
//
//         doCountByHoverType(title);
//         $(this).children('#'+title.toLowerCase()).show();
//     }, function() {
//         var title = ($.trim($(this).text().replace(/\d+\s/g, '')));
//
//         if (title === 'Web design') {
//             title = 'design';
//         }
//
//         if (title === 'Mobile app') {
//             title = 'app';
//         }
//
//         $(this).children('#'+title.toLowerCase()).hide();
//     },
// );

// $('.filters-list .list-item').click(function( event ) {
//     if (type) {
//         $('.filters-list .list-item #'+type).trigger('mouseleave');
//         type = '';
//     }
//     var title = ($.trim($(this).text().replace(/\d+\s/g, '')));
//     window.location.hash = title.replace(/\s+/g, '-').toLowerCase();
//     event.preventDefault();
//     doContentByType(title, 6);
//     $('a.filter-link').removeClass('active');
//     $(this).children('a.filter-link').addClass('active');
// });

// $('.btn-load-more').click(function() {
//     let _this = $(this);
//     let data = {
//         'action' : "ajax_content_load",
//         'query': _this.attr('data-param-posts'),
//         'randomPosts': _this.attr('data-random-posts'),
//         'page': this_page,
//     }
//
//     $.ajax({
//         url: adminAjaxPath,
//         data: data,
//         success:function(data){
//             if (data) {
//                 $('#loadContent').append(data);
//                 this_page++;
//                 if (this_page === parseInt(_this.attr('data-max-pages'))) {
//                     _this.remove();
//                 }
//             } else {
//                 _this.remove();
//             }
//             $('#loadContent ul.works-list li.list-item').addClass('load-item');
//         }
//     });
// });

// function doCountByHoverType(type) {
//     var data = {
//         action : "ajax_count_hover_type",
//         type : type,
//     };
//
//     $.ajax({
//         url : adminAjaxPath,
//         data : data,
//         success: function(response) {
//             $('#'+type.toLowerCase()).html(response);
//         },
//         dataType: 'html'
//     });
// }

// function doContentByType(type, perPage) {
//     var data = {
//         action : "ajax_content",
//         type : type,
//         perPage : perPage,
//     };
//
//     $.ajax({
//         url : adminAjaxPath,
//         data : data,
//         success: function(response) {
//             $('button.btn-load-more').hide();
//             $('#contentResult').html(response);
//             $('#loadContent').html('');
//
//             gsap.timeline().to(".works-list .card-image img", {duration: 1.6, scale: 1, opacity: 1});
//
//             $('.card-work img').each(function() {
//                 gsap.to($(this), {
//                     yPercent: -20,
//                     ease: "none",
//                     scrollTrigger: {
//                         trigger: $(this),
//                         scrub: true
//                     },
//                 });
//             });
//         },
//         dataType: 'html'
//     });
// }

function getUrlParameter(sParam) {
    var sPageURL = window.location.search.substring(1),
        sURLVariables = sPageURL.split('&'),
        sParameterName,
        i;

    for (i = 0; i < sURLVariables.length; i++) {
        sParameterName = sURLVariables[i].split('=');

        if (sParameterName[0] === sParam) {
            return sParameterName[1] === undefined ? true : decodeURIComponent(sParameterName[1]);
        }
    }
}

// if (hash = document.URL.substr(document.URL.indexOf('#') + 1)) {
//     if(hash.indexOf('http')){
//         doContentByType(hash, 6);
//         $(function() {
//             $('.section-filter ul li a.filter-link').each(function() {
//                 if (hash === $(this).data('hash')) {
//                     $(this).trigger('mouseover');
//                     $(this).trigger('click');
//                     $(this).addClass('active');
//                     $(this).trigger('mouseleave');
//                 }
//             });
//         });
//     }
// }