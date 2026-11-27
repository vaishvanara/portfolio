/**
 * Interactive Features (script.js)
 * Pure Vanilla JavaScript implementation.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Lucide Icons
  initLucideIcons();

  // 2. Setup Scroll Reveal Animation for Content Sections below the fold
  initScrollReveal();

  // 3. Setup Active Scroll Position Tracking Highlight for Sidebar Navigation
  initScrollSpy();

  // 4. Setup Smooth Scroll for Navigation Links
  initSmoothScroll();

  // 5. Setup Dynamic Back to Top Button
  initBackToTop();

  // 6. Setup Project Image Lightbox Modal
  initImageLightbox();

  // 7. Setup Custom Contact Form Validation & Submission
  initContactForm();

  // 8. Accordion / Foldable Keyboard & Toggle Accessibility
  initFoldables();
});

/**
 * Scroll Reveal Animation using IntersectionObserver
 * Monitors content sections as they scroll into view and smoothly reveals them
 */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.content-section:not(#about), .section-divider, .contact-form');
  const aboutSection = document.getElementById('about');

  // Top section (#about) is always revealed immediately
  if (aboutSection) {
    aboutSection.classList.add('reveal');
  }

  if (!revealElements.length) return;

  // Accessibility check: prefers-reduced-motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    revealElements.forEach((el) => el.classList.add('reveal'));
    return;
  }

  // Keep all content visible if the browser cannot provide the observer.
  if (!('IntersectionObserver' in window)) return;

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -50px 0px',
    threshold: 0.15
  };

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal');
        revealObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.documentElement.classList.add('reveal-enabled');
  revealElements.forEach((el) => revealObserver.observe(el));
}

/**
 * Initialize Lucide Icons with fallback support
 */
function initLucideIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

/**
 * Sticky tracking highlight showing the active scroll position
 * Uses IntersectionObserver for high performance section tracking
 */
function initScrollSpy() {
  const sections = document.querySelectorAll('.content-section');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!sections.length || !navLinks.length) return;

  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -60% 0px', // Trigger when section is in top half of viewport
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        setActiveNavLink(id);
      }
    });
  }, observerOptions);

  sections.forEach((section) => observer.observe(section));

  // Fallback scroll listener in case IntersectionObserver margin behavior needs fine-tuning
  window.addEventListener('scroll', () => {
    const scrollPosition = window.scrollY + 200;
    
    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPosition >= top && scrollPosition < top + height) {
        setActiveNavLink(id);
      }
    });
  }, { passive: true });
}

/**
 * Helper to update active nav link highlight
 */
function setActiveNavLink(sectionId) {
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach((link) => {
    const linkSection = link.getAttribute('data-section');
    if (linkSection === sectionId) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

/**
 * Smooth scrolling handler for nav links
 */
function initSmoothScroll() {
  const navLinks = document.querySelectorAll('.nav-link');

  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('href');
      const targetSection = document.querySelector(targetId);

      if (targetSection) {
        // Force the section to reveal immediately so layout transforms don't throw off the scroll position
        targetSection.classList.add('reveal');

        // Scroll smoothly to the target, respecting scroll-margin-top
        targetSection.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });

        // Set focus for accessibility
        targetSection.setAttribute('tabindex', '-1');
      }
    });
  });
}

/**
 * Back to Top button functionality
 */
function initBackToTop() {
  const backToTopBtn = document.getElementById('back-to-top');
  if (!backToTopBtn) return;

  const toggleBackToTop = () => {
    if (window.scrollY > 300) {
      backToTopBtn.classList.add('visible');
    } else {
      backToTopBtn.classList.remove('visible');
    }
  };

  window.addEventListener('scroll', toggleBackToTop, { passive: true });
  toggleBackToTop();

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

/**
 * Project Image Lightbox Modal
 */
function initImageLightbox() {
  const lightbox = document.getElementById('image-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const closeBtn = document.getElementById('lightbox-close');
  const backdrop = document.querySelector('.lightbox-backdrop');

  if (!lightbox || !lightboxImg) return;

  const projectImages = document.querySelectorAll('.project-image-container');

  projectImages.forEach((container) => {
    container.addEventListener('click', () => {
      const img = container.querySelector('img');
      if (img) {
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightboxCaption.textContent = img.alt;
        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  const closeLightbox = () => {
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (backdrop) backdrop.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('active')) {
      closeLightbox();
    }
  });
}

/**
 * Custom Foldable / Accordion details accessibility
 */
function initFoldables() {
  const foldables = document.querySelectorAll('.foldable-item');

  foldables.forEach((item) => {
    item.addEventListener('toggle', () => {
      // Re-initialize Lucide icons if dynamically opened
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    });
  });
}

/**
 * Contact Form validation and submission
 */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');

  if (!form) return;

  const fields = [
    { id: 'name', errorId: 'name-error', validate: (val) => val.trim().length > 0 },
    { id: 'email', errorId: 'email-error', validate: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) },
    { id: 'subject', errorId: 'subject-error', validate: (val) => val.trim().length > 0 },
    { id: 'message', errorId: 'message-error', validate: (val) => val.trim().length > 0 }
  ];

  // Clear errors on input
  fields.forEach(({ id, errorId }) => {
    const input = document.getElementById(id);
    const errorEl = document.getElementById(errorId);
    if (input && errorEl) {
      input.addEventListener('input', () => {
        input.classList.remove('input-error');
        errorEl.classList.remove('visible');
      });
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let isValid = true;

    fields.forEach(({ id, errorId, validate }) => {
      const input = document.getElementById(id);
      const errorEl = document.getElementById(errorId);
      if (input && errorEl) {
        if (!validate(input.value)) {
          input.classList.add('input-error');
          errorEl.classList.add('visible');
          isValid = false;
        } else {
          input.classList.remove('input-error');
          errorEl.classList.remove('visible');
        }
      }
    });

    if (isValid && feedback) {
      const submitBtn = document.getElementById('submit-btn');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.7';
        submitBtn.querySelector('span').textContent = 'Sending...';
      }

      try {
        const formData = new FormData(form);
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Accept': 'application/json'
          },
          body: formData
        });

        const result = await response.json();

        feedback.style.display = 'block';
        if (response.status === 200) {
          form.reset();
          feedback.className = 'form-feedback success';
          feedback.innerHTML = '<strong>Thank you!</strong> Your message has been sent successfully. John will get back to you soon.';
        } else {
          feedback.className = 'form-feedback error';
          feedback.innerHTML = `<strong>Error:</strong> ${result.message || 'Something went wrong. Please try again.'}`;
        }
      } catch (error) {
        feedback.style.display = 'block';
        feedback.className = 'form-feedback error';
        feedback.innerHTML = '<strong>Network Error:</strong> Please check your connection and try again.';
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.style.opacity = '1';
          submitBtn.querySelector('span').textContent = 'Send Message';
        }

        setTimeout(() => {
          feedback.style.display = 'none';
          feedback.className = 'form-feedback';
        }, 6000);
      }
    }
  });
}
