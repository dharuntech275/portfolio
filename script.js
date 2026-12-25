// Highlight the active link in the floating bottom pill menu
const pillNav = document.querySelector(".pill-nav");
const pillLinks = document.querySelectorAll(".pill-link");
const sections = document.querySelectorAll("main section[id]");
let activeSectionId = "home";

function setActiveLink(sectionId) {
  if (sectionId === activeSectionId) {
    return;
  }

  activeSectionId = sectionId;

  pillLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${sectionId}`;
    link.classList.toggle("active", isActive);

    // On mobile, scroll the bottom menu so the active item stays visible
    if (isActive && pillNav.scrollWidth > pillNav.clientWidth) {
      link.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest"
      });
    }
  });
}

// Update active pill immediately when clicked
pillLinks.forEach((link) => {
  link.addEventListener("click", () => {
    const targetId = link.getAttribute("href").replace("#", "");
    setActiveLink(targetId);
  });
});

// Update active pill while scrolling through sections
window.addEventListener("scroll", () => {
  let currentId = "home";

  // Highlight "Contact" when scrolled to the bottom of the page
  const atBottom =
    window.innerHeight + Math.ceil(window.scrollY) >=
    document.documentElement.scrollHeight - 10;

  if (atBottom) {
    currentId = "contact";
  } else {
    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 200;
      if (window.scrollY >= sectionTop) {
        currentId = section.getAttribute("id");
      }
    });
  }

  setActiveLink(currentId);
});

// Light fade-in animation when sections scroll into view
const revealElements = document.querySelectorAll(".scroll-reveal");

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

revealElements.forEach((element) => {
  revealObserver.observe(element);
});
