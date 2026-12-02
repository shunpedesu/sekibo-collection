(() => {
  const scene = document.getElementById('pixelScene');
  if (!scene) return;
  scene.width = 120; scene.height = 200;
  const c = scene.getContext('2d');
  c.fillStyle = '#18242d'; c.fillRect(0, 0, 120, 200);
  let seed = 807;
  const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 65; i++) {
    c.fillStyle = i % 4 ? '#6b6970' : '#d6b779';
    c.fillRect(Math.floor(random() * 120), Math.floor(random() * 100), i % 7 ? 1 : 2, 1);
  }
  c.fillStyle = '#d4a674'; c.fillRect(88, 22, 13, 13);
  c.fillStyle = '#18242d'; c.fillRect(86, 19, 12, 13);
  for (let x = 0; x < 120; x += 3) {
    const h = Math.round(116 + Math.sin(x / 13) * 7 + Math.sin(x / 5) * 3);
    c.fillStyle = '#263844'; c.fillRect(x, h, 3, 200 - h);
    c.fillStyle = '#324248'; c.fillRect(x, h + 3, 3, 200 - h);
  }
  c.fillStyle = '#292b36'; c.fillRect(0, 160, 120, 40);
  function pixelate(img, size) {
    if (!img.complete || !img.naturalWidth) return;
    const tiny = document.createElement('canvas');
    tiny.width = size; tiny.height = Math.max(1, Math.round(size * img.naturalHeight / img.naturalWidth));
    tiny.getContext('2d').drawImage(img, 0, 0, tiny.width, tiny.height);
    img.src = tiny.toDataURL('image/png');
  }
  document.querySelectorAll('.game img').forEach(img => img.addEventListener('load', () => {
    if (!img.dataset.pixelated) { img.dataset.pixelated = '1'; pixelate(img, 42); }
  }, { once: true }));
  document.querySelectorAll('.game img').forEach(img => { if (img.complete) pixelate(img, 42); });
  const logo = document.querySelector('.logo');
  if (logo) {
    if (logo.complete) pixelate(logo, 320);
    else logo.addEventListener('load', () => pixelate(logo, 320), { once: true });
  }
})();
