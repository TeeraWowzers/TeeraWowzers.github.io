const menuButton = document.querySelector('.menu-button');
const navigation = document.querySelector('.site-nav');
const header = document.querySelector('[data-header]');
const progressBar = document.querySelector('.scroll-progress span');
const soundToggle = document.querySelector('.sound-toggle');
const soundLabel = document.querySelector('.sound-label');
const imageDialog = document.querySelector('.image-dialog');
const dialogImage = imageDialog?.querySelector('img');
const dialogCaption = imageDialog?.querySelector('p');
const galleryItems = [...document.querySelectorAll('.case figure, .archive-grid figure')];
let audioContext;
let soundEnabled = false;
let activeImage = 0;

try {
  soundEnabled = localStorage.getItem('terra-sound') === 'on';
} catch {
  soundEnabled = false;
}

const syncSoundButton = () => {
  soundToggle?.setAttribute('aria-pressed', String(soundEnabled));
  soundToggle?.setAttribute('aria-label', `Turn interface sounds ${soundEnabled ? 'off' : 'on'}`);
  if (soundLabel) soundLabel.textContent = `Sound ${soundEnabled ? 'on' : 'off'}`;
};

const playTone = (frequency = 620) => {
  if (!soundEnabled) return;
  try {
    audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === 'suspended') audioContext.resume();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.25, now + 0.065);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.035, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.1);
  } catch {
    soundEnabled = false;
    syncSoundButton();
  }
};

syncSoundButton();
soundToggle?.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  try { localStorage.setItem('terra-sound', soundEnabled ? 'on' : 'off'); } catch {}
  syncSoundButton();
  playTone(740);
});

const closeMenu = () => {
  menuButton?.setAttribute('aria-expanded', 'false');
  navigation?.classList.remove('is-open');
  document.body.style.overflow = '';
};

menuButton?.addEventListener('click', () => {
  const willOpen = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(willOpen));
  navigation?.classList.toggle('is-open', willOpen);
  document.body.style.overflow = willOpen ? 'hidden' : '';
  playTone(willOpen ? 580 : 460);
});

navigation?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => { closeMenu(); playTone(680); }));

let scrollScheduled = false;
const updateScroll = () => {
  header?.classList.toggle('is-scrolled', window.scrollY > 24);
  const available = document.documentElement.scrollHeight - window.innerHeight;
  if (progressBar) progressBar.style.transform = `scaleX(${available > 0 ? window.scrollY / available : 0})`;
  scrollScheduled = false;
};
window.addEventListener('scroll', () => {
  if (!scrollScheduled) {
    scrollScheduled = true;
    requestAnimationFrame(updateScroll);
  }
}, { passive: true });
window.addEventListener('resize', updateScroll, { passive: true });
updateScroll();

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -24px' });
  document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
} else {
  document.querySelectorAll('.reveal').forEach((element) => element.classList.add('is-visible'));
}

const showImage = (index) => {
  const item = galleryItems[index];
  const source = item?.querySelector('img');
  if (!source || !imageDialog || !dialogImage || !dialogCaption) return;
  activeImage = index;
  dialogImage.src = source.currentSrc || source.src;
  dialogImage.alt = source.alt;
  dialogCaption.textContent = item.querySelector('figcaption')?.textContent || source.alt;
  if (!imageDialog.open) imageDialog.showModal();
  playTone(520);
};

galleryItems.forEach((item, index) => {
  const image = item.querySelector('img');
  item.tabIndex = 0;
  item.setAttribute('role', 'button');
  item.setAttribute('aria-label', `Expand image: ${image.alt}`);
  item.addEventListener('click', () => showImage(index));
  item.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      showImage(index);
    }
  });
});

imageDialog?.querySelector('.dialog-close')?.addEventListener('click', () => imageDialog.close());
imageDialog?.addEventListener('click', (event) => {
  if (event.target === imageDialog) imageDialog.close();
});
imageDialog?.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight') showImage((activeImage + 1) % galleryItems.length);
  if (event.key === 'ArrowLeft') showImage((activeImage - 1 + galleryItems.length) % galleryItems.length);
});

document.querySelectorAll('.skill').forEach((skill) => {
  skill.addEventListener('click', () => {
    document.querySelectorAll('.skill.is-active').forEach((item) => {
      if (item !== skill) item.classList.remove('is-active');
    });
    skill.classList.toggle('is-active');
    playTone(590);
  });
});

document.querySelector('#year').textContent = new Date().getFullYear();
