(() => {
    'use strict';

    const storage = {
        get(key) {
            try {
                return window.localStorage.getItem(key);
            } catch {
                return null;
            }
        },
        set(key, value) {
            try {
                window.localStorage.setItem(key, value);
            } catch {
                // Strona nadal działa, gdy przeglądarka blokuje localStorage.
            }
        }
    };

    const pageName = window.location.pathname.split('/').pop() || 'index.html';
    const checkboxes = document.querySelectorAll('input[type="checkbox"][id]');

    const pathname = decodeURIComponent(window.location.pathname).toLowerCase();
    const guideHeader = document.querySelector('.guide-header');
    const guideIndexHeading = document.querySelector('.guide-index-heading');
    const breadcrumbHost = guideHeader || guideIndexHeading;

    const createBreadcrumb = (host, items, modifier = '') => {
        if (!host || host.querySelector('.site-breadcrumb')) {
            return;
        }

        const breadcrumb = document.createElement('div');
        const list = document.createElement('ol');
        breadcrumb.className = `site-breadcrumb${modifier ? ` ${modifier}` : ''}`;
        breadcrumb.setAttribute('role', 'navigation');
        breadcrumb.setAttribute('aria-label', 'Ścieżka nawigacji');

        items.forEach(({ label, href, className = '' }, index) => {
            const item = document.createElement('li');
            const isCurrent = index === items.length - 1;
            const element = href && !isCurrent
                ? document.createElement('a')
                : document.createElement('span');

            element.textContent = label;
            element.className = className;
            if (href && !isCurrent) {
                element.href = href;
            }
            if (isCurrent) {
                element.classList.add('site-breadcrumb-current');
                element.setAttribute('aria-current', 'page');
            }

            item.append(element);
            list.append(item);
        });

        breadcrumb.append(list);
        host.prepend(breadcrumb);
    };

    if (breadcrumbHost) {
        const mapDefinitions = [
            { key: 'kowakujo', label: 'Kowakujo' },
            { key: 'ashes', label: 'Ashes of the Damned' },
            { key: 'astra', label: 'Astra Malorum' },
            { key: 'paradox', label: 'Paradox Junction' },
            { key: 'totenreich', label: 'Totenreich' }
        ];
        const map = mapDefinitions.find(({ key }) => (
            guideHeader?.classList.contains(`guide-header-${key}`)
            || pathname.includes(`/${key}/`)
            || (key === 'ashes' && pathname.includes('/ashes of the damned/'))
        ));

        if (map) {
            const isCurseGuide = pathname.includes('/klatwa/');
            let sectionLabel = 'Instrukcja';

            if (isCurseGuide) {
                sectionLabel = 'Tryb Klątwa';
            } else if (pageName.startsWith('main-ee-')) {
                sectionLabel = 'Główny Easter Egg';
            } else if (pageName.startsWith('pee-') || pageName.startsWith('poboczne-')) {
                sectionLabel = 'Poboczne Easter Eggi';
            } else if (pageName.startsWith('sluchawki-')) {
                sectionLabel = 'Słuchawki';
            } else if (pageName.startsWith('dzienniki-audio-')) {
                sectionLabel = 'Dzienniki audio';
            } else if (pageName.startsWith('dokumenty-')) {
                sectionLabel = 'Dokumenty';
            } else if (pageName.startsWith('artefakty-')) {
                sectionLabel = 'Artefakty';
            }

            const archiveHref = '../mapy-bo7.html';
            const mapHref = `${archiveHref}#${isCurseGuide ? 'mapy-klatwa' : 'mapy-standard'}`;
            createBreadcrumb(breadcrumbHost, [
                { label: 'Start', href: '../../index.html', className: 'site-breadcrumb-root' },
                { label: 'Archiwum BO7', href: archiveHref },
                { label: map.label, href: mapHref, className: 'site-breadcrumb-map' },
                { label: sectionLabel }
            ], 'site-breadcrumb--guide');
        }
    }

    checkboxes.forEach((checkbox) => {
        const storageKey = `${pageName}-${checkbox.id}`;
        checkbox.checked = storage.get(storageKey) === 'true';
        checkbox.addEventListener('change', () => {
            storage.set(storageKey, String(checkbox.checked));
        });
    });

    const guide = document.querySelector('.guide-content');

    if (guide) {
        const topButtons = Array.from(guide.children).filter((child) => child.matches('.btn-back-custom'));

        if (topButtons.length > 0 && !guide.querySelector(':scope > .guide-actions')) {
            const actions = document.createElement('div');
            actions.className = 'guide-actions';
            guide.prepend(actions);
            topButtons.forEach((button) => actions.append(button));
            guide.querySelectorAll(':scope > br').forEach((lineBreak) => lineBreak.remove());
        }

        const guideSteps = Array.from(guide.querySelectorAll('.step-card input[type="checkbox"][id]'));

        if (guideSteps.length > 0) {
            const stepCards = guideSteps.map((checkbox, index) => {
                const card = checkbox.closest('.step-card');
                card.id ||= `guide-step-${index + 1}`;
                return card;
            });
            const stepNavLinks = [];
            let stepNavigation = null;

            if (stepCards.length >= 3) {
                stepNavigation = document.createElement('aside');
                stepNavigation.className = 'guide-step-nav';
                stepNavigation.setAttribute('aria-label', 'Spis kroków poradnika');
                stepNavigation.innerHTML = `
                    <div class="guide-step-nav-heading">
                        <span>Szybka nawigacja</span>
                        <strong>Spis kroków</strong>
                    </div>
                    <div class="guide-step-nav-list"></div>
                `;

                const stepList = stepNavigation.querySelector('.guide-step-nav-list');

                stepCards.forEach((card, index) => {
                    const heading = card.querySelector('h3 span') || card.querySelector('h3');
                    const title = heading.textContent
                        .replace(/^KROK\s*\d+\s*:\s*/i, '')
                        .replace(/\s+/g, ' ')
                        .trim();
                    const link = document.createElement('a');
                    const number = document.createElement('span');
                    const label = document.createElement('span');

                    link.className = 'guide-step-nav-link';
                    link.href = `#${card.id}`;
                    number.className = 'guide-step-nav-number';
                    number.textContent = String(index + 1).padStart(2, '0');
                    label.className = 'guide-step-nav-label';
                    label.textContent = title;
                    link.append(number, label);
                    link.addEventListener('click', (event) => {
                        event.preventDefault();
                        card.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        window.history.replaceState(null, '', `#${card.id}`);
                    });
                    stepList.append(link);
                    stepNavLinks.push(link);
                });
            }

            const tracker = document.createElement('div');
            tracker.className = 'guide-tracker';
            tracker.setAttribute('role', 'status');
            tracker.setAttribute('aria-live', 'polite');
            tracker.innerHTML = `
                <div class="guide-tracker-copy">
                    <span>Postęp operacji</span>
                    <strong><b data-guide-completed>0</b> / ${guideSteps.length} ${guideSteps.length === 1 ? 'etap' : 'etapów'}</strong>
                </div>
                <div class="guide-tracker-meter" aria-hidden="true"><span></span></div>
            `;

            guideSteps[0].closest('.step-card')?.before(tracker);

            const completed = tracker.querySelector('[data-guide-completed]');
            const updateGuideProgress = () => {
                const completedSteps = guideSteps.filter((checkbox) => checkbox.checked).length;
                const percentage = (completedSteps / guideSteps.length) * 100;

                completed.textContent = String(completedSteps);
                tracker.style.setProperty('--guide-completion', `${percentage}%`);
                tracker.classList.toggle('is-complete', completedSteps === guideSteps.length);
                guideSteps.forEach((checkbox, index) => {
                    checkbox.closest('.step-card')?.classList.toggle('is-complete', checkbox.checked);
                    stepNavLinks[index]?.classList.toggle('is-complete', checkbox.checked);
                });
            };

            guideSteps.forEach((checkbox) => checkbox.addEventListener('change', updateGuideProgress));

            if (stepNavigation) {
                const mainColumn = document.createElement('div');
                mainColumn.className = 'guide-main-column';
                Array.from(guide.children).forEach((child) => mainColumn.append(child));
                guide.classList.add('has-step-nav');
                guide.append(mainColumn, stepNavigation);

                const setActiveStep = (activeCard) => {
                    stepCards.forEach((card, index) => {
                        const isActive = card === activeCard;
                        stepNavLinks[index].classList.toggle('is-active', isActive);
                        if (isActive) {
                            stepNavLinks[index].setAttribute('aria-current', 'step');
                        } else {
                            stepNavLinks[index].removeAttribute('aria-current');
                        }
                    });
                };

                setActiveStep(stepCards[0]);

                const stepObserver = new IntersectionObserver((entries) => {
                    const visibleStep = entries
                        .filter((entry) => entry.isIntersecting)
                        .sort((first, second) => first.boundingClientRect.top - second.boundingClientRect.top)[0];

                    if (visibleStep) {
                        setActiveStep(visibleStep.target);
                    }
                }, {
                    rootMargin: '-110px 0px -65% 0px',
                    threshold: 0
                });

                stepCards.forEach((card) => stepObserver.observe(card));

                const linkedStep = stepCards.find((card) => `#${card.id}` === window.location.hash);
                if (linkedStep) {
                    setActiveStep(linkedStep);
                    window.requestAnimationFrame(() => linkedStep.scrollIntoView({ block: 'start' }));
                }
            }

            updateGuideProgress();
        }

        const progress = document.createElement('div');
        progress.className = 'reading-progress';
        progress.setAttribute('aria-hidden', 'true');
        document.body.prepend(progress);

        const updateProgress = () => {
            const scrollable = document.documentElement.scrollHeight - window.innerHeight;
            const percentage = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
            progress.style.setProperty('--reading-progress', `${Math.min(100, percentage)}%`);
        };

        updateProgress();
        window.addEventListener('scroll', updateProgress, { passive: true });
        window.addEventListener('resize', updateProgress);
    }

    const showNotice = (message) => {
        document.querySelector('.site-notice')?.remove();
        const notice = document.createElement('div');
        notice.className = 'site-notice';
        notice.setAttribute('role', 'status');
        notice.textContent = message;
        document.body.appendChild(notice);
        window.setTimeout(() => notice.classList.add('is-visible'), 10);
        window.setTimeout(() => {
            notice.classList.remove('is-visible');
            window.setTimeout(() => notice.remove(), 250);
        }, 2800);
    };

    document.querySelectorAll('[data-wip]').forEach((link) => {
        link.addEventListener('click', (event) => {
            event.preventDefault();
            showNotice('Ten poradnik jest jeszcze w przygotowaniu. Zajrzyj ponownie wkrótce!');
        });
    });

    document.querySelectorAll('[data-back]').forEach((link) => {
        link.addEventListener('click', (event) => {
            event.preventDefault();
            if (window.history.length > 1) {
                window.history.back();
                return;
            }
            window.location.href = link.getAttribute('data-fallback') || '../../index.html';
        });
    });
})();
