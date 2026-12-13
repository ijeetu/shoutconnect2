/* ------------------------------------------------
 * Connect Agency — Service detail page interactions
 * 01. Helpers & word splitting
 * 02. Hero entrance, cursor glow and scroll parallax
 * 03. Headings, fades and counters
 * 04. Service cards (cursor fill + reveal)
 * 05. Process (pinned horizontal scroll)
 * 06. Kinetic type band
 * 07. Why-section media reveal
 * 08. FAQ accordion
 * 09. Related cards, CTA and magnetic buttons
 * ------------------------------------------------ */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";

  window.svcReady = true;

  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function $$(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  function revealAll() {
    root.classList.remove("svc-js");
  }

  // --------------------------------------------- //
  // 08. FAQ accordion (no animation library needed)
  // --------------------------------------------- //
  $$("[data-svc-faq]").forEach(function (list) {
    var items = $$(".svc-faq__item", list);
    items.forEach(function (item) {
      var button = $(".svc-faq__q", item);
      var panel = $(".svc-faq__a", item);
      if (!button || !panel) return;
      button.addEventListener("click", function () {
        var open = !item.classList.contains("is-open");
        items.forEach(function (other) {
          if (other === item) return;
          other.classList.remove("is-open");
          var otherButton = $(".svc-faq__q", other);
          var otherPanel = $(".svc-faq__a", other);
          if (otherButton) otherButton.setAttribute("aria-expanded", "false");
          if (otherPanel) otherPanel.setAttribute("aria-hidden", "true");
        });
        item.classList.toggle("is-open", open);
        button.setAttribute("aria-expanded", open ? "true" : "false");
        panel.setAttribute("aria-hidden", open ? "false" : "true");
        if (hasGsap) window.setTimeout(function () { ScrollTrigger.refresh(); }, 600);
      });
    });
  });

  // Service cards: track the cursor for the fill origin and glow.
  $$(".svc-card").forEach(function (card) {
    function setPoint(event) {
      var rect = card.getBoundingClientRect();
      card.style.setProperty("--x", ((event.clientX - rect.left) / rect.width) * 100 + "%");
      card.style.setProperty("--y", ((event.clientY - rect.top) / rect.height) * 100 + "%");
    }
    card.addEventListener("pointerenter", setPoint);
    card.addEventListener("pointermove", setPoint);
    card.addEventListener("pointerleave", setPoint);
  });

  if (!hasGsap || reduceMotion) {
    revealAll();
    $$(".svc-stat").forEach(function (stat) { stat.classList.add("is-in"); });
    $$(".svc-step").forEach(function (step) { step.classList.add("is-active"); });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // --------------------------------------------- //
  // 01. Word splitting that keeps <em>, <strong> and <br>
  // --------------------------------------------- //
  function splitWords(element) {
    if (element.dataset.svcSplitDone) return $$(".svc-word__inner", element);
    var words = [];

    function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var parts = child.textContent.split(/(\s+)/);
          var fragment = document.createDocumentFragment();
          parts.forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              fragment.appendChild(document.createTextNode(" "));
              return;
            }
            var outer = document.createElement("span");
            var inner = document.createElement("span");
            outer.className = "svc-word";
            inner.className = "svc-word__inner";
            inner.textContent = part;
            outer.appendChild(inner);
            fragment.appendChild(outer);
            words.push(inner);
          });
          node.replaceChild(fragment, child);
        } else if (child.nodeType === 1 && child.tagName !== "BR") {
          walk(child);
        }
      });
    }

    walk(element);
    element.dataset.svcSplitDone = "true";
    return words;
  }

  // --------------------------------------------- //
  // 02. Hero
  // --------------------------------------------- //
  var hero = $(".svc-hero");
  if (hero) {
    var heroMedia = $(".svc-hero__media", hero);
    var heroImg = heroMedia ? $("img", heroMedia) : null;
    var heroRings = $(".svc-hero__rings", hero);
    var heroGlow = $(".svc-hero__glow", hero);
    var heroTitle = $(".svc-hero__title", hero);
    var heroShell = $(".svc-hero__shell", hero);
    var titleWords = heroTitle ? splitWords(heroTitle) : [];
    var heroParts = $$("[data-svc-hero]", hero);

    gsap.set(titleWords, { yPercent: 115, rotate: 4, transformOrigin: "0% 100%" });
    if (heroTitle) gsap.set(heroTitle, { visibility: "visible" });
    gsap.set(heroParts, { autoAlpha: 0, y: 34 });
    if (heroImg) gsap.set(heroImg, { scale: 1.22, autoAlpha: 0 });
    if (heroRings) gsap.set(heroRings, { autoAlpha: 0, scale: 0.7, rotate: -50 });

    var intro = gsap.timeline({ delay: 0.15, defaults: { ease: "power4.out" } });
    if (heroImg) intro.to(heroImg, { autoAlpha: 1, scale: 1, duration: 2.6, ease: "power3.out" }, 0);
    if (heroRings) intro.to(heroRings, { autoAlpha: 0.75, scale: 1, rotate: 0, duration: 2.2, ease: "expo.out" }, 0.3);
    intro.to(heroParts.slice(0, 2), { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1 }, 0.35);
    intro.to(titleWords, { yPercent: 0, rotate: 0, duration: 1.15, stagger: 0.07 }, 0.45);
    intro.to(heroParts.slice(2), { autoAlpha: 1, y: 0, duration: 1, stagger: 0.12, clearProps: "transform" }, 0.95);

    // Cursor-reactive glow and depth.
    if (canHover && heroGlow) {
      var glowX = gsap.quickTo(heroGlow, "x", { duration: 0.9, ease: "power3.out" });
      var glowY = gsap.quickTo(heroGlow, "y", { duration: 0.9, ease: "power3.out" });
      var mediaX = heroMedia ? gsap.quickTo(heroMedia, "x", { duration: 1.4, ease: "power3.out" }) : null;
      var ringsX = heroRings ? gsap.quickTo(heroRings, "x", { duration: 1.6, ease: "power3.out" }) : null;
      var ringsY = heroRings ? gsap.quickTo(heroRings, "y", { duration: 1.6, ease: "power3.out" }) : null;
      var bounds = hero.getBoundingClientRect();
      glowX(bounds.width * 0.7);
      glowY(bounds.height * 0.35);

      hero.addEventListener("pointerenter", function () {
        gsap.to(heroGlow, { autoAlpha: 1, duration: 0.8 });
      });
      hero.addEventListener("pointerleave", function () {
        gsap.to(heroGlow, { autoAlpha: 0, duration: 0.8 });
      });
      hero.addEventListener("pointermove", function (event) {
        var rect = hero.getBoundingClientRect();
        var px = (event.clientX - rect.left) / rect.width - 0.5;
        var py = (event.clientY - rect.top) / rect.height - 0.5;
        glowX(event.clientX - rect.left);
        glowY(event.clientY - rect.top);
        if (mediaX) mediaX(px * -24);
        if (ringsX) ringsX(px * 40);
        if (ringsY) ringsY(py * 30);
      });
    }

    // Scroll: image drifts, content lifts away.
    if (heroMedia) {
      gsap.to(heroMedia, {
        yPercent: 12,
        ease: "none",
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true }
      });
    }
    if (heroShell) {
      gsap.to(heroShell, {
        y: -90,
        autoAlpha: 0.15,
        ease: "none",
        scrollTrigger: { trigger: hero, start: "35% top", end: "bottom top", scrub: true }
      });
    }
  }

  // --------------------------------------------- //
  // 03. Headings, fades and counters
  // --------------------------------------------- //
  $$("[data-svc-split]").forEach(function (heading) {
    if (heading.closest(".svc-hero")) return;
    var words = splitWords(heading);
    gsap.set(words, { yPercent: 115, rotate: 3, transformOrigin: "0% 100%" });
    ScrollTrigger.create({
      trigger: heading,
      start: "top 86%",
      once: true,
      onEnter: function () {
        gsap.to(words, { yPercent: 0, rotate: 0, duration: 1.1, ease: "power4.out", stagger: 0.05 });
      }
    });
  });

  var fades = $$("[data-svc-fade]").filter(function (el) { return !el.closest(".svc-hero"); });
  gsap.set(fades, { autoAlpha: 0, y: 46 });
  ScrollTrigger.batch(fades, {
    start: "top 88%",
    once: true,
    onEnter: function (batch) {
      gsap.to(batch, {
        autoAlpha: 1, y: 0, duration: 1.05, ease: "power3.out", stagger: 0.1, overwrite: true,
        clearProps: "transform"
      });
    }
  });

  // Kickers draw their rule in.
  $$(".svc-kicker").forEach(function (kicker) {
    gsap.set(kicker, { "--svc-k": 0 });
    ScrollTrigger.create({
      trigger: kicker,
      start: "top 90%",
      once: true,
      onEnter: function () {
        gsap.to(kicker, { "--svc-k": 1, duration: 1.2, ease: "expo.out" });
      }
    });
  });

  $$(".svc-stat").forEach(function (stat, index) {
    var valueEl = $("[data-svc-count]", stat);
    ScrollTrigger.create({
      trigger: stat,
      start: "top 88%",
      once: true,
      onEnter: function () {
        window.setTimeout(function () { stat.classList.add("is-in"); }, index * 120);
        if (!valueEl) return;
        var target = parseFloat(valueEl.dataset.svcCount) || 0;
        var pad = valueEl.dataset.svcPad ? parseInt(valueEl.dataset.svcPad, 10) : 0;
        var counter = { value: 0 };
        gsap.to(counter, {
          value: target,
          duration: 2.2,
          delay: index * 0.12,
          ease: "power3.out",
          onUpdate: function () {
            var text = String(Math.round(counter.value));
            while (text.length < pad) text = "0" + text;
            valueEl.textContent = text;
          }
        });
      }
    });
  });

  // --------------------------------------------- //
  // 04. Service cards reveal
  // --------------------------------------------- //
  var cards = $$(".svc-card");
  if (cards.length) {
    gsap.set(cards, { autoAlpha: 0, y: 70 });
    ScrollTrigger.batch(cards, {
      start: "top 90%",
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, {
          autoAlpha: 1, y: 0, duration: 1.1, ease: "power4.out", stagger: 0.09,
          clearProps: "transform,opacity,visibility"
        });
        batch.forEach(function (card, i) {
          var icon = $(".svc-card__icon", card);
          if (icon) gsap.fromTo(icon, { scale: 0.4, rotate: -45 }, {
            scale: 1, rotate: 0, duration: 1.2, delay: 0.15 + i * 0.09, ease: "back.out(2)", clearProps: "transform"
          });
        });
      }
    });
  }

  // --------------------------------------------- //
  // 05. Process — pinned horizontal scroll on desktop
  // --------------------------------------------- //
  var process = $(".svc-process");
  if (process) {
    var track = $(".svc-process__track", process);
    var steps = $$(".svc-step", process);
    var barFill = $(".svc-process__bar span", process);
    var countEl = $("[data-svc-step-count]", process);

    var setActive = function (index) {
      steps.forEach(function (step, i) { step.classList.toggle("is-active", i <= index); });
      if (countEl) countEl.textContent = String(index + 1).padStart(2, "0");
    };

    var mm = gsap.matchMedia();
    mm.add("(min-width: 992px)", function () {
      var distance = function () {
        return Math.max(0, track.scrollWidth - window.innerWidth);
      };
      var tween = gsap.to(track, {
        x: function () { return -distance(); },
        ease: "none",
        scrollTrigger: {
          trigger: process,
          start: "top top",
          end: function () { return "+=" + (distance() + window.innerHeight * 0.35); },
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: function (self) {
            if (barFill) barFill.style.transform = "scaleX(" + self.progress + ")";
            setActive(Math.min(steps.length - 1, Math.floor(self.progress * steps.length * 0.999 + 0.25)));
          }
        }
      });
      setActive(0);
      steps.forEach(function (step) {
        var parts = $$(".svc-step__icon, .svc-step__title, .svc-step__text", step);
        gsap.fromTo(parts, { autoAlpha: 0.25, y: 30 }, {
          autoAlpha: 1, y: 0, stagger: 0.06, ease: "power2.out",
          scrollTrigger: {
            trigger: step,
            containerAnimation: tween,
            start: "left 85%",
            end: "left 45%",
            scrub: true
          }
        });
      });
      return function () {
        gsap.set(track, { clearProps: "transform" });
      };
    });
    mm.add("(max-width: 991px)", function () {
      steps.forEach(function (step, i) {
        ScrollTrigger.create({
          trigger: step,
          start: "top 70%",
          onEnter: function () { setActive(i); },
          onLeaveBack: function () { setActive(Math.max(0, i - 1)); }
        });
        gsap.fromTo(step, { autoAlpha: 0, x: 40 }, {
          autoAlpha: 1, x: 0, duration: 1, ease: "power3.out",
          scrollTrigger: { trigger: step, start: "top 88%", once: true }
        });
      });
    });
  }

  // --------------------------------------------- //
  // 06. Kinetic type band
  // --------------------------------------------- //
  $$(".svc-kinetic").forEach(function (band) {
    var lines = $$(".svc-kinetic__line", band);
    lines.forEach(function (line, i) {
      var from = i % 2 === 0 ? 0 : -28;
      var to = i % 2 === 0 ? -28 : 0;
      gsap.fromTo(line, { xPercent: from }, {
        xPercent: to,
        ease: "none",
        scrollTrigger: { trigger: band, start: "top bottom", end: "bottom top", scrub: 0.6 }
      });
    });
  });

  // --------------------------------------------- //
  // 07. Why-section media reveal + parallax
  // --------------------------------------------- //
  $$(".svc-why__media").forEach(function (media) {
    var img = $("img", media);
    var badge = $(".svc-why__badge", media);
    gsap.fromTo(media, { clipPath: "inset(100% 0% 0% 0%)" }, {
      clipPath: "inset(0% 0% 0% 0%)",
      duration: 1.6,
      ease: "expo.inOut",
      scrollTrigger: { trigger: media, start: "top 82%", once: true }
    });
    if (img) {
      gsap.fromTo(img, { yPercent: -6, scale: 1.15 }, {
        yPercent: 6,
        scale: 1,
        ease: "none",
        scrollTrigger: { trigger: media, start: "top bottom", end: "bottom top", scrub: true }
      });
    }
    if (badge) {
      gsap.fromTo(badge, { autoAlpha: 0, x: -30 }, {
        autoAlpha: 1, x: 0, duration: 1, delay: 0.9, ease: "power3.out",
        scrollTrigger: { trigger: media, start: "top 82%", once: true }
      });
    }
  });

  $$(".svc-pillars").forEach(function (list) {
    var items = $$("li", list);
    gsap.fromTo(items, { autoAlpha: 0, x: 40 }, {
      autoAlpha: 1, x: 0, duration: 0.9, ease: "power3.out", stagger: 0.09, clearProps: "transform",
      scrollTrigger: { trigger: list, start: "top 86%", once: true }
    });
  });

  // --------------------------------------------- //
  // 09. FAQ, related cards, covers and CTA entrances
  // --------------------------------------------- //
  var faqItems = $$(".svc-faq__item");
  if (faqItems.length) {
    gsap.fromTo(faqItems, { autoAlpha: 0, y: 30 }, {
      autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.07, clearProps: "transform",
      scrollTrigger: { trigger: ".svc-faq__list", start: "top 85%", once: true }
    });
  }

  var related = $$(".svc-rel");
  if (related.length) {
    gsap.fromTo(related, { autoAlpha: 0, y: 80, clipPath: "inset(18% 0% 0% 0%)" }, {
      autoAlpha: 1, y: 0, clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.out", stagger: 0.1,
      clearProps: "transform,clipPath",
      scrollTrigger: { trigger: ".svc-related__grid", start: "top 85%", once: true }
    });
  }

  var workRows = $(".svc-work__rows");
  if (workRows) {
    gsap.fromTo(workRows, { autoAlpha: 0, y: 60, rotate: -1.5 }, {
      autoAlpha: 1, y: 0, rotate: 0, duration: 1.4, ease: "expo.out",
      scrollTrigger: { trigger: workRows, start: "top 88%", once: true }
    });
  }

  var ctaPanel = $(".svc-cta__panel");
  if (ctaPanel) {
    gsap.fromTo(ctaPanel, { clipPath: "inset(10% 6% 10% 6%)" }, {
      clipPath: "inset(0% 0% 0% 0%)",
      ease: "none",
      scrollTrigger: { trigger: ctaPanel, start: "top bottom", end: "top 35%", scrub: true }
    });
  }

  if (canHover) {
    $$(".svc-magnetic").forEach(function (button) {
      var moveX = gsap.quickTo(button, "x", { duration: 0.6, ease: "power3.out" });
      var moveY = gsap.quickTo(button, "y", { duration: 0.6, ease: "power3.out" });
      button.addEventListener("pointermove", function (event) {
        var rect = button.getBoundingClientRect();
        moveX((event.clientX - rect.left - rect.width / 2) * 0.25);
        moveY((event.clientY - rect.top - rect.height / 2) * 0.35);
      });
      button.addEventListener("pointerleave", function () {
        moveX(0);
        moveY(0);
      });
    });
  }

  revealAll();

  // Pin distances depend on fonts and images.
  var refresh = function () { ScrollTrigger.refresh(); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  window.addEventListener("load", refresh);
})();
