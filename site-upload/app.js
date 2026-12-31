(() => {
  const config = window.CARD_CONFIG;
  const cover = document.getElementById('cover');
  const card = document.getElementById('card');
  const open = document.getElementById('open-card');
  const close = document.getElementById('close-card');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const music = document.getElementById('card-music');
  const musicToggle = document.getElementById('music-toggle');
  const musicLabel = document.getElementById('music-label');
  const musicStatus = document.getElementById('music-status');
  // Portable previews embed the audio. A Blob URL also works with Safari's media player.
  const embeddedAudio = music.getAttribute('src');
  if (embeddedAudio && embeddedAudio.startsWith('data:audio/')) {
    const [header, encoded] = embeddedAudio.split(',');
    const bytes = Uint8Array.from(atob(encoded), character => character.charCodeAt(0));
    music.src = URL.createObjectURL(new Blob([bytes], { type: header.split(';')[0].slice(5) }));
  }
  function playMusic() {
    musicStatus.hidden = true;
    const playing = music.play();
    if (playing) playing.catch(() => {
      musicLabel.textContent = 'เปิดเพลง';
      musicToggle.setAttribute('aria-pressed', 'false');
      musicStatus.textContent = 'แตะปุ่มเปิดเพลงเพื่อฟัง';
      musicStatus.hidden = false;
    });
  }
  music.addEventListener('play', () => {
    musicStatus.hidden = true;
    musicLabel.textContent = 'ปิดเพลง';
    musicToggle.setAttribute('aria-pressed', 'true');
  });
  music.addEventListener('pause', () => {
    musicLabel.textContent = 'เปิดเพลง';
    musicToggle.setAttribute('aria-pressed', 'false');
  });
  musicToggle.addEventListener('click', () => {
    if (music.paused) playMusic();
    else music.pause();
  });
  document.getElementById('names').textContent = config.names.join(' & ');
  document.getElementById('hero-image').src = config.hero.image;
  document.getElementById('signoff').textContent = config.signoff;
  const dialog = document.getElementById('photo-dialog');
  const zoomImage = document.getElementById('zoom-image');
  function showPhoto(image, alt) {
    zoomImage.src = image;
    zoomImage.alt = alt;
    dialog.showModal();
  }
  document.getElementById('hero-zoom').addEventListener('click', () =>
    showPhoto(config.hero.image, 'รูปคู่ของเรา'));
  document.getElementById('photo-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  const gallery = config.gallery;
  if (gallery && Array.isArray(gallery.photos) && gallery.photos.length) {
    document.getElementById('gallery').hidden = false;
    document.getElementById('gallery-title').textContent = gallery.title || 'รวมความทรงจำของเรา';
    document.getElementById('gallery-subtitle').textContent = gallery.subtitle || '';
    const strips = document.getElementById('photo-strips');
    const stripCount = Math.ceil(gallery.photos.length / 4);
    let photoIndex = 0;
    for (let i = 0; i < stripCount; i++) {
      const strip = document.createElement('figure');
      strip.className = 'photo-strip';
      const cord = document.createElement('span');
      cord.className = 'strip-cord';
      cord.setAttribute('aria-hidden', 'true');
      strip.append(cord);
      const frames = Math.min(4, gallery.photos.length - photoIndex);
      for (let j = 0; j < frames; j++) {
        const entry = gallery.photos[photoIndex++];
        if (!entry.image) {
          const placeholder = document.createElement('div');
          placeholder.className = 'strip-frame empty-frame';
          placeholder.textContent = 'รูป ' + String(photoIndex).padStart(2, '0');
          strip.append(placeholder);
          continue;
        }
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'strip-frame';
        button.setAttribute('aria-label', 'ขยายรูปแกลเลอรี ' + photoIndex);
        const img = document.createElement('img');
        img.src = entry.image;
        img.alt = entry.caption || 'รูปความทรงจำ ' + photoIndex;
        img.loading = 'lazy';
        button.append(img);
        button.addEventListener('click', () => showPhoto(entry.image, img.alt));
        strip.append(button);
      }
      const label = document.createElement('div');
      label.className = 'strip-decoration';
      label.setAttribute('aria-hidden', 'true');
      const sprig = document.querySelector('.botanical').cloneNode(true);
      sprig.classList.add('strip-sprig');
      label.append(sprig);
      strip.append(label);
      strips.append(strip);
    }
  }
  const list = document.getElementById('messages');
  config.messages.forEach((entry, index) => {
    const section = document.createElement('section');
    section.className = 'memory' + (index % 2 ? ' reverse' : '');
    const tag = document.createElement('div');
    tag.className = 'paper-tag chapter-tag';
    tag.setAttribute('aria-hidden', 'true');
    const tagNumber = document.createElement('span');
    tagNumber.textContent = String(index + 1).padStart(2, '0');
    tag.append(tagNumber);
    const copy = document.createElement('div');
    copy.className = 'memory-copy';
    const sprig = document.querySelector('.botanical').cloneNode(true);
    sprig.classList.add('chapter-sprig');
    const number = document.createElement('div');
    number.className = 'chapter';
    number.textContent = 'LETTER ' + String(index + 1).padStart(2, '0');
    const heading = document.createElement('h2');
    heading.textContent = entry.title;
    const paragraph = document.createElement('p');
    paragraph.textContent = entry.text;
    copy.append(sprig, number, heading, paragraph);
    const photo = document.createElement('figure');
    photo.className = 'polaroid';
    const img = document.createElement('img');
    img.src = entry.image;
    img.alt = 'รูปความทรงจำ ' + (index + 1);
    img.loading = 'lazy';
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'photo-trigger';
    trigger.setAttribute('aria-label', 'ขยายรูปความทรงจำ ' + (index + 1));
    trigger.append(img);
    trigger.addEventListener('click', () => showPhoto(entry.image, img.alt));
    photo.append(trigger);
    section.append(tag, copy, photo);
    list.append(section);
  });
  let observer;
  function observePhotos() {
    if (observer) observer.disconnect();
    const memories = document.querySelectorAll('.memory, .photo-strip');
    if (!('IntersectionObserver' in window) || reduced.matches) {
      memories.forEach(el => el.classList.add('visible'));
      return;
    }
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    memories.forEach(el => observer.observe(el));
  }
  open.addEventListener('click', () => {
    if (open.disabled) return;
    open.disabled = true;
    playMusic();
    cover.classList.add('opening');
    window.setTimeout(() => {
      cover.hidden = true;
      card.hidden = false;
      window.scrollTo(0, 0);
      card.classList.add('revealed');
      observePhotos();
      document.querySelector('h1').setAttribute('tabindex', '-1');
      document.querySelector('h1').focus({ preventScroll: true });
    }, reduced.matches ? 0 : 1250);
  });
  close.addEventListener('click', () => {
    if (observer) observer.disconnect();
    card.hidden = true;
    music.pause();
    music.currentTime = 0;
    card.classList.remove('revealed');
    document.querySelectorAll('.memory, .photo-strip').forEach(el => el.classList.remove('visible'));
    cover.classList.remove('opening');
    cover.hidden = false;
    open.disabled = false;
    window.scrollTo(0, 0);
    open.focus({ preventScroll: true });
  });
})();
