'use strict';

/* ================================
   HEADER SCROLL EFFECT
   ================================ */
const header = document.getElementById('site-header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

/* ================================
   MOBILE MENU
   ================================ */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  navLinks.classList.toggle('open');
  document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('active');
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
  });
});

/* ================================
   SCROLL REVEAL
   ================================ */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach((el, i) => {
  el.style.transitionDelay = `${(i % 5) * 0.1}s`;
  revealObserver.observe(el);
});

/* ================================
   COUNTER ANIMATION
   ================================ */
function animateCounter(el, target, duration = 2000) {
  const start = performance.now();
  const update = (now) => {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target).toLocaleString('ro-RO');
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const target = parseInt(entry.target.dataset.target, 10);
      animateCounter(entry.target, target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.impact-number').forEach(el => counterObserver.observe(el));

/* ================================
   PROGRESS BARS ANIMATION
   ================================ */
const progressObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const bars = entry.target.querySelectorAll('.goal-progress');
      bars.forEach(bar => {
        setTimeout(() => {
          bar.style.width = bar.dataset.width + '%';
        }, 300);
      });
      progressObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

const goalsSection = document.querySelector('.termometru-goals');
if (goalsSection) progressObserver.observe(goalsSection);

/* ================================
   PRODUCT FILTER
   ================================ */
const catBtns    = document.querySelectorAll('.cat-btn');
const productCards = document.querySelectorAll('.product-card');

catBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    catBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const cat = btn.dataset.cat;
    productCards.forEach(card => {
      const show = cat === 'all' || card.dataset.cat === cat;
      card.style.display = show ? '' : 'none';
      if (show) {
        card.style.animation = 'fadeIn .4s ease';
      }
    });
  });
});

/* ================================
   SHOPPING CART
   ================================ */
let cart = [];

function updateCartUI() {
  const cartSummary = document.getElementById('cart-summary');
  const cartTotal   = document.getElementById('cart-total');
  const cartItems   = document.getElementById('cart-items');

  if (cart.length === 0) {
    cartSummary.textContent = 'Coșul este gol. Adaugă produse din secțiunea de mai sus.';
    cartTotal.textContent   = '0 lei';
    cartItems.innerHTML     = '';
    return;
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  cartSummary.textContent = `${cart.reduce((s, i) => s + i.qty, 0)} produs(e) în coș`;
  cartTotal.textContent   = `${total} lei`;

  cartItems.innerHTML = cart.map((item, idx) => `
    <div class="cart-item">
      <span>${item.name}</span>
      <span>×${item.qty}</span>
      <span>${item.price * item.qty} lei</span>
      <button class="cart-item-remove" data-idx="${idx}" aria-label="Elimină">✕</button>
    </div>
  `).join('');

  cartItems.querySelectorAll('.cart-item-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      cart.splice(parseInt(btn.dataset.idx, 10), 1);
      updateCartUI();
    });
  });
}

document.querySelectorAll('.add-to-cart').forEach(btn => {
  btn.addEventListener('click', () => {
    const name  = btn.dataset.name;
    const price = parseInt(btn.dataset.price, 10);
    const existing = cart.find(i => i.name === name);
    if (existing) {
      existing.qty++;
    } else {
      cart.push({ name, price, qty: 1 });
    }
    updateCartUI();

    // Scroll to cart
    document.querySelector('.cart-section').scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    // Button feedback
    const original = btn.textContent;
    btn.textContent = '✓ Adăugat!';
    btn.style.background = 'var(--wine)';
    setTimeout(() => {
      btn.textContent = original;
      btn.style.background = '';
    }, 1200);
  });
});

/* ================================
   ORDER FORM
   ================================ */
const orderForm = document.getElementById('order-form');
const formSuccess = document.getElementById('form-success');

if (orderForm) {
  orderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    orderForm.style.display = 'none';
    formSuccess.style.display = 'block';
    cart = [];
    updateCartUI();
    formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
}

/* ================================
   TESTIMONIALS SLIDER
   ================================ */
const track      = document.getElementById('testimonials-track');
const dotsWrap   = document.getElementById('slider-dots');
const prevBtn    = document.getElementById('prev-testimonial');
const nextBtn    = document.getElementById('next-testimonial');

if (track) {
  const cards      = track.querySelectorAll('.testimonial-card');
  const isMobile   = () => window.innerWidth <= 768;
  let current = 0;
  let perPage = 3;

  function getPerPage() {
    if (window.innerWidth <= 768)  return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }

  function buildDots() {
    perPage = getPerPage();
    const count = Math.ceil(cards.length / perPage);
    dotsWrap.innerHTML = '';
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('button');
      dot.className = 'dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', `Slide ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    }
    if (current >= count) current = count - 1;
    renderSlide();
  }

  function goTo(idx) {
    perPage = getPerPage();
    const count = Math.ceil(cards.length / perPage);
    current = Math.max(0, Math.min(idx, count - 1));
    renderSlide();
    dotsWrap.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === current));
  }

  function renderSlide() {
    perPage = getPerPage();
    const cardWidth = cards[0].offsetWidth;
    const gap = 24;
    track.style.transform = `translateX(-${current * (cardWidth + gap) * perPage}px)`;
  }

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  buildDots();
  window.addEventListener('resize', buildDots);

  // Auto-advance
  let autoSlide = setInterval(() => goTo(current + 1 >= Math.ceil(cards.length / getPerPage()) ? 0 : current + 1), 5000);
  track.addEventListener('mouseenter', () => clearInterval(autoSlide));
  track.addEventListener('mouseleave', () => {
    autoSlide = setInterval(() => goTo(current + 1 >= Math.ceil(cards.length / getPerPage()) ? 0 : current + 1), 5000);
  });
}

/* ================================
   DONATION BUTTONS
   ================================ */
const donationImpacts = {
  50:  'Cu <strong>50 lei</strong> poți oferi o carte educativă unui copil din Todirești. 📖',
  100: 'Cu <strong>100 lei</strong> poți sponsoriza o săptămână de rechizite pentru doi copii. ✏️',
  200: 'Cu <strong>200 lei</strong> poți oferi rechizite școlare pentru 2 copii din Todirești. 📚',
  500: 'Cu <strong>500 lei</strong> susții integral un atelier educativ pentru 10 mame. 🏫',
};

const donationBtns   = document.querySelectorAll('.donation-btn');
const donationImpact = document.getElementById('donation-impact');
const donateBtn      = document.getElementById('donate-btn');

donationBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    donationBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const amount = parseInt(btn.dataset.amount, 10);
    if (donationImpact && donationImpacts[amount]) {
      donationImpact.innerHTML = `<p>${donationImpacts[amount]}</p>`;
    }
  });
});

if (donateBtn) {
  donateBtn.addEventListener('click', () => {
    const active = document.querySelector('.donation-btn.active');
    const customInput = document.querySelector('.donation-custom');
    const amount = customInput && customInput.value
      ? customInput.value
      : (active ? active.dataset.amount : '200');
    alert(`Mulțumim! Vei fi redirecționat spre pagina de donație pentru ${amount} lei.\n\nAceastă funcționalitate va fi disponibilă în curând.`);
  });
}

/* ================================
   NEWSLETTER FORM
   ================================ */
const newsletterForm = document.getElementById('newsletter-form');
if (newsletterForm) {
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = newsletterForm.querySelector('button');
    btn.textContent = 'Abonat! ✓';
    btn.style.background = 'var(--sage-dark)';
    btn.style.borderColor = 'var(--sage-dark)';
    newsletterForm.querySelector('input').value = '';
    setTimeout(() => {
      btn.textContent = 'Abonează-te';
      btn.style.background = '';
      btn.style.borderColor = '';
    }, 3000);
  });
}

/* ================================
   SMOOTH ANCHOR OFFSET (for fixed nav)
   ================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 80;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ================================
   FADE-IN KEYFRAMES (injected)
   ================================ */
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeIn {
    from { opacity: 0; transform: scale(.97); }
    to   { opacity: 1; transform: scale(1); }
  }
`;
document.head.appendChild(style);
