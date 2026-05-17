const loader = document.getElementById("loader");
const siteHeader = document.getElementById("siteHeader");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const backToTop = document.getElementById("backToTop");
const contactForm = document.getElementById("contactForm");
const formNote = document.getElementById("formNote");
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxTitle = document.getElementById("lightboxTitle");
const lightboxClose = document.getElementById("lightboxClose");

document.body.classList.add("is-loading");

// The opening screen is intentionally brief so the page feels polished without delaying exploration.
window.addEventListener("load", () => {
  window.setTimeout(() => {
    loader.classList.add("is-hidden");
    document.body.classList.remove("is-loading");
  }, 1400);
});

const updateHeaderState = () => {
  const isScrolled = window.scrollY > 40;
  siteHeader.classList.toggle("is-scrolled", isScrolled);
  backToTop.classList.toggle("is-visible", window.scrollY > 560);
};

window.addEventListener("scroll", updateHeaderState, { passive: true });
updateHeaderState();

// Mobile menu state is mirrored to ARIA attributes for screen reader clarity.
menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("is-open");
  menuToggle.classList.toggle("is-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Menüyü kapat" : "Menüyü aç");
});

// Close the mobile menu after choosing a section to keep anchor navigation tidy.
navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    navLinks.classList.remove("is-open");
    menuToggle.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Menüyü aç");
  }
});

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Reveal animations are handled with IntersectionObserver for strong performance on mobile.
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.16
});

document.querySelectorAll(".reveal").forEach((element) => {
  revealObserver.observe(element);
});

const animateCounter = (counter) => {
  const target = Number(counter.dataset.target);
  const duration = 1300;
  const startTime = performance.now();

  const updateValue = (now) => {
    const progress = Math.min((now - startTime) / duration, 1);
    const easedProgress = 1 - Math.pow(1 - progress, 3);
    counter.textContent = Math.round(target * easedProgress).toLocaleString("tr-TR");

    if (progress < 1) {
      requestAnimationFrame(updateValue);
    }
  };

  requestAnimationFrame(updateValue);
};

// Counter animation starts only once, when the statistics are likely visible.
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.55
});

document.querySelectorAll(".stat-number").forEach((counter) => {
  counterObserver.observe(counter);
});

const galleryItems = document.querySelectorAll(".gallery-item");

// Gallery buttons pass their large image URL and title into a shared lightbox.
galleryItems.forEach((item) => {
  item.addEventListener("click", () => {
    const imageUrl = item.dataset.image;
    const imageTitle = item.dataset.title;
    lightboxImage.src = imageUrl;
    lightboxImage.alt = imageTitle;
    lightboxTitle.textContent = imageTitle;
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  });
});

const closeLightbox = () => {
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxImage.src = "";
  document.body.style.overflow = "";
};

lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && lightbox.classList.contains("is-open")) {
    closeLightbox();
  }
});

const testimonials = Array.from(document.querySelectorAll(".testimonial"));
const sliderDots = document.getElementById("sliderDots");
let activeTestimonial = 0;
let testimonialTimer;

// Slider dots are generated from the testimonial list to avoid duplicate markup.
const showTestimonial = (index) => {
  activeTestimonial = index;
  testimonials.forEach((testimonial, testimonialIndex) => {
    testimonial.classList.toggle("active", testimonialIndex === index);
  });

  sliderDots.querySelectorAll("button").forEach((dot, dotIndex) => {
    dot.classList.toggle("active", dotIndex === index);
    dot.setAttribute("aria-current", dotIndex === index ? "true" : "false");
  });
};

const startTestimonialSlider = () => {
  testimonialTimer = window.setInterval(() => {
    const nextIndex = (activeTestimonial + 1) % testimonials.length;
    showTestimonial(nextIndex);
  }, 4200);
};

testimonials.forEach((_, index) => {
  const dot = document.createElement("button");
  dot.type = "button";
  dot.setAttribute("aria-label", `${index + 1}. yorumu göster`);
  dot.addEventListener("click", () => {
    window.clearInterval(testimonialTimer);
    showTestimonial(index);
    startTestimonialSlider();
  });
  sliderDots.appendChild(dot);
});

showTestimonial(0);
startTestimonialSlider();

// Accordion behavior closes other questions so the FAQ stays compact on mobile.
document.querySelectorAll(".faq-question").forEach((question) => {
  question.addEventListener("click", () => {
    const item = question.closest(".faq-item");
    const answer = item.querySelector(".faq-answer");
    const isOpen = item.classList.contains("is-open");

    document.querySelectorAll(".faq-item").forEach((faqItem) => {
      faqItem.classList.remove("is-open");
      faqItem.querySelector(".faq-question").setAttribute("aria-expanded", "false");
      faqItem.querySelector(".faq-answer").style.maxHeight = null;
    });

    if (!isOpen) {
      item.classList.add("is-open");
      question.setAttribute("aria-expanded", "true");
      answer.style.maxHeight = `${answer.scrollHeight}px`;
    }
  });
});

// Static hosting friendly form behavior: validate in the browser and show a local response.
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formNote.textContent = "Teşekkürler. Mesajınız alındı; en kısa sürede dönüş yapılacak.";
  contactForm.reset();
});
