(function ($) {
    "use strict";

    var isTouchOrMobile = window.matchMedia('(max-width: 1024px)').matches ||
        window.matchMedia('(pointer: coarse)').matches;

    // 1. SCROLL TO TOP BUTTON (passive rAF listener)
    $('body').append('<a href="#" id="scroll-to-top" class="dmtop global-radius" aria-label="Scroll to top"><i class="ion-ios-arrow-up"></i></a>');

    var $btn = $('#scroll-to-top');
    $btn.css({
        'position': 'fixed',
        'bottom': '20px',
        'right': '20px',
        'z-index': '999',
        'width': '40px',
        'height': '40px',
        'background-color': '#D4AF37',
        'color': '#000',
        'line-height': '40px',
        'text-align': 'center',
        'border-radius': '5px',
        'cursor': 'pointer',
        'opacity': '0',
        'visibility': 'hidden',
        'transition': 'opacity .25s ease, visibility .25s ease',
        'box-shadow': '0 2px 5px rgba(0,0,0,0.3)'
    });

    var ticking = false;
    window.addEventListener('scroll', function () {
        if (!ticking) {
            window.requestAnimationFrame(function () {
                if ((window.pageYOffset || document.documentElement.scrollTop) > 300) {
                    $btn.css({ 'opacity': '1', 'visibility': 'visible' });
                } else {
                    $btn.css({ 'opacity': '0', 'visibility': 'hidden' });
                }
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });

    $btn.on('click', function (e) {
        e.preventDefault();
        $('html, body').animate({ scrollTop: 0 }, 500);
        return false;
    });

    // 2. TYPING TEXT EFFECT
    var TxtType = function (el, toRotate, period) {
        this.toRotate = toRotate;
        this.el = el;
        this.loopNum = 0;
        this.period = parseInt(period, 10) || 2000;
        this.txt = '';
        this.isDeleting = false;
        this.tick();
    };

    TxtType.prototype.tick = function () {
        var i = this.loopNum % this.toRotate.length;
        var fullTxt = this.toRotate[i];

        if (this.isDeleting) {
            this.txt = fullTxt.substring(0, this.txt.length - 1);
        } else {
            this.txt = fullTxt.substring(0, this.txt.length + 1);
        }

        this.el.innerHTML = '<span class="wrap">' + this.txt + '</span>';

        var that = this;
        var delta = 140 - Math.random() * 60;
        if (this.isDeleting) { delta /= 2; }

        if (!this.isDeleting && this.txt === fullTxt) {
            delta = this.period;
            this.isDeleting = true;
        } else if (this.isDeleting && this.txt === '') {
            this.isDeleting = false;
            this.loopNum++;
            delta = 400;
        }

        setTimeout(function () { that.tick(); }, delta);
    };

    function initTypewrite() {
        var elements = document.getElementsByClassName('typewrite');
        if (!elements.length) return;
        for (var i = 0; i < elements.length; i++) {
            var toRotate = elements[i].getAttribute('data-type');
            var period = elements[i].getAttribute('data-period');
            if (toRotate) {
                new TxtType(elements[i], JSON.parse(toRotate), period);
            }
        }
        var css = document.createElement("style");
        css.type = "text/css";
        css.innerHTML = ".typewrite > .wrap { border-right: 0.08em solid #FFD700}";
        document.body.appendChild(css);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initTypewrite);
    } else {
        initTypewrite();
    }

    // 3. MAGNETIC RIPPLE BUTTON EFFECT (desktop only to avoid layout thrash on touch)
    if (!isTouchOrMobile) {
        $('.btn-primary, .btn-secondary').on('mouseenter', function (e) {
            var parentOffset = $(this).offset();
            if (!parentOffset) return;
            var relX = e.pageX - parentOffset.left;
            var relY = e.pageY - parentOffset.top;
            $(this).find(".su_button_circle").remove();
            $(this).prepend("<span class='su_button_circle'></span>");
            $(this).find(".su_button_circle").css({ left: relX, top: relY }).addClass("explode-circle");
        });
    }

})(jQuery);
