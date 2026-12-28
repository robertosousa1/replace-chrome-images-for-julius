(() => {
  const RESCAN_INTERVAL_MS = 3000;

  const images = [
    'imgs/01.jpg',
    'imgs/02.jpeg',
    'imgs/03.jpeg',
    'imgs/04.png',
    'imgs/05.jpg',
    'imgs/06.jpg',
    'imgs/07.jpg',
    'imgs/08.jpg',
  ].map((path) => chrome.runtime.getURL(path));

  const logoBackground = chrome.runtime.getURL('imgs/04.png');

  const logoSelector = ['[class*=logo]', '[class*=header]', '[id*=header]', '[id*=logo]']
    .flatMap((selector) => [selector, `${selector} span`, `${selector} h1`, `${selector} a`])
    .join(',');

  const randomImage = () => images[Math.floor(Math.random() * images.length)];

  function replaceImage(img) {
    if (images.includes(img.currentSrc || img.src)) return;

    // Not laid out yet (or hidden): the load listener or the next scan gets it.
    if (img.clientWidth === 0 || img.clientHeight === 0) return;

    // Lock the current size so the page layout does not shift.
    const { width, height } = getComputedStyle(img);
    img.style.width = width;
    img.style.height = height;

    // srcset and <picture> sources take precedence over src.
    img.removeAttribute('srcset');
    if (img.parentElement?.localName === 'picture') {
      img.parentElement
        .querySelectorAll('source')
        .forEach((source) => source.removeAttribute('srcset'));
    }

    img.src = randomImage();
  }

  function replaceAllImages() {
    document.querySelectorAll('img').forEach(replaceImage);
  }

  function replaceLogos() {
    document.querySelectorAll(logoSelector).forEach((element) => {
      if (getComputedStyle(element).backgroundImage === 'none') return;

      Object.assign(element.style, {
        backgroundImage: `url("${logoBackground}")`,
        backgroundPosition: '0 0',
        backgroundRepeat: 'no-repeat',
        backgroundSize: 'contain',
      });
    });
  }

  // "load" does not bubble, but it can be captured: this covers images that are
  // added, lazy-loaded or changed after the first scan.
  document.addEventListener(
    'load',
    (event) => {
      if (event.target instanceof HTMLImageElement) replaceImage(event.target);
    },
    true
  );

  replaceAllImages();
  replaceLogos();

  // Catches images that were hidden and became visible without a new load.
  setInterval(replaceAllImages, RESCAN_INTERVAL_MS);
})();
