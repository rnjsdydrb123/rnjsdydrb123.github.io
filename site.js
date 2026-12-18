// Iron Anvil Studio — Language menu, interactive category filter, and gallery lightbox.
// Progressive enhancement: without JS, language menu opens natively, all packs are visible, and lightbox links open full images.
(function () {
  // 1. Language menu
  var menu = document.querySelector('details.lang');
  if (menu) {
    document.addEventListener('click', function (e) {
      if (menu.open && !menu.contains(e.target)) menu.open = false;
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') menu.open = false;
    });
  }

  // 2. Interactive category filter bar
  var filterDock = document.querySelector('.filter-dock');
  if (filterDock) {
    var tabs = Array.prototype.slice.call(filterDock.querySelectorAll('.filter-tab[data-filter]'));
    var sections = Array.prototype.slice.call(document.querySelectorAll('.category[data-category]'));

    function applyFilter(cat) {
      var valid = cat === 'all' || sections.some(function (s) { return s.getAttribute('data-category') === cat; });
      var target = valid ? cat : 'all';

      tabs.forEach(function (tab) {
        var active = tab.getAttribute('data-filter') === target;
        tab.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      sections.forEach(function (sec) {
        var match = target === 'all' || sec.getAttribute('data-category') === target;
        sec.hidden = !match;
      });
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () {
        applyFilter(tab.getAttribute('data-filter'));
      });
      tab.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          var next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
          next.focus();
          applyFilter(next.getAttribute('data-filter'));
        }
      });
    });

    // Ensure jumping to any #pack-* or #cat-* anchor reveals its section if currently filtered out
    function revealAnchorTarget(hash) {
      if (!hash || hash.length < 2) return;
      var target = document.getElementById(hash.slice(1));
      if (!target) return;
      var owner = target.closest ? target.closest('.category[data-category]') : null;
      if (owner && owner.hidden) {
        applyFilter('all');
      }
    }

    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      revealAnchorTarget(a.getAttribute('href'));
    });

    window.addEventListener('hashchange', function () {
      revealAnchorTarget(window.location.hash);
    });

    if (window.location.hash) {
      revealAnchorTarget(window.location.hash);
    }
  }

  // 3. Lightbox for legacy gallery pages (packs/ww2-aircraft-mega-pack.html)
  var links = Array.prototype.slice.call(document.querySelectorAll('a[data-lightbox]'));
  var box = document.querySelector('dialog.lightbox');
  if (!links.length || !box || typeof box.showModal !== 'function') return;

  var img = box.querySelector('img');
  var cap = box.querySelector('figcaption');
  var index = 0;

  function show(i) {
    index = (i + links.length) % links.length;
    var link = links[index];
    var label = link.parentNode.querySelector('.cap');
    img.src = link.getAttribute('href');
    img.alt = link.querySelector('img').alt;
    cap.textContent = '';
    if (!label) return;
    var title = document.createElement('b');
    title.textContent = label.firstChild.textContent;
    cap.appendChild(title);
    var small = label.querySelector('small');
    if (small) cap.appendChild(document.createTextNode(' · ' + small.textContent));
  }

  links.forEach(function (link, i) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      show(i);
      box.showModal();
    });
  });

  box.querySelector('.close').addEventListener('click', function () { box.close(); });
  box.querySelector('.prev').addEventListener('click', function () { show(index - 1); });
  box.querySelector('.next').addEventListener('click', function () { show(index + 1); });

  box.addEventListener('click', function (e) {
    if (e.target === box || e.target.tagName === 'FIGURE') box.close();
  });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
  box.addEventListener('close', function () { img.removeAttribute('src'); });

  var startX = null;
  box.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(dx < 0 ? index + 1 : index - 1);
    startX = null;
  });
})();
