/**
 * scroll to top on page reload
 */
window.$ = window.jQuery;
window.onunload = function () {
    $(".wrapper").fadeOut(550);
    $(window).scrollTop(0);
};

/**
 * reload safari browser on pressing back button (because of white screen)
 */
var isSafari = !!navigator.userAgent.match(/Version\/[\d\.]+.*Safari/);
isSafari && $(window).bind("pageshow", function(event) {
    if (event.originalEvent.persisted) {
        window.location.reload()
    }
});

/**
 * helpers
 */
var relatedWorksExist = $(".section-related-projects").length > 0;
var desktopResolution = $(window).width() > 1024;
var mobileResolution = $(window).width() < 576;

$(document).ready(function () {

    gsap.timeline().to(".wrapper", {duration: 0.55, opacity: 1, ease: "power1.inOut"})

    /**
     * header menu toggle
     */
    const header = document.querySelector('.header');
    const menu = header && header.querySelector('.menu-wrapper');
    const toggle = header && header.querySelector('.btn-toggle-menu');
    const logo = header && header.querySelector('#header-logo');
    const logoHome = logo && logo.parentNode;
    const mobileMenu = window.matchMedia('(max-width: 1100px)');

    function setMenu(open) {
        if (!menu || !toggle) return;
        open = open && mobileMenu.matches;
        clearTimeout(headerHideTimer);
        gsap.killTweensOf(header);
        gsap.set(header, {clearProps: 'transform,opacity,visibility'});
        header.style.position = 'fixed';
        header.classList.toggle('active', open);
        toggle.classList.toggle('btn-close', open);
        toggle.setAttribute('aria-expanded', String(open));
        const en = document.documentElement.lang === 'en';
        toggle.setAttribute('aria-label', en ? (open ? 'Close menu' : 'Open menu') : (open ? 'Закрыть меню' : 'Открыть меню'));
        document.body.classList.toggle('no-scroll', open);
        // CSS owns visibility at both breakpoints; never retain fadeToggle's display:none.
        $(menu).stop(true, true);
        ['display', 'opacity', 'visibility', 'transform'].forEach(prop => menu.style.removeProperty(prop));
        menu.scrollTop = 0;
        // Move the real logo into the scrolling overlay, then restore its original slot.
        if (logo && logoHome) (open ? menu : logoHome).prepend(logo);
        position = $(window).scrollTop();
        commonOnce.headerFix = true;
    }
    if (toggle) toggle.addEventListener('click', () => setMenu(!header.classList.contains('active')));
    mobileMenu.addEventListener('change', () => setMenu(false));
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && header && header.classList.contains('active')) {
            setMenu(false);
            toggle.focus();
        }
    });

    /**
     * video play
     */
    $('.video').parent().click(function () {
        if ($(this).children(".video").get(0).paused) {
            $(this).children(".video").get(0).play();
            $(this).children(".btn-video-play").fadeOut();
        } else {
            $(this).children(".video").get(0).pause();
            $(this).children(".btn-video-play").fadeIn();
        }
    });
});

/**
 * check if element is visible in viewport (false - if bottom part is visible, true - if top is visible(or whole element?))
 */
$.fn.visible = function (partial) {
    if (!this.length) return false;
    var $t = $(this),
        $w = $(window),
        viewTop = $w.scrollTop(),
        viewBottom = viewTop + $w.height(),
        _top = $t.offset().top + $t.height() * 0.25,
        _bottom = (_top + $t.height()) - $t.height() * 0.25,
        compareTop = partial === true ? _bottom : _top,
        compareBottom = partial === true ? _top : _bottom;

    return ((compareBottom <= viewBottom) && (compareTop >= viewTop));
};

/**
 * footer animation declaration
 */
var footerAnimation = function () {
    gsap.set(".footer", {opacity: 0, y: 150});
    gsap.timeline().to(".footer", {duration: 0.8, y: 0})
        .to(".footer", {duration: 1.2, opacity: 1, transition: .3}, "<")
}

/**
 * play animation once
 */
var commonOnce = {
    magic: '',
    footer: '',
    headerFix: true
}

/**
 * section-magic animation
 */
if (!mobileResolution) {
    var sectionMagicAnimation = gsap.timeline({delay: 0.2}).pause();
    gsap.set(".section-magic .circles-list .x-large", {xPercent: 34, scale: 0});
    gsap.set(".section-magic .arrow", {scale: 0, xPercent: 170});
    gsap.set(".section-magic .section-subtitle", {left: -1100});
    gsap.set(".section-magic .section-title", {right: -1500});
    gsap.set(".section-magic .circles-list .large", {scale: 0});
    gsap.set(".section-magic .circles-list .medium", {scale: 0});
    gsap.set(".section-magic .circles-list .small", {scale: 0});

    sectionMagicAnimation.to(".section-magic .circles-list .x-large", {duration: 0.8, scale: 1.12, ease: "back"})
        .to(".section-magic .section-subtitle", {duration: 1.1, left: 90}, "<")
        .to(".section-magic .arrow", {duration: 0.6, scale: 1, ease: "power2"}, "-=0.5")
        .to(".section-magic .circles-list", {duration: 0.1, backgroundColor: "#fff"}, "<")
        .to(".section-magic .circles-list .x-large", {duration: 0.4, scale: 1, xPercent: 0, ease: "power2"})
        .to(".section-magic .arrow", {duration: 0.7, xPercent: 0, ease: "power2"}, "<")
        .to(".section-magic .section-subtitle", {duration: 0.7, left: 0, ease: "power2"}, "<")
        .to(".section-magic .section-title", {duration: 0.7, right: 0, ease: "power2"}, "<")
        .to(".section-magic .circles-list .large", {duration: 1.4, scale: 1, ease: "circ"}, "-=0.3")
        .to(".section-magic .circles-list .large svg", {duration: 4, strokeDashoffset: 0, ease: "power4.out"}, "<")
        .to(".section-magic .circles-list .large", {duration: 2, rotate: 90, ease: "power4.out"}, "<")
        .to(".section-magic .circles-list .medium", {duration: 1.2, scale: 1, ease: "circ"}, "-=3.8")
        .to(".section-magic .circles-list .medium svg", {duration: 4, strokeDashoffset: 0, ease: "power4.out"}, "<")
        .to(".section-magic .circles-list .medium", {duration: 2, rotate: 90, ease: "power4.out"}, "<")
        .to(".section-magic .circles-list .small", {duration: 1.2, scale: 1, ease: "circ"}, "-=3.8")
        .to(".section-magic .circles-list .small svg", {duration: 2, strokeDashoffset: 0, ease: "power4.out"}, "<")
        .to(".section-magic .circles-list .small", {duration: 2, rotate: 90, ease: "power4.out"}, "<")
}

/**
 * animate header on scroll
 */
var headerHideTimer;
var position = $(window).scrollTop();
$(window).scroll(function() {
    if (document.querySelector(".single-project-page")) return;
    var scroll = $(window).scrollTop();
    if ($('.header').hasClass('active')) { position = scroll; return; }
    if(scroll > position) {
        if ($(window).scrollTop() >= 300 && commonOnce.headerFix == true) {
            gsap.timeline().to(".header", {yPercent: -120, duration: 0.5});
            clearTimeout(headerHideTimer);
            headerHideTimer = setTimeout(function () {
                $(".header").css("position", "absolute");
            }, 500);
            commonOnce.headerFix = '';
        }
    } else {
        if (commonOnce.headerFix == '') {
            gsap.timeline().to(".header", {duration: 0.5, yPercent: 0})
            $(".header").css("position", "fixed");
            commonOnce.headerFix = true;
        }
    }
    position = scroll;
});

$(window).on('scroll load', function () {
    if ($(".section-magic").length > 0 && commonOnce.magic == '' && ($(".section-magic .section-subtitle").visible(true)) && ($(window).width() > 576)) {
        sectionMagicAnimation.play();
        commonOnce.magic = true;
    }

    if (commonOnce.footer == '' && ($(".footer").length > 0) && ($(".footer").visible(true))) {
        footerAnimation();
        commonOnce.footer = true;
    }
})

if (mobileResolution) {
    $('.magic-wrapper').hide();
}

/**
 * bg animation functions declaration
 */
var darkBgOn = function () {
    $("body").addClass("bg-dark");
    $(".header").addClass("inverse");
}

var darkBgOff = function () {
    $("body").removeClass("bg-dark");
    $(".header").removeClass("inverse");
}

// fading page on going by pages
// $(document).on("click", ".logo, .nav-link, .card-work", function (e) {
$(document).on("click", ".logo, .nav-link", function (e) {
    e.preventDefault();
    $(".wrapper").fadeOut(550);
    var href = $(this).attr('href');
    setTimeout(function() {window.location = href}, 400)
});

// active nav-link in header for single-project page
if (~window.location.href.indexOf("work")) {
    $(".header .work-item").addClass('current_page_item current-menu-item');
}