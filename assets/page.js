(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const dialog = $('dialog');
  const works = [...document.querySelectorAll('.works li')];
  const clips = ResearchPixels.scan();
  const offsets = {
    bioct: 5.9,
    hypermix: 5.25,
    timing: 4.7,
    synlv: 3.8,
    compression: 2.1,
    trajectories: 4,
    transcriptomics: 5.7,
    phenotype: 5.9,
    disparities: 0.6,
    epc: 2.8,
    polybitrage: 3.9,
    acds: 1.1,
  };
  let selected = 0,
    viewer = null,
    paused = false;

  function setName(button, name) {
    button.setAttribute('aria-label', name);
    button.title = name;
  }
  function lighting(choice) {
    document.documentElement.dataset.sky = choice;
    setName($('#light'), choice === 'night' ? 'Switch to sunset' : 'Switch to night sky');
    London.redraw();
  }
  try {
    if (localStorage.getItem('sky') === 'night') lighting('night');
  } catch {
    /* The site also works with storage disabled. */
  }
  $('#light').onclick = () => {
    const choice = document.documentElement.dataset.sky === 'night' ? 'dusk' : 'night';
    lighting(choice);
    try {
      localStorage.setItem('sky', choice);
    } catch {
      /* Session only. */
    }
  };

  function updateMotion() {
    const stop = paused || dialog.open || preference.matches;
    London.pause(stop);
    clips.forEach((clip) => (stop ? clip.pause() : clip.play()));
    $('#motion').classList.toggle('stopped', paused);
    setName($('#motion'), paused ? 'Play animations' : 'Pause animations');
    if (viewer) sync();
  }
  $('#motion').onclick = () => {
    paused = !paused;
    updateMotion();
  };
  preference.addEventListener('change', () => {
    if (preference.matches && document.activeElement === playback) slider.focus();
    if (preference.matches && document.activeElement === $('#motion')) $('#light').focus();
    updateMotion();
  });

  const slider = $('#seek'),
    readout = $('output'),
    playback = $('#playback');
  function sync() {
    if (!viewer) return;
    slider.value = viewer.time;
    const label = viewer.time.toFixed(viewer.paused || preference.matches ? 2 : 1) + ' s';
    if (readout.textContent !== label) {
      readout.textContent = label;
      slider.setAttribute('aria-valuetext', label + ' of 8 s');
    }
    const action = viewer.paused ? 'Play' : 'Pause';
    if (playback.textContent !== action) playback.textContent = action;
  }
  function enlarge(index) {
    const hold = viewer ? viewer.paused : paused;
    viewer?.destroy();
    selected = (index + works.length) % works.length;
    const work = works[selected],
      large = $('#large');
    $('#viewer-title').textContent = work.querySelector('h3').firstChild.textContent.trim();
    $('#description').textContent = work.querySelector('.explanation').textContent;
    const browsing = dialog.open;
    if (!browsing) dialog.showModal();
    dialog.scrollTop = 0;
    large.removeAttribute('aria-label');
    viewer = ResearchPixels.mount(large, work.id);
    viewer.onframe = sync;
    if (hold) {
      viewer.pause();
      if (!preference.matches) viewer.seek(clips[selected].time);
    }
    updateMotion();
    if (
      browsing &&
      document.activeElement.getBoundingClientRect().bottom > dialog.getBoundingClientRect().bottom
    ) {
      $('#viewer-title').focus({ preventScroll: true });
    }
  }
  $('#gallery').onclick = () => enlarge(0);
  works.forEach((work, i) => {
    if (!preference.matches) clips[i].seek(offsets[work.id] ?? 0);
    work.querySelector('button').onclick = () => enlarge(i);
  });
  playback.onclick = () => {
    viewer.paused ? viewer.play() : viewer.pause();
    sync();
  };
  slider.oninput = () => {
    viewer.pause();
    viewer.seek(Number(slider.value));
  };
  $('#previous').onclick = () => enlarge(selected - 1);
  $('#next').onclick = () => enlarge(selected + 1);
  $('#close').onclick = () => dialog.close();
  dialog.addEventListener('keydown', (e) => {
    if (e.target === slider) return;
    if (e.key === 'ArrowRight') enlarge(selected + 1);
    if (e.key === 'ArrowLeft') enlarge(selected - 1);
  });
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dialog.close();
  });
  dialog.addEventListener('close', () => {
    viewer?.destroy();
    viewer = null;
    updateMotion();
  });
  updateMotion();
})();
