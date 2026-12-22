/* Sistema de movimiento ECO: entradas cubic-bezier(.16,1,.3,1) ≈ expo.out; escenas power3.inOut. Solo transform/opacity/clip-path. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* menú */
  const mb = $('.menu-btn'), nav = $('#nav');
  mb && mb.addEventListener('click', () => mb.setAttribute('aria-expanded', nav.classList.toggle('open')));

  /* FAQ: solo una abierta; la anterior se cierra con animación (grid-template-rows en CSS) */
  $$('[data-faq]').forEach(box => {
    const qs = $$('.faq-q', box);
    qs.forEach(q => q.addEventListener('click', () => {
      const open = q.getAttribute('aria-expanded') === 'true';
      qs.forEach(o => o.setAttribute('aria-expanded', 'false'));
      if (!open) q.setAttribute('aria-expanded', 'true');
    }));
  });

  /* formulario → enlace de WhatsApp con el mensaje armado */
  const f = $('#contact');
  if (f) {
    const a = $('#send'), g = i => $('#' + i).value.trim();
    const up = () => { a.href = 'https://wa.me/' + a.href.split('wa.me/')[1].split('?')[0] + '?text=' + encodeURIComponent(`Olá! Sou ${g('nome') || '(nome)'}. ${g('msg')} Contato: ${g('contato')}`.trim()); };
    f.addEventListener('input', up); f.addEventListener('submit', e => e.preventDefault()); up();
  }

  /* movimiento: solo con GSAP cargado y sin reduced-motion; si falla algo, el sitio ya se lee completo */
  const start = () => {
    if (reduce || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add('motion');
    const EASE = 'expo.out', fine = matchMedia('(pointer:fine)').matches;

    if (window.Lenis) {
      const lenis = new Lenis({ duration: 1.1, anchors: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    /* momento estrella: escena fija "Do projeto à chave" (solo escritorio) */
    gsap.matchMedia().add('(min-width: 961px)', () => {
      const sc = $('.scene'); if (!sc) return;
      const ims = $$('.scene-media img', sc), li = $$('.scene-steps li', sc);
      gsap.set(li, { opacity: 0.32 }); gsap.set(li[0], { opacity: 1 }); li[0].classList.add('on');
      gsap.set(ims.slice(1), { clipPath: 'inset(100% 0 0 0)' });
      const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' }, scrollTrigger: { trigger: sc, start: 'top top', end: () => '+=' + innerHeight * 3, pin: true, anticipatePin: 1, invalidateOnRefresh: true, scrub: 0.6 } });
      ims.slice(1).forEach((im, k) => {
        const i = k + 1;
        tl.to(im, { clipPath: 'inset(0% 0 0 0)', duration: 1 }, i).fromTo(im, { scale: 1.12 }, { scale: 1, duration: 1 }, i)
          .to(li[i - 1], { opacity: 0.32, duration: 0.4 }, i).to(li[i], { opacity: 1, duration: 0.4 }, i + 0.2)
          .add(() => li.forEach((x, n) => x.classList.toggle('on', n === i)), i + 0.2);
      });
      tl.to({}, { duration: 0.4 });
    });

    /* titulares: palabras que suben desde una máscara */
    $$('[data-split]').forEach(el => {
      const txt = el.textContent.trim();
      el.setAttribute('aria-label', txt);
      el.innerHTML = txt.split(/\s+/).map(w => `<span class="line" aria-hidden="true"><span>${w}</span></span>`).join(' ');
      gsap.from($$('.line>span', el), { yPercent: 115, duration: 1, ease: EASE, stagger: 0.07, delay: 0.9,
        scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });

    /* revelados de bloque, escalonado entre hermanos */
    ScrollTrigger.batch($$('[data-reveal]'), {
      start: 'top 90%', once: true,
      onEnter: els => gsap.fromTo(els, { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: EASE, stagger: 0.08, clearProps: 'transform' })
    });
    gsap.set($$('[data-reveal]'), { opacity: 0 });

    /* imágenes: máscara clip-path + zoom suave que se asienta */
    $$('[data-clip]').forEach(el => {
      const im = $('img', el);
      gsap.fromTo(el, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.3, ease: 'power3.inOut', delay: el.closest('.hero') ? 1 : 0,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      im && gsap.fromTo(im, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    /* botones magnéticos (solo escritorio) */
    if (fine) $$('[data-magnetic]').forEach(b => {
      const x = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3.out' }), y = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3.out' });
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.22); y((e.clientY - r.top - r.height / 2) * 0.3); });
      b.addEventListener('pointerleave', () => { x(0); y(0); });
    });

    ScrollTrigger.refresh(); setTimeout(()=>ScrollTrigger.refresh(),600);
  };

  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();

(function(){var c=document.getElementById('cookie'),k='eco-aviso';if(!c)return;try{if(!localStorage.getItem(k))c.hidden=false}catch(e){c.hidden=false}
document.getElementById('cookie-ok').addEventListener('click',function(){c.hidden=true;try{localStorage.setItem(k,'1')}catch(e){}})})();
