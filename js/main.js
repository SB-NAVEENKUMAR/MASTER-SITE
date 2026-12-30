if (typeof AOS !== 'undefined') {
	AOS.init({
		duration: 600,
		easing: 'ease-out',
		once: true,
		disable: function () {
			return window.innerWidth < 768;
		}
	});
}

(function ($) {
	"use strict";

	var isTouchOrMobile = window.matchMedia('(max-width: 1024px)').matches ||
		window.matchMedia('(pointer: coarse)').matches;

	// Run heavy parallax plugins ONLY on desktop non-touch screens
	if (!isTouchOrMobile) {
		if ($.fn.stellar) {
			$(window).stellar({
				responsive: true,
				parallaxBackgrounds: true,
				parallaxElements: true,
				horizontalScrolling: false,
				hideDistantElements: false,
				scrollProperty: 'scroll'
			});
		}
		if (typeof $.Scrollax === 'function') {
			$.Scrollax();
		}
	}

	var fullHeight = function () {
		var setH = function () {
			$('.js-fullheight').css('height', window.innerHeight);
		};
		setH();
		var resizeTimer;
		window.addEventListener('resize', function () {
			clearTimeout(resizeTimer);
			resizeTimer = setTimeout(setH, 150);
		}, { passive: true });
	};
	fullHeight();

	// Instant Loader Hide (never stall mobile load)
	var loader = function () {
		var $loader = $('#ftco-loader');
		if ($loader.length > 0) {
			$loader.removeClass('show');
		}
	};
	loader();

	// Burger Menu
	var burgerMenu = function () {
		$('body').on('click', '.js-fh5co-nav-toggle', function (event) {
			event.preventDefault();
			if ($('#ftco-nav').is(':visible')) {
				$(this).removeClass('active');
			} else {
				$(this).addClass('active');
			}
		});
	};
	burgerMenu();

	var onePageClick = function () {
		$(document).on('click', '#ftco-nav a[href^="#"]', function (event) {
			var target = $($.attr(this, 'href'));
			if (!target.length) return;
			event.preventDefault();
			$('html, body').animate({
				scrollTop: target.offset().top - 70
			}, 450);
		});
	};
	onePageClick();

	var carousel = function () {
		if (!$.fn.owlCarousel || !$('.home-slider').length) return;
		$('.home-slider').owlCarousel({
			loop: true,
			autoplay: true,
			autoplayTimeout: 5500,
			margin: 0,
			animateOut: 'fadeOut',
			animateIn: 'fadeIn',
			nav: false,
			autoplayHoverPause: false,
			items: 1,
			navText: ["<span class='ion-md-arrow-back'></span>", "<span class='ion-chevron-right'></span>"],
			responsive: {
				0: { items: 1 },
				600: { items: 1 },
				1000: { items: 1 }
			},
			touchDrag: false,
			mouseDrag: false
		});
	};
	carousel();

	if (!isTouchOrMobile) {
		$('nav .dropdown').hover(function () {
			var $this = $(this);
			$this.addClass('show');
			$this.find('> a').attr('aria-expanded', true);
			$this.find('.dropdown-menu').addClass('show');
		}, function () {
			var $this = $(this);
			$this.removeClass('show');
			$this.find('> a').attr('aria-expanded', false);
			$this.find('.dropdown-menu').removeClass('show');
		});
	}

	// Passive rAF-throttled scroll navbar state
	var scrollWindow = function () {
		var navbar = $('.ftco_navbar');
		var sd = $('.js-scroll-wrap');
		var ticking = false;

		var updateNav = function () {
			var st = window.pageYOffset || document.documentElement.scrollTop;
			if (st > 150) {
				navbar.addClass('scrolled');
			} else {
				navbar.removeClass('scrolled sleep');
			}
			if (st > 350) {
				navbar.addClass('awake');
				if (sd.length > 0) sd.addClass('sleep');
			} else {
				navbar.removeClass('awake');
				if (st > 150) navbar.addClass('sleep');
				if (sd.length > 0) sd.removeClass('sleep');
			}
			ticking = false;
		};

		window.addEventListener('scroll', function () {
			if (!ticking) {
				window.requestAnimationFrame(updateNav);
				ticking = true;
			}
		}, { passive: true });
	};
	scrollWindow();

	var counter = function () {
		if (!$.fn.waypoint || !$.fn.animateNumber || !$('.number').length) return;
		$('#section-counter, .hero-wrap, .ftco-counter, .ftco-about').waypoint(function (direction) {
			if (direction === 'down' && !$(this.element).hasClass('ftco-animated')) {
				var comma_separator_number_step = $.animateNumber.numberStepFactories.separator(',');
				$('.number').each(function () {
					var $this = $(this),
						num = $this.data('number');
					$this.animateNumber({
						number: num,
						numberStep: comma_separator_number_step
					}, 2200);
				});
			}
		}, { offset: '95%' });
	};
	counter();

	var contentWayPoint = function () {
		if (!$.fn.waypoint) {
			$('.ftco-animate').addClass('ftco-animated fadeInUp');
			return;
		}
		$('.ftco-animate').waypoint(function (direction) {
			if (direction === 'down' && !$(this.element).hasClass('ftco-animated')) {
				$(this.element).addClass('item-animate');
				setTimeout(function () {
					$('body .ftco-animate.item-animate').each(function (k) {
						var el = $(this);
						setTimeout(function () {
							var effect = el.data('animate-effect');
							if (effect === 'fadeIn') {
								el.addClass('fadeIn ftco-animated');
							} else if (effect === 'fadeInLeft') {
								el.addClass('fadeInLeft ftco-animated');
							} else if (effect === 'fadeInRight') {
								el.addClass('fadeInRight ftco-animated');
							} else {
								el.addClass('fadeInUp ftco-animated');
							}
							el.removeClass('item-animate');
						}, Math.min(k * 35, 210));
					});
				}, 40);
			}
		}, { offset: '95%' });
	};
	contentWayPoint();

	// magnific popup
	if ($.fn.magnificPopup && $('.image-popup').length) {
		$('.image-popup').magnificPopup({
			type: 'image',
			closeOnContentClick: true,
			closeBtnInside: false,
			fixedContentPos: true,
			mainClass: 'mfp-no-margins mfp-with-zoom',
			gallery: {
				enabled: true,
				navigateByImgClick: true,
				preload: [0, 1]
			},
			image: {
				verticalFit: true
			},
			zoom: {
				enabled: !isTouchOrMobile,
				duration: 250
			}
		});
	}

	if ($.fn.magnificPopup && $('.popup-youtube, .popup-vimeo, .popup-gmaps').length) {
		$('.popup-youtube, .popup-vimeo, .popup-gmaps').magnificPopup({
			disableOn: 700,
			type: 'iframe',
			mainClass: 'mfp-fade',
			removalDelay: 160,
			preloader: false,
			fixedContentPos: false
		});
	}

})(jQuery);
