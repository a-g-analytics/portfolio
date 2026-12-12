let hamb = document.getElementById('hamburger');
let menu = document.getElementById('site_menu');
let isOpen = false;
const desktopQuery = window.matchMedia('(min-width: 990px)');

const tabButtons = document.querySelectorAll('.tab_button');

function syncMenu() {
    if (desktopQuery.matches) {
        isOpen = false;
        menu.inert = false;
        menu.style.maxHeight = '';
        menu.style.opacity = '';
        hamb.setAttribute('aria-expanded', 'false');
        hamb.setAttribute('aria-label', 'Open menu');
    } else {
        menu.inert = !isOpen;
    }
}
desktopQuery.addEventListener('change', syncMenu);
syncMenu();

hamb.addEventListener('click', showHide);

document.querySelectorAll('#site_menu .menu_item').forEach(link => {
    link.addEventListener('click', () => {
        if (!desktopQuery.matches) showHide();
    });
});

function showHide() {
    isOpen = !isOpen;
    menu.style.maxHeight = isOpen ? '100vh' : '0px';
    menu.style.opacity = isOpen ? '1' : '0';
    menu.inert = !isOpen;
    hamb.setAttribute('aria-expanded', isOpen);
    hamb.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
}

function selectTab(selected) {
    tabButtons.forEach(btn => {
        const isSelected = btn === selected;
        btn.setAttribute('aria-selected', isSelected);
        btn.tabIndex = isSelected ? 0 : -1;
        document.getElementById(btn.getAttribute('aria-controls')).hidden = !isSelected;
    });
}

tabButtons.forEach((btn, i) => {
    btn.addEventListener('click', () => selectTab(btn));

    // arrow-key navigation, per the ARIA tabs pattern
    btn.addEventListener('keydown', e => {
        let target;
        if (e.key === 'ArrowRight') target = tabButtons[(i + 1) % tabButtons.length];
        else if (e.key === 'ArrowLeft') target = tabButtons[(i - 1 + tabButtons.length) % tabButtons.length];
        else if (e.key === 'Home') target = tabButtons[0];
        else if (e.key === 'End') target = tabButtons[tabButtons.length - 1];
        if (target) {
            e.preventDefault();
            target.focus();
            selectTab(target);
        }
    });
});

// project cards - flip
document.querySelectorAll('.project_card').forEach(card => {
    const front = card.querySelector('.card_front');
    const back = card.querySelector('.card_back');

    card.classList.add('flip_ready');   // turns on the flip CSS
    back.inert = true;                  // hidden side can't be tabbed to or read out

    card.querySelectorAll('.flip_button').forEach(btn => {
        btn.addEventListener('click', () => {
            const flipped = card.classList.toggle('is_flipped');
            front.inert = flipped;
            back.inert = !flipped;
            // move focus to the side now showing, so keyboard and screen reader users follow the flip
            const target = flipped
                ? back.querySelector('.back_heading')
                : front.querySelector('.flip_button');
            target.focus({ preventScroll: true });
        });
    });
});

// resume

const resumeDialog = document.getElementById('resume_dialog');
let resumeTrigger = null;

// any element with data-resume-open opens the dialog
document.querySelectorAll('[data-resume-open]').forEach(btn => {
    btn.addEventListener('click', () => {
        resumeTrigger = btn;
        resumeDialog.showModal();   // native modal: traps focus, Esc closes, adds the ::backdrop scrim
    });
});

// close resume with animation (all close features use this)

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function closeResume() {
    if (!resumeDialog.open || resumeDialog.classList.contains('is_closing')) return;
    if (reduceMotion.matches) {
        resumeDialog.close();
        return;
    }
    resumeDialog.classList.add('is_closing');
    const finish = () => {
        clearTimeout(fallback);
        resumeDialog.removeEventListener('animationend', onEnd);
        resumeDialog.classList.remove('is_closing');
        resumeDialog.close();
    };
    const onEnd = e => {
        if (e.animationName === 'resume_out') finish();
    };
    // safety net for animation
    const fallback = setTimeout(finish, 400);   
    resumeDialog.addEventListener('animationend', onEnd);
}

// close buttons
resumeDialog.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', closeResume);
});

// click outside panel to close
resumeDialog.addEventListener('click', e => {
    if (e.target === resumeDialog) closeResume();
});

// Esc key: play the closing animation instead of vanishing instantly
resumeDialog.addEventListener('cancel', e => {
    e.preventDefault();
    closeResume();
});

// switch focus
resumeDialog.addEventListener('close', () => {
    if (resumeTrigger) resumeTrigger.focus();
});

// hero buttons
document.getElementById('github_link').addEventListener('click', () => {
    window.open('https://github.com/a-g-analytics', '_blank', 'noopener');
});
document.getElementById('email_contact').addEventListener('click', () => {
    window.location.href = 'mailto:anna.g.analytics@outlook.com';
});

// constellation chart: click the star to draw Cassiopeia
const constellation = document.getElementById('constellation');
// only hides the lines once JS is running, so without JS the chart shows complete
constellation.classList.add('armed');   

constellation.addEventListener('click', () => {
    constellation.classList.remove('drawn');
    // lets the drawing replay if the chart is clicked again
    void constellation.offsetWidth;   
    constellation.classList.add('drawn');
    constellation.setAttribute('aria-label', 'Cassiopeia constellation chart');
});

// lightbox: same idea as the whale demo 
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox_img');
let lightboxTrigger = null;

document.querySelectorAll('.lightbox_trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
        const thumb = trigger.querySelector('img');
        lightboxImg.setAttribute('src', trigger.dataset.full);   // large version from data-full
        lightboxImg.setAttribute('alt', thumb.alt);
        lightboxTrigger = trigger;
        lightbox.showModal();
    });
});

// close with animation (all close features use this, same pattern as closeResume)
function closeLightbox() {
    if (!lightbox.open || lightbox.classList.contains('is_closing')) return;
    if (reduceMotion.matches) {
        lightbox.close();
        return;
    }
    lightbox.classList.add('is_closing');
    const finish = () => {
        clearTimeout(fallback);
        lightbox.removeEventListener('animationend', onEnd);
        lightbox.classList.remove('is_closing');
        lightbox.close();
    };
    // the image's animation bubbles up to the dialog, so check which one finished
    const onEnd = e => {
        if (e.animationName === 'lightbox_out') finish();
    };
    // safety net for animation
    const fallback = setTimeout(finish, 400);
    lightbox.addEventListener('animationend', onEnd);
}

// clicking anywhere (image, backdrop, or close button) hides it
lightbox.addEventListener('click', closeLightbox);

// Esc key: play the closing animation instead of vanishing instantly
lightbox.addEventListener('cancel', e => {
    e.preventDefault();
    closeLightbox();
});

// return focus to the thumbnail that opened it
lightbox.addEventListener('close', () => {
    if (lightboxTrigger) lightboxTrigger.focus();
});

// soft skills radar: hover, focus, or tap a label to show how I've used that skill
const radarLabels = document.querySelectorAll('.radar_label');
let activeLabel = null;

function showTip(label) {
    if (activeLabel === label) return;
    hideTip();
    activeLabel = label;
    label.classList.add('is_active');
    document.getElementById(label.getAttribute('aria-describedby')).classList.add('is_shown');
}

function hideTip() {
    if (!activeLabel) return;
    activeLabel.classList.remove('is_active');
    document.getElementById(activeLabel.getAttribute('aria-describedby')).classList.remove('is_shown');
    activeLabel = null;
}

// keeps the popup open while the pointer moves between a label and its popup (so it can be read and hovered)
function leaving(e) {
    const to = e.relatedTarget;
    if (!to || !(to.closest('.radar_label.is_active') || to.closest('.radar_tip.is_shown'))) hideTip();
}

radarLabels.forEach(label => {
    label.addEventListener('mouseenter', () => showTip(label));
    label.addEventListener('focus', () => showTip(label));
    label.addEventListener('click', () => showTip(label));   // touch screens, and Safari, which doesn't focus buttons on tap
    label.addEventListener('mouseleave', leaving);
    label.addEventListener('blur', () => {
        if (!label.matches(':hover') && !document.querySelector('.radar_tip.is_shown:hover')) hideTip();
    });
});

document.querySelectorAll('.radar_tip').forEach(tip => tip.addEventListener('mouseleave', leaving));

// Esc or a tap anywhere else closes it
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') hideTip();
});
document.addEventListener('click', e => {
    if (!e.target.closest('.radar_label, .radar_tip')) hideTip();
});