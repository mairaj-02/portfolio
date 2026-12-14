/* =================================================================
   MAIN.JS — Muhammad Mairaj Portfolio
   ================================================================= */

(function () {
    'use strict';

    /* =============================================================
       HERO CANVAS — waveforms + particles on dark background
       ============================================================= */
    function initHeroCanvas() {
        var canvas = document.getElementById('heroCanvas');
        if (!canvas) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        var ctx = canvas.getContext('2d');
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var w, h;

        function resize() {
            var rect = canvas.parentElement.getBoundingClientRect();
            w = rect.width; h = rect.height;
            canvas.width = w * dpr; canvas.height = h * dpr;
            canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        resize();
        window.addEventListener('resize', resize);

        var waves = [
            { y: 0.26, amplitude: 50, wavelength: 380, speed: 0.22, opacity: 0.12 },
            { y: 0.34, amplitude: 60, wavelength: 440, speed: 0.17, opacity: 0.09 },
            { y: 0.42, amplitude: 40, wavelength: 320, speed: 0.28, opacity: 0.14 },
            { y: 0.58, amplitude: 55, wavelength: 400, speed: 0.15, opacity: 0.10 },
            { y: 0.68, amplitude: 45, wavelength: 360, speed: 0.24, opacity: 0.08 },
            { y: 0.76, amplitude: 35, wavelength: 480, speed: 0.12, opacity: 0.06 }
        ];

        var particles = [];
        for (var i = 0; i < 30; i++) {
            particles.push({
                x: Math.random(), y: Math.random(),
                r: 1 + Math.random() * 1.5,
                speed: 0.0001 + Math.random() * 0.0003,
                opacity: 0.15 + Math.random() * 0.25
            });
        }

        var time = 0;
        var running = true;
        var raf;

        function draw() {
            if (!running) return;
            ctx.clearRect(0, 0, w, h);
            time += 0.008;

            for (var i = 0; i < waves.length; i++) {
                var wave = waves[i];
                ctx.beginPath();
                ctx.strokeStyle = 'rgba(37, 99, 235, ' + wave.opacity + ')';
                ctx.lineWidth = 1.5;
                for (var x = 0; x <= w; x += 3) {
                    var yPos = h * wave.y +
                        Math.sin((x / wave.wavelength) * Math.PI * 2 + time * wave.speed * 10) * wave.amplitude +
                        Math.sin((x / (wave.wavelength * 1.6)) * Math.PI * 2 - time * wave.speed * 7) * (wave.amplitude * 0.4);
                    if (x === 0) ctx.moveTo(x, yPos);
                    else ctx.lineTo(x, yPos);
                }
                ctx.stroke();
            }

            for (var j = 0; j < particles.length; j++) {
                var p = particles[j];
                p.y -= p.speed * 16;
                if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
                ctx.beginPath();
                ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(37, 99, 235, ' + p.opacity + ')';
                ctx.fill();
            }

            raf = requestAnimationFrame(draw);
        }
        draw();

        var observer = new IntersectionObserver(function (entries) {
            running = entries[0].isIntersecting;
            if (running) draw();
            else cancelAnimationFrame(raf);
        }, { threshold: 0 });
        observer.observe(canvas);

        document.addEventListener('visibilitychange', function () {
            if (document.hidden) { cancelAnimationFrame(raf); running = false; }
            else { running = true; draw(); }
        });
    }

    /* =============================================================
       SCROLL REVEAL ANIMATIONS
       ============================================================= */
    function initRevealAnimations() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        var items = document.querySelectorAll('[data-reveal], [data-reveal-stagger]');
        if (!items.length) return;

        var observer = new IntersectionObserver(function (entries) {
            for (var i = 0; i < entries.length; i++) {
                if (entries[i].isIntersecting) {
                    entries[i].target.classList.add('revealed');
                    observer.unobserve(entries[i].target);
                }
            }
        }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

        for (var i = 0; i < items.length; i++) observer.observe(items[i]);
    }

    /* =============================================================
       NAVIGATION
       ============================================================= */
    function initNavigation() {
        var nav = document.getElementById('nav');
        var toggle = document.getElementById('navToggle');
        var links = document.getElementById('navLinks');
        var sections = document.querySelectorAll('section[id]');
        var navAnchors = document.querySelectorAll('.nav-links a');

        var ticking = false;
        window.addEventListener('scroll', function () {
            if (!ticking) {
                requestAnimationFrame(function () {
                    nav.classList.toggle('scrolled', window.scrollY > 80);
                    highlightActiveSection();
                    ticking = false;
                });
                ticking = true;
            }
        });

        if (toggle && links) {
            toggle.addEventListener('click', function () {
                var open = toggle.classList.toggle('open');
                links.classList.toggle('open');
                toggle.setAttribute('aria-expanded', open);
                document.body.style.overflow = open ? 'hidden' : '';
            });

            var mobileAnchors = links.querySelectorAll('a');
            for (var m = 0; m < mobileAnchors.length; m++) {
                mobileAnchors[m].addEventListener('click', function () {
                    toggle.classList.remove('open');
                    links.classList.remove('open');
                    toggle.setAttribute('aria-expanded', 'false');
                    document.body.style.overflow = '';
                });
            }
        }

        function highlightActiveSection() {
            var scrollY = window.scrollY + 120;
            for (var i = 0; i < sections.length; i++) {
                var section = sections[i];
                var top = section.offsetTop;
                var height = section.offsetHeight;
                var id = section.getAttribute('id');
                for (var j = 0; j < navAnchors.length; j++) {
                    if (navAnchors[j].getAttribute('href') === '#' + id) {
                        navAnchors[j].classList.toggle('active', scrollY >= top && scrollY < top + height);
                    }
                }
            }
        }
    }

    /* =============================================================
       BACK TO TOP
       ============================================================= */
    function initBackToTop() {
        var btn = document.getElementById('backToTop');
        if (!btn) return;

        var ticking = false;
        window.addEventListener('scroll', function () {
            if (!ticking) {
                requestAnimationFrame(function () {
                    btn.classList.toggle('visible', window.scrollY > 600);
                    ticking = false;
                });
                ticking = true;
            }
        });

        btn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* =============================================================
       IMAGE CAROUSELS
       ============================================================= */
    function initCarousels() {
        var carousels = document.querySelectorAll('[data-carousel]');
        for (var c = 0; c < carousels.length; c++) {
            setupCarousel(carousels[c]);
        }
    }

    function setupCarousel(carousel) {
        var slides = carousel.querySelectorAll('.carousel-slide');
        var prev = carousel.querySelector('.carousel-prev');
        var next = carousel.querySelector('.carousel-next');
        var dotsContainer = carousel.querySelector('.carousel-dots');

        if (slides.length <= 1) {
            if (prev) prev.style.display = 'none';
            if (next) next.style.display = 'none';
            if (dotsContainer) dotsContainer.style.display = 'none';
            return;
        }

        var current = 0;

        for (var i = 0; i < slides.length; i++) {
            (function (idx) {
                var dot = document.createElement('button');
                dot.setAttribute('aria-label', 'Go to slide ' + (idx + 1));
                if (idx === 0) dot.classList.add('active');
                dot.addEventListener('click', function () { goTo(idx); });
                dotsContainer.appendChild(dot);
            })(i);
        }

        function goTo(index) {
            slides[current].classList.remove('active');
            dotsContainer.children[current].classList.remove('active');
            current = index;
            slides[current].classList.add('active');
            dotsContainer.children[current].classList.add('active');
        }

        prev.addEventListener('click', function () {
            goTo((current - 1 + slides.length) % slides.length);
        });

        next.addEventListener('click', function () {
            goTo((current + 1) % slides.length);
        });
    }

    /* =============================================================
       EMAIL COPY
       ============================================================= */
    function initEmailCopy() {
        var link = document.getElementById('emailLink');
        if (!link) return;

        link.addEventListener('click', function (e) {
            if (e.ctrlKey || e.metaKey) return;
            e.preventDefault();
            var email = link.textContent.trim();

            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(email).then(function () {
                    showCopyFeedback(link);
                });
            } else {
                var ta = document.createElement('textarea');
                ta.value = email; ta.style.position = 'fixed'; ta.style.opacity = '0';
                document.body.appendChild(ta); ta.select();
                document.execCommand('copy');
                document.body.removeChild(ta);
                showCopyFeedback(link);
            }
        });

        function showCopyFeedback(el) {
            var original = el.textContent;
            el.textContent = 'Copied!';
            setTimeout(function () { el.textContent = original; }, 1500);
        }
    }

    /* =============================================================
       SKILLS DATA & RENDERING
       ============================================================= */
    var ROLES = [
        { id: 'all', label: 'All Skills' },
        { id: 'software', label: 'Software Engineering' },
        { id: 'data', label: 'Data & AI' },
        { id: 'electrical', label: 'Electrical Engineering' },
        { id: 'business', label: 'Management & Analyst' }
    ];

    var SKILLS = [
        { name: 'Python', category: 'Programming', roles: ['software', 'data', 'electrical'] },
        { name: 'JavaScript', category: 'Programming', roles: ['software'] },
        { name: 'C / C++', category: 'Programming', roles: ['software', 'electrical'] },
        { name: 'R', category: 'Programming', roles: ['data'] },
        { name: 'SQL', category: 'Programming', roles: ['software', 'data', 'business'] },
        { name: 'HTML & CSS', category: 'Programming', roles: ['software'] },

        { name: 'React.js', category: 'Web & Frameworks', roles: ['software'] },
        { name: 'Flask', category: 'Web & Frameworks', roles: ['software'] },
        { name: 'Django', category: 'Web & Frameworks', roles: ['software'] },
        { name: 'Tailwind CSS', category: 'Web & Frameworks', roles: ['software'] },
        { name: 'OpenAI API', category: 'Web & Frameworks', roles: ['software', 'data'] },

        { name: 'Exploratory Data Analysis', category: 'Data & Machine Learning', roles: ['data', 'business'] },
        { name: 'Data Wrangling', category: 'Data & Machine Learning', roles: ['data'] },
        { name: 'Data Visualization', category: 'Data & Machine Learning', roles: ['data', 'business'] },
        { name: 'XGBoost', category: 'Data & Machine Learning', roles: ['data'] },
        { name: 'Descriptive Statistics', category: 'Data & Machine Learning', roles: ['data', 'business'] },
        { name: 'Jupyter Notebook', category: 'Data & Machine Learning', roles: ['data'] },

        { name: 'Circuit Design & Analysis', category: 'Power & Electronics', roles: ['electrical'] },
        { name: 'Power Converter Design', category: 'Power & Electronics', roles: ['electrical'] },
        { name: 'Load Flow Studies', category: 'Power & Electronics', roles: ['electrical'] },
        { name: 'Fault Analysis', category: 'Power & Electronics', roles: ['electrical'] },
        { name: 'Signal Processing', category: 'Power & Electronics', roles: ['electrical'] },
        { name: 'Controller Design', category: 'Power & Electronics', roles: ['electrical'] },
        { name: 'Electric Machine Design', category: 'Power & Electronics', roles: ['electrical'] },
        { name: 'Small Signal Analysis', category: 'Power & Electronics', roles: ['electrical'] },
        { name: 'Filter Design', category: 'Power & Electronics', roles: ['electrical'] },
        { name: 'Building Services Design', category: 'Power & Electronics', roles: ['electrical'] },

        { name: 'PCB Design', category: 'Embedded & Hardware', roles: ['electrical'] },
        { name: 'ESP32', category: 'Embedded & Hardware', roles: ['electrical'] },
        { name: 'STM32', category: 'Embedded & Hardware', roles: ['electrical'] },
        { name: 'Arduino', category: 'Embedded & Hardware', roles: ['electrical'] },
        { name: 'Raspberry Pi', category: 'Embedded & Hardware', roles: ['electrical'] },

        { name: 'MATLAB & Simulink', category: 'Tools & Software', roles: ['electrical', 'data'] },
        { name: 'LTSpice', category: 'Tools & Software', roles: ['electrical'] },
        { name: 'PSIM', category: 'Tools & Software', roles: ['electrical'] },
        { name: 'KiCAD', category: 'Tools & Software', roles: ['electrical'] },
        { name: 'SolidWorks', category: 'Tools & Software', roles: ['electrical'] },
        { name: 'Git & GitHub', category: 'Tools & Software', roles: ['software', 'data'] },
        { name: 'Figma', category: 'Tools & Software', roles: ['software', 'business'] },
        { name: 'PowerWorld Simulator', category: 'Tools & Software', roles: ['electrical'] },
        { name: 'AutoCAD', category: 'Tools & Software', roles: ['electrical'] },
        { name: 'DiaLux EVO', category: 'Tools & Software', roles: ['electrical'] },
        { name: 'MS Power Apps', category: 'Tools & Software', roles: ['business', 'data'] },

        { name: 'Technical Leadership', category: 'Leadership', roles: ['business', 'software', 'electrical'] },
        { name: 'Event Management', category: 'Leadership', roles: ['business'] },
        { name: 'Cross-functional Communication', category: 'Leadership', roles: ['business'] },
        { name: 'Problem Solving', category: 'Leadership', roles: ['business', 'software', 'data', 'electrical'] },
        { name: 'Adaptability', category: 'Leadership', roles: ['business'] },
        { name: 'Time Management', category: 'Leadership', roles: ['business'] }
    ];

    var activeRole = 'all';

    function groupByCategory(skills) {
        var groups = {};
        var order = [];
        for (var i = 0; i < skills.length; i++) {
            var cat = skills[i].category;
            if (!groups[cat]) { groups[cat] = []; order.push(cat); }
            groups[cat].push(skills[i]);
        }
        return { groups: groups, order: order };
    }

    function renderSkills(roleId) {
        var filtered = roleId === 'all'
            ? SKILLS
            : SKILLS.filter(function (s) { return s.roles.indexOf(roleId) !== -1; });

        var data = groupByCategory(filtered);
        var container = document.getElementById('skillsContainer');
        if (!container) return;

        var html = '';
        for (var i = 0; i < data.order.length; i++) {
            var cat = data.order[i];
            var items = data.groups[cat];
            html += '<div class="skill-category"><h3>' + cat + '</h3><div class="skill-tags">';
            for (var j = 0; j < items.length; j++) {
                html += '<span class="skill-tag">' + items[j].name + '</span>';
            }
            html += '</div></div>';
        }
        container.innerHTML = html;
    }

    function renderRoleFilter() {
        var container = document.getElementById('roleFilter');
        if (!container) return;

        var html = '';
        for (var i = 0; i < ROLES.length; i++) {
            var r = ROLES[i];
            var cls = r.id === activeRole ? 'role-btn active' : 'role-btn';
            html += '<button class="' + cls + '" data-role="' + r.id + '">' + r.label + '</button>';
        }
        container.innerHTML = html;

        var buttons = container.querySelectorAll('.role-btn');
        for (var k = 0; k < buttons.length; k++) {
            buttons[k].addEventListener('click', function () {
                setActiveRole(this.dataset.role);
            });
        }
    }

    function setActiveRole(roleId) {
        activeRole = roleId;

        var buttons = document.querySelectorAll('.role-btn');
        for (var i = 0; i < buttons.length; i++) {
            buttons[i].classList.toggle('active', buttons[i].dataset.role === roleId);
        }

        var container = document.getElementById('skillsContainer');
        if (!container) return;
        container.classList.add('updating');

        setTimeout(function () {
            renderSkills(roleId);
            container.classList.remove('updating');
        }, 180);
    }

    /* =============================================================
       BOOT
       ============================================================= */
    document.addEventListener('DOMContentLoaded', function () {
        initHeroCanvas();
        initRevealAnimations();
        initNavigation();
        initBackToTop();
        initCarousels();
        initEmailCopy();
        renderRoleFilter();
        renderSkills(activeRole);
    });

})();
