// Respect reduced motion preference across JS animations
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

// -----------------------------------------
// Navigation (desktop pill + mobile hamburger)
// -----------------------------------------
const pillLinks = document.querySelectorAll(".pill-link");
const mobileLinks = document.querySelectorAll(".mobile-link");
const sections = document.querySelectorAll("main section[id]");
const hamburgerBtn = document.getElementById("hamburgerBtn");
const mobileMenu = document.getElementById("mobileMenu");
let activeSectionId = "home";

function setActiveLink(sectionId) {
  if (sectionId === activeSectionId) {
    return;
  }
  activeSectionId = sectionId;

  pillLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${sectionId}`);
  });

  mobileLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${sectionId}`);
  });
}

function setMobileMenuOpen(isOpen) {
  if (!hamburgerBtn || !mobileMenu) {
    return;
  }
  hamburgerBtn.classList.toggle("open", isOpen);
  mobileMenu.classList.toggle("open", isOpen);
  hamburgerBtn.setAttribute("aria-expanded", String(isOpen));
  mobileMenu.setAttribute("aria-hidden", String(!isOpen));
  hamburgerBtn.setAttribute(
    "aria-label",
    isOpen ? "Close navigation menu" : "Open navigation menu"
  );
}

if (hamburgerBtn && mobileMenu) {
  hamburgerBtn.addEventListener("click", () => {
    setMobileMenuOpen(!mobileMenu.classList.contains("open"));
  });

  // Close menu when Escape is pressed
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setMobileMenuOpen(false);
    }
  });

  // Close menu when clicking outside
  document.addEventListener("click", (event) => {
    if (
      mobileMenu.classList.contains("open") &&
      !mobileMenu.contains(event.target) &&
      !hamburgerBtn.contains(event.target)
    ) {
      setMobileMenuOpen(false);
    }
  });
}

// Handle clicks on both desktop and mobile nav links
[...pillLinks, ...mobileLinks].forEach((link) => {
  link.addEventListener("click", () => {
    const targetId = link.getAttribute("href").replace("#", "");
    setActiveLink(targetId);
    setMobileMenuOpen(false);
  });
});

// Update active link while scrolling through sections
window.addEventListener(
  "scroll",
  () => {
    let currentId = "home";

    const atBottom =
      window.innerHeight + Math.ceil(window.scrollY) >=
      document.documentElement.scrollHeight - 10;

    if (atBottom) {
      currentId = "contact";
    } else {
      sections.forEach((section) => {
        const sectionTop = section.offsetTop - 220;
        if (window.scrollY >= sectionTop) {
          currentId = section.getAttribute("id");
        }
      });
    }

    setActiveLink(currentId);
  },
  { passive: true }
);

// -----------------------------------------
// Smooth scroll reveal animations
// -----------------------------------------
const revealElements = document.querySelectorAll(".scroll-reveal");

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealElements.forEach((element) => element.classList.add("visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealElements.forEach((element) => {
    revealObserver.observe(element);
  });
}

// -----------------------------------------
// Gentle 3D tilt on hover (desktop only)
// -----------------------------------------
const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (supportsHover && !prefersReducedMotion) {
  const tiltCards = document.querySelectorAll(".tilt-card");

  tiltCards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      const rotateY = (x - 0.5) * 6;
      const rotateX = (0.5 - y) * 6;
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
}

// -----------------------------------------
// Subtle 3D Glass Crystal Behind Hero Photo (Three.js r128)
// -----------------------------------------
(function initCrystalScene() {
  const heroSection = document.getElementById("home");
  const visualBox = document.getElementById("heroVisual");
  const canvas = document.getElementById("crystalCanvas");

  if (!heroSection || !visualBox || !canvas) {
    return;
  }

  // Fallback gracefully if Three.js failed to load
  if (typeof THREE === "undefined") {
    visualBox.classList.add("fallback");
    return;
  }

  const isMobile = window.innerWidth <= 768;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isMobile
    });
  } catch (err) {
    visualBox.classList.add("fallback");
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.z = 5.6;

  // Soft violet and pink lighting
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));

  const violetLight = new THREE.PointLight(0x8b5cf6, 2.0, 20);
  violetLight.position.set(-4, 3, 4);
  scene.add(violetLight);

  const pinkLight = new THREE.PointLight(0xf472b6, 1.8, 20);
  pinkLight.position.set(4, -2.5, 4);
  scene.add(pinkLight);

  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  // Subtle translucent crystal scaled to halo behind the round photo
  const crystalRadius = isMobile ? 1.65 : 1.9;
  const crystalGeometry = new THREE.IcosahedronGeometry(crystalRadius, 0);
  const crystalMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x8b5cf6,
    emissive: 0x3b1f6e,
    emissiveIntensity: 0.25,
    roughness: 0.18,
    metalness: 0.08,
    transparent: true,
    opacity: isMobile ? 0.26 : 0.34,
    clearcoat: 1,
    clearcoatRoughness: 0.15
  });
  const crystalMesh = new THREE.Mesh(crystalGeometry, crystalMaterial);
  rootGroup.add(crystalMesh);

  // Wireframe outline on desktop only for lighter mobile rendering
  let wireMesh = null;
  if (!isMobile) {
    const wireGeometry = new THREE.EdgesGeometry(crystalGeometry);
    const wireMaterial = new THREE.LineBasicMaterial({
      color: 0xf472b6,
      transparent: true,
      opacity: 0.42
    });
    wireMesh = new THREE.LineSegments(wireGeometry, wireMaterial);
    wireMesh.scale.setScalar(1.06);
    rootGroup.add(wireMesh);
  }

  function resize() {
    const width = visualBox.clientWidth || 300;
    const height = visualBox.clientHeight || 300;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  resize();
  window.addEventListener("resize", resize);

  // Gentle mouse parallax on desktop
  let targetRotX = 0;
  let targetRotY = 0;

  if (supportsHover && !prefersReducedMotion) {
    window.addEventListener("mousemove", (event) => {
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = (event.clientY / window.innerHeight) * 2 - 1;
      targetRotY = nx * 0.25;
      targetRotX = ny * 0.16;
    });
  }

  // Render an initial crisp frame
  renderer.render(scene, camera);

  if (prefersReducedMotion) {
    return;
  }

  let isHomeVisible = true;
  let isPageVisible = !document.hidden;
  let animationId = null;
  const clock = new THREE.Clock();

  function animate() {
    if (!isHomeVisible || !isPageVisible) {
      animationId = null;
      return;
    }

    animationId = requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    crystalMesh.rotation.y = elapsed * 0.2;
    crystalMesh.rotation.x = Math.sin(elapsed * 0.22) * 0.16;

    if (wireMesh) {
      wireMesh.rotation.y = -elapsed * 0.14;
      wireMesh.rotation.x = crystalMesh.rotation.x;
    }

    rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.04;
    rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.04;

    renderer.render(scene, camera);
  }

  function startOrStop() {
    if (isHomeVisible && isPageVisible && animationId === null) {
      animate();
    } else if ((!isHomeVisible || !isPageVisible) && animationId !== null) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
  }

  const homeObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        isHomeVisible = entry.isIntersecting;
        startOrStop();
      });
    },
    { threshold: 0.05 }
  );
  homeObserver.observe(heroSection);

  document.addEventListener("visibilitychange", () => {
    isPageVisible = !document.hidden;
    startOrStop();
  });

  animate();
})();
