window.HELP_IMPROVE_VIDEOJS = false;

// Copy BibTeX to clipboard
function copyBibTeX() {
    const bibtexElement = document.getElementById('bibtex-code');
    const button = document.querySelector('.copy-bibtex-btn');
    const copyText = button.querySelector('.copy-text');
    
    if (bibtexElement) {
        navigator.clipboard.writeText(bibtexElement.textContent).then(function() {
            // Success feedback
            button.classList.add('copied');
            copyText.textContent = 'Cop';
            
            setTimeout(function() {
                button.classList.remove('copied');
                copyText.textContent = 'Copy';
            }, 2000);
        }).catch(function(err) {
            console.error('Failed to copy: ', err);
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = bibtexElement.textContent;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            
            button.classList.add('copied');
            copyText.textContent = 'Cop';
            setTimeout(function() {
                button.classList.remove('copied');
                copyText.textContent = 'Copy';
            }, 2000);
        });
    }
}

// Scroll to top functionality
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Show/hide scroll to top button
window.addEventListener('scroll', function() {
    const scrollButton = document.querySelector('.scroll-to-top');
    if (window.pageYOffset > 300) {
        scrollButton.classList.add('visible');
    } else {
        scrollButton.classList.remove('visible');
    }
});

// Video carousel autoplay when in view
function setupVideoCarouselAutoplay() {
    const carouselVideos = document.querySelectorAll('.results-carousel video');
    
    if (carouselVideos.length === 0) return;
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const video = entry.target;
            if (entry.isIntersecting) {
                // Video is in view, play it
                video.play().catch(e => {
                    // Autoplay failed, probably due to browser policy
                    console.log('Autoplay prevented:', e);
                });
            } else {
                // Video is out of view, pause it
                video.pause();
            }
        });
    }, {
        threshold: 0.5 // Trigger when 50% of the video is visible
    });
    
    carouselVideos.forEach(video => {
        observer.observe(video);
    });
}

var PROJECT_TABS = ['final', 'milestone', 'proposal'];

function pausePanelMedia(panel) {
    panel.querySelectorAll('video').forEach(function(video) {
        video.pause();
    });
    panel.querySelectorAll('iframe[data-src]').forEach(function(frame) {
        if (frame.src && frame.src !== 'about:blank') {
            frame.src = 'about:blank';
        }
    });
}

function resumePanelMedia(panel) {
    panel.querySelectorAll('iframe[data-src]').forEach(function(frame) {
        if (frame.src !== frame.dataset.src) {
            frame.src = frame.dataset.src;
        }
    });
}

function layoutCarousels() {
    if (!window.__projectCarousels) {
        window.__projectCarousels = bulmaCarousel.attach('.carousel', {
            slidesToScroll: 1,
            slidesToShow: 1,
            loop: true,
            infinite: true,
            autoplay: true,
            autoplaySpeed: 5000,
        });
        setupVideoCarouselAutoplay();
        return;
    }

    window.__projectCarousels.forEach(function(carousel) {
        if (carousel && typeof carousel._setDimensions === 'function') {
            carousel._setDimensions();
        }
    });
}

function showProjectTab(tabId, options) {
    options = options || {};
    if (PROJECT_TABS.indexOf(tabId) === -1) {
        tabId = 'final';
    }

    document.querySelectorAll('.project-tab').forEach(function(tab) {
        var selected = tab.dataset.tab === tabId;
        tab.setAttribute('aria-selected', selected ? 'true' : 'false');
        tab.tabIndex = selected ? 0 : -1;
    });

    document.querySelectorAll('.tab-panel').forEach(function(panel) {
        var active = panel.dataset.tab === tabId;
        panel.hidden = !active;
        if (active) {
            resumePanelMedia(panel);
        } else {
            pausePanelMedia(panel);
        }
    });

    if (window.syncVideoCompare) {
        window.syncVideoCompare(tabId === 'final');
    }

    if (tabId === 'final') {
        try {
            layoutCarousels();
        } catch (error) {
            console.error(error);
        }
    }

    if (options.updateHash) {
        var nextHash = '#' + tabId;
        if (location.hash !== nextHash) {
            history.pushState({ tab: tabId }, '', nextHash);
        }
    }

    if (options.scroll) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function tabForHash(hash) {
    var id = (hash || '#final').replace('#', '');
    if (PROJECT_TABS.indexOf(id) !== -1) return id;

    var target = document.getElementById(id);
    if (target) {
        var panel = target.closest('.tab-panel');
        if (panel && PROJECT_TABS.indexOf(panel.dataset.tab) !== -1) {
            return panel.dataset.tab;
        }
    }
    return 'final';
}

function scrollToHashTarget() {
    var id = (location.hash || '').replace('#', '');
    if (!id || PROJECT_TABS.indexOf(id) !== -1) return;
    var target = document.getElementById(id);
    if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function initProjectTabs() {
    var tablist = document.querySelector('.project-tabs');
    if (!tablist) return;

    tablist.addEventListener('click', function(event) {
        var tab = event.target.closest('.project-tab');
        if (!tab) return;
        showProjectTab(tab.dataset.tab, { updateHash: true, scroll: true });
    });

    tablist.addEventListener('keydown', function(event) {
        var tabs = Array.prototype.slice.call(tablist.querySelectorAll('.project-tab'));
        var index = tabs.indexOf(document.activeElement);
        if (index === -1) return;

        var nextIndex = null;
        if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
        if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
        if (event.key === 'Home') nextIndex = 0;
        if (event.key === 'End') nextIndex = tabs.length - 1;
        if (nextIndex === null) return;

        event.preventDefault();
        tabs[nextIndex].focus();
        showProjectTab(tabs[nextIndex].dataset.tab, { updateHash: true, scroll: false });
    });

    window.addEventListener('popstate', function() {
        showProjectTab(tabForHash(location.hash), { updateHash: false, scroll: true });
    });

    window.addEventListener('hashchange', function() {
        showProjectTab(tabForHash(location.hash), { updateHash: false, scroll: false });
        scrollToHashTarget();
    });

    showProjectTab(tabForHash(location.hash), { updateHash: false, scroll: false });
    scrollToHashTarget();
}

function renderPageMath() {
    if (!window.renderMathInElement) return;

    var options = {
        delimiters: [
            {left: '$$', right: '$$', display: true},
            {left: '\\(', right: '\\)', display: false}
        ],
        throwOnError: false
    };

    document.querySelectorAll('.tab-panel').forEach(function(panel) {
        var wasHidden = panel.hidden;
        panel.hidden = false;
        renderMathInElement(panel, options);
        panel.hidden = wasHidden;
    });

    if (document.fonts && document.fonts.load) {
        document.fonts.load('1em KaTeX_Main');
        document.fonts.load('1em KaTeX_Math');
        document.fonts.load('1em KaTeX_Caligraphic');
    }
}

var COMPARE_METHODS = {
    vanilla: {
        src: 'static/final/popping_comp/vanilla.mp4',
        label: '3DGS',
        tone: 'vanilla'
    },
    stopthepop: {
        src: 'static/final/popping_comp/stopthepop.mp4',
        label: 'StopThePop',
        tone: 'stop'
    },
    ours: {
        src: 'static/final/popping_comp/vanilla_trained.mp4',
        label: 'Ours',
        tone: 'ours'
    }
};

function initVideoCompare() {
    var root = document.getElementById('video-compare');
    if (!root) return;

    var leftVideo = root.querySelector('.compare-left');
    var rightVideo = root.querySelector('.compare-right');
    var leftLabel = root.querySelector('.compare-label-left');
    var rightLabel = root.querySelector('.compare-label-right');
    var grip = root.querySelector('.compare-grip');
    var caption = document.getElementById('compare-caption');
    var buttons = Array.prototype.slice.call(document.querySelectorAll('#comparisons .compare-switch-btn'));
    var split = 50;
    var dragging = false;
    var active = false;

    function sizeLeftVideo() {
        var frame = root.querySelector('.video-compare-frame') || root;
        leftVideo.style.left = '0px';
        leftVideo.style.top = '0px';
        leftVideo.style.right = 'auto';
        leftVideo.style.bottom = 'auto';
        leftVideo.style.width = frame.clientWidth + 'px';
        leftVideo.style.height = frame.clientHeight + 'px';
    }

    function setSplit(next) {
        split = Math.max(0, Math.min(100, next));
        root.style.setProperty('--split', split);
        grip.setAttribute('aria-valuenow', String(Math.round(split)));
        leftLabel.classList.toggle('is-faded', split < 22);
        rightLabel.classList.toggle('is-faded', split > 78);
    }

    function splitFromEvent(event) {
        var rect = root.getBoundingClientRect();
        if (!rect.width) return split;
        return ((event.clientX - rect.left) / rect.width) * 100;
    }

    function loadVideo(video, method, time, shouldPlay) {
        if (video.dataset.method === method) {
            if (shouldPlay) video.play().catch(function() {});
            return;
        }
        video.dataset.method = method;
        video._compareToken = (video._compareToken || 0) + 1;
        var token = video._compareToken;
        video.addEventListener('loadeddata', function onLoad() {
            video.removeEventListener('loadeddata', onLoad);
            if (video._compareToken !== token) return;
            if (Number.isFinite(time)) {
                var duration = video.duration || time;
                video.currentTime = Math.min(time, Math.max(0, duration - 0.05));
            }
            if (shouldPlay) video.play().catch(function() {});
        });
        video.src = COMPARE_METHODS[method].src;
    }

    function paintLabel(label, method) {
        var info = COMPARE_METHODS[method];
        label.textContent = info.label;
        label.classList.remove('is-vanilla', 'is-stop', 'is-ours');
        label.classList.add('is-' + info.tone);
    }

    function selectComparison(button) {
        var left = button.dataset.left;
        var right = button.dataset.right;
        var time = leftVideo.currentTime || 0;
        buttons.forEach(function(item) {
            var selected = item === button;
            item.classList.toggle('is-active', selected);
            item.setAttribute('aria-selected', selected ? 'true' : 'false');
        });
        paintLabel(leftLabel, left);
        paintLabel(rightLabel, right);
        if (caption) {
            caption.textContent = 'Drag the divider. The left side is ' + COMPARE_METHODS[left].label + ' and the right side is ' + COMPARE_METHODS[right].label + '.';
        }
        grip.setAttribute('aria-label', 'Drag to compare. Left is ' + COMPARE_METHODS[left].label + ' and right is ' + COMPARE_METHODS[right].label + '.');
        loadVideo(leftVideo, left, time, active);
        loadVideo(rightVideo, right, time, active);
    }

    function playVideo(video) {
        if (!active) return;
        var attempt = function() {
            if (!active) return;
            video.play().catch(function() {});
        };
        if (video.readyState >= 2) attempt();
        else video.addEventListener('canplay', attempt, { once: true });
    }

    function syncPlayback(shouldPlay) {
        active = shouldPlay;
        if (shouldPlay) {
            sizeLeftVideo();
            playVideo(leftVideo);
            playVideo(rightVideo);
        } else {
            leftVideo.pause();
            rightVideo.pause();
        }
    }

    var lastSync = 0;

    function syncFrames(now) {
        if (active && now - lastSync > 500) {
            lastSync = now;
            if (leftVideo.paused && leftVideo.readyState >= 2) leftVideo.play().catch(function() {});
            if (rightVideo.paused && rightVideo.readyState >= 2) rightVideo.play().catch(function() {});
            if (!leftVideo.seeking && !rightVideo.seeking && leftVideo.readyState >= 2 && rightVideo.readyState >= 2) {
                if (Math.abs(rightVideo.currentTime - leftVideo.currentTime) > 0.35) {
                    rightVideo.currentTime = leftVideo.currentTime;
                }
            }
        }
        requestAnimationFrame(syncFrames);
    }

    root.addEventListener('pointerdown', function(event) {
        if (event.button !== undefined && event.button !== 0) return;
        dragging = true;
        active = true;
        try {
            root.setPointerCapture(event.pointerId);
        } catch (error) {}
        if (leftVideo.paused) leftVideo.play().catch(function() {});
        if (rightVideo.paused) rightVideo.play().catch(function() {});
        setSplit(splitFromEvent(event));
    });

    root.addEventListener('pointermove', function(event) {
        if (!dragging) return;
        setSplit(splitFromEvent(event));
    });

    function endDrag() {
        dragging = false;
    }

    root.addEventListener('pointerup', endDrag);
    root.addEventListener('pointercancel', endDrag);

    grip.addEventListener('keydown', function(event) {
        if (event.key === 'ArrowLeft') setSplit(split - 2);
        else if (event.key === 'ArrowRight') setSplit(split + 2);
        else if (event.key === 'Home') setSplit(0);
        else if (event.key === 'End') setSplit(100);
        else return;
        event.preventDefault();
    });

    buttons.forEach(function(button, index) {
        button.addEventListener('click', function() {
            selectComparison(button);
        });
        button.addEventListener('keydown', function(event) {
            var next = null;
            if (event.key === 'ArrowRight') next = (index + 1) % buttons.length;
            if (event.key === 'ArrowLeft') next = (index - 1 + buttons.length) % buttons.length;
            if (next === null) return;
            event.preventDefault();
            buttons[next].focus();
            selectComparison(buttons[next]);
        });
    });

    leftVideo.dataset.method = 'ours';
    rightVideo.dataset.method = 'vanilla';
    sizeLeftVideo();
    window.addEventListener('resize', sizeLeftVideo);
    if (window.ResizeObserver) {
        new ResizeObserver(sizeLeftVideo).observe(root);
    }
    setSplit(50);
    window.syncVideoCompare = syncPlayback;
    syncPlayback(!document.getElementById('panel-final').hidden);
    requestAnimationFrame(syncFrames);
}

var IMAGE_METHODS = {
    vanilla: { file: '3dgs.png', label: '3DGS', tone: 'vanilla' },
    stopthepop: { file: 'stopthepop.png', label: 'StopThePop', tone: 'stop' },
    ours: { file: 'trained_3dgs.png', label: 'Ours', tone: 'ours' }
};

function initImageCompare() {
    var figure = document.getElementById('fig-render-comparison');
    if (!figure) return;

    var compares = Array.prototype.slice.call(figure.querySelectorAll('.image-compare'));
    var buttons = Array.prototype.slice.call(figure.querySelectorAll('.image-pair-btn'));
    var caption = document.getElementById('image-compare-caption');
    if (!compares.length) return;

    function imageSrc(scene, method) {
        return 'assets/rendered_comp/' + scene + '/' + IMAGE_METHODS[method].file;
    }

    function sizeLeft(root) {
        var frame = root.querySelector('.image-compare-frame');
        var left = root.querySelector('.compare-left');
        if (!frame || !left) return;
        left.style.width = frame.clientWidth + 'px';
        left.style.height = frame.clientHeight + 'px';
    }

    function sizeAll() {
        compares.forEach(sizeLeft);
    }

    function setSplit(root, next) {
        var split = Math.max(0, Math.min(100, next));
        var grip = root.querySelector('.compare-grip');
        var leftLabel = root.querySelector('.compare-label-left');
        var rightLabel = root.querySelector('.compare-label-right');
        root.style.setProperty('--split', split);
        grip.setAttribute('aria-valuenow', String(Math.round(split)));
        leftLabel.classList.toggle('is-faded', split < 22);
        rightLabel.classList.toggle('is-faded', split > 78);
    }

    function splitFromEvent(root, event) {
        var rect = root.getBoundingClientRect();
        if (!rect.width) return 50;
        return ((event.clientX - rect.left) / rect.width) * 100;
    }

    function paintLabel(label, method) {
        var info = IMAGE_METHODS[method];
        label.textContent = info.label;
        label.classList.remove('is-vanilla', 'is-stop', 'is-ours');
        label.classList.add('is-' + info.tone);
    }

    function selectComparison(button) {
        var left = button.dataset.left;
        var right = button.dataset.right;
        buttons.forEach(function(item) {
            var selected = item === button;
            item.classList.toggle('is-active', selected);
            item.setAttribute('aria-selected', selected ? 'true' : 'false');
        });
        compares.forEach(function(root) {
            var scene = root.dataset.scene;
            var leftImage = root.querySelector('.compare-left');
            var rightImage = root.querySelector('.compare-right');
            var sceneName = scene.charAt(0).toUpperCase() + scene.slice(1);
            leftImage.src = imageSrc(scene, left);
            rightImage.src = imageSrc(scene, right);
            leftImage.alt = sceneName + ' rendered with ' + IMAGE_METHODS[left].label + '.';
            rightImage.alt = sceneName + ' rendered with ' + IMAGE_METHODS[right].label + '.';
            paintLabel(root.querySelector('.compare-label-left'), left);
            paintLabel(root.querySelector('.compare-label-right'), right);
            root.querySelector('.compare-grip').setAttribute('aria-label', 'Drag to compare. Left is ' + IMAGE_METHODS[left].label + ' and right is ' + IMAGE_METHODS[right].label + '.');
        });
        if (caption) {
            caption.textContent = 'Drag the divider. The left side is ' + IMAGE_METHODS[left].label + ' and the right side is ' + IMAGE_METHODS[right].label + '.';
        }
    }

    compares.forEach(function(root) {
        var dragging = false;
        root.addEventListener('pointerdown', function(event) {
            if (event.button !== undefined && event.button !== 0) return;
            dragging = true;
            try {
                root.setPointerCapture(event.pointerId);
            } catch (error) {}
            setSplit(root, splitFromEvent(root, event));
        });
        root.addEventListener('pointermove', function(event) {
            if (!dragging) return;
            setSplit(root, splitFromEvent(root, event));
        });
        function endDrag() {
            dragging = false;
        }
        root.addEventListener('pointerup', endDrag);
        root.addEventListener('pointercancel', endDrag);
        root.querySelector('.compare-grip').addEventListener('keydown', function(event) {
            var current = parseFloat(root.style.getPropertyValue('--split')) || 50;
            if (event.key === 'ArrowLeft') setSplit(root, current - 2);
            else if (event.key === 'ArrowRight') setSplit(root, current + 2);
            else if (event.key === 'Home') setSplit(root, 0);
            else if (event.key === 'End') setSplit(root, 100);
            else return;
            event.preventDefault();
        });
        root.querySelector('.compare-right').addEventListener('load', function() {
            sizeLeft(root);
        });
    });

    buttons.forEach(function(button, index) {
        button.addEventListener('click', function() {
            selectComparison(button);
        });
        button.addEventListener('keydown', function(event) {
            var next = null;
            if (event.key === 'ArrowRight') next = (index + 1) % buttons.length;
            if (event.key === 'ArrowLeft') next = (index - 1 + buttons.length) % buttons.length;
            if (next === null) return;
            event.preventDefault();
            buttons[next].focus();
            selectComparison(buttons[next]);
        });
    });

    sizeAll();
    window.addEventListener('resize', sizeAll);
    if (window.ResizeObserver) {
        compares.forEach(function(root) {
            new ResizeObserver(function() { sizeLeft(root); }).observe(root);
        });
    }
}

$(document).ready(function() {
    bulmaSlider.attach();
    initVideoCompare();
    initImageCompare();
    initProjectTabs();
    renderPageMath();
})
