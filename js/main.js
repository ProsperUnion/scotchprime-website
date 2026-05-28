/* ===== Scotch Prime Website - JavaScript ===== */

(function () {
  'use strict';

  // --- Set current year ---
  var yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // --- Language Management ---
  var LANG_KEY = 'scotchprime-lang';
  var currentLang = localStorage.getItem(LANG_KEY) || 'zh';

  function setLang(lang) {
    currentLang = lang;
    localStorage.setItem(LANG_KEY, lang);

    // Update toggle UI
    var zhSpan = document.querySelector('.lang-zh');
    var enSpan = document.querySelector('.lang-en');
    if (zhSpan && enSpan) {
      zhSpan.classList.toggle('active', lang === 'zh');
      enSpan.classList.toggle('active', lang === 'en');
    }

    // Update all data-en/data-zh elements
    var els = document.querySelectorAll('[data-en][data-zh]');
    els.forEach(function (el) {
      var text = lang === 'en' ? el.getAttribute('data-en') : el.getAttribute('data-zh');
      if (text !== null && text !== '') {
        // Only update text nodes, preserve child elements
        updateTextContent(el, text);
      }
    });

    // Update html lang attribute
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-HK';

    // Update page title
    document.title = lang === 'en'
      ? 'Scotch Prime | Scottish Grass-Fed Beef | Hong Kong'
      : 'Scotch Prime | 蘇格蘭草飼牛肉 | 香港';
  }

  function updateTextContent(el, text) {
    // For elements with only text and possibly one child (like <a> inside <p>)
    if (el.children.length === 0) {
      el.textContent = text;
    } else {
      // Has children - set first text node
      var childNodes = el.childNodes;
      for (var i = 0; i < childNodes.length; i++) {
        if (childNodes[i].nodeType === Node.TEXT_NODE) {
          // If there are child elements, we need to be smarter
          // For mixed content, set a data attribute and handle specially
          break;
        }
      }
      // Simple approach: if textContent contains the old translations, replace
      var currentText = el.textContent.trim();
      var zhText = el.getAttribute('data-zh');
      var enText = el.getAttribute('data-en');
      if (currentText === zhText || currentText === enText) {
        el.textContent = text;
      } else {
        // Mixed content - try to prefix text before child elements
        var firstChild = el.firstChild;
        if (firstChild && firstChild.nodeType === Node.TEXT_NODE) {
          // Check if there are child elements after the text
          if (el.children.length > 0) {
            // Find the text before the first child element
            var textPart = '';
            var beforeFirstEl = true;
            for (var j = 0; j < el.childNodes.length; j++) {
              var node = el.childNodes[j];
              if (node.nodeType === Node.ELEMENT_NODE) {
                beforeFirstEl = false;
              } else if (node.nodeType === Node.TEXT_NODE && beforeFirstEl) {
                textPart += node.textContent;
              }
            }
            // Replace the text part
            var oldZh = el.getAttribute('data-zh');
            var oldEn = el.getAttribute('data-en');
            if (textPart.trim() === oldZh || textPart.trim() === oldEn) {
              // We need to replace the leading text
              var fullText = el.textContent;
              var suffix = '';
              for (var k = 1; k < el.childNodes.length; k++) {
                if (el.childNodes[k].nodeType === Node.ELEMENT_NODE) {
                  suffix = fullText.substring(fullText.indexOf(el.childNodes[k].textContent));
                  break;
                }
              }
              el.childNodes[0].textContent = text + ' ';
            }
          }
        }
      }
    }
  }

  // Language toggle button
  var langToggle = document.getElementById('langToggle');
  if (langToggle) {
    langToggle.addEventListener('click', function () {
      setLang(currentLang === 'zh' ? 'en' : 'zh');
    });
  }

  // Apply saved language on load
  setLang(currentLang);

  // --- Navbar scroll effect ---
  var navbar = document.getElementById('navbar');
  var navMenu = document.getElementById('navMenu');
  var navToggle = document.getElementById('navToggle');
  var navLinks = navMenu ? navMenu.querySelectorAll('a') : [];

  function onScroll() {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Update active nav link
    var currentId = '';
    var sections = document.querySelectorAll('section[id]');
    sections.forEach(function (sec) {
      var top = sec.offsetTop - 120;
      if (window.scrollY >= top) {
        currentId = sec.getAttribute('id');
      }
    });

    navLinks.forEach(function (link) {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + currentId) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  // --- Mobile menu toggle ---
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      navToggle.classList.toggle('active');
      navMenu.classList.toggle('active');
      document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
    });

    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        navToggle.classList.remove('active');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
  }

  // --- Scroll animations (fade-in) ---
  var fadeEls = document.querySelectorAll(
    '.feature-card, .cert-card, .sus-card, .store-item, .event-content, .product-info-card'
  );

  fadeEls.forEach(function (el) {
    el.classList.add('fade-in');
  });

  var observer;
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    fadeEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    fadeEls.forEach(function (el) {
      el.classList.add('visible');
    });
  }

  // --- Smooth scroll for anchor links ---
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = this.getAttribute('href');
      if (targetId === '#') return;
      var target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        var navH = navbar ? navbar.offsetHeight : 70;
        var top = target.getBoundingClientRect().top + window.pageYOffset - navH;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

})();
