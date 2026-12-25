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

// -----------------------------------------
// 3D Glass Crystal Animation (Three.js r128)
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

  const isMobile = window.innerWidth <= 900;
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isMobile
    });
  } catch (err) {
    // WebGL unavailable: show soft CSS fallback orb
    visualBox.classList.add("fallback");
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.z = isMobile ? 6.4 : 6.1;

  // Lighting for violet and pink glass reflections
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
  scene.add(ambientLight);

  const violetLight = new THREE.PointLight(0x8b5cf6, 2.2, 20);
  violetLight.position.set(-4, 3, 4);
  scene.add(violetLight);

  const pinkLight = new THREE.PointLight(0xf472b6, 2.0, 20);
  pinkLight.position.set(4, -2.5, 4);
  scene.add(pinkLight);

  const peachLight = new THREE.PointLight(0xfdba74, 1.0, 18);
  peachLight.position.set(0, 4, -3);
  scene.add(peachLight);

  // Main group that gently follows mouse movement
  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  // Outer frosted glass-like crystal
  const crystalScale = isMobile ? 0.82 : 1;
  const crystalGeometry = new THREE.IcosahedronGeometry(1.38 * crystalScale, 0);
  const crystalMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xa78bfa,
    emissive: 0x3b1f6e,
    emissiveIntensity: 0.28,
    roughness: 0.14,
    metalness: 0.08,
    transparent: true,
    opacity: 0.62,
    clearcoat: 1,
    clearcoatRoughness: 0.1
  });
  const crystalMesh = new THREE.Mesh(crystalGeometry, crystalMaterial);
  rootGroup.add(crystalMesh);

  // Inner pink glowing core
  const innerGeometry = new THREE.OctahedronGeometry(0.76 * crystalScale, 0);
  const innerMaterial = new THREE.MeshStandardMaterial({
    color: 0xf472b6,
    emissive: 0xf472b6,
    emissiveIntensity: 0.5,
    roughness: 0.2,
    metalness: 0.1,
    transparent: true,
    opacity: 0.72
  });
  const innerMesh = new THREE.Mesh(innerGeometry, innerMaterial);
  rootGroup.add(innerMesh);

  // Extra wireframe edges on desktop only (fewer effects on mobile)
  let wireMesh = null;
  if (!isMobile) {
    const wireGeometry = new THREE.EdgesGeometry(crystalGeometry);
    const wireMaterial = new THREE.LineBasicMaterial({
      color: 0xf9a8d4,
      transparent: true,
      opacity: 0.55
    });
    wireMesh = new THREE.LineSegments(wireGeometry, wireMaterial);
    wireMesh.scale.setScalar(1.03);
    rootGroup.add(wireMesh);
  }

  // Create a crisp frosted-pill canvas texture for orbiting labels
  function createLabelSprite(text) {
    const padX = 28;
    const height = 56;
    const tempCanvas = document.createElement("canvas");
    const ctx = tempCanvas.getContext("2d");
    const font = "600 24px Inter, sans-serif";
    ctx.font = font;
    const textWidth = ctx.measureText(text).width;
    const width = Math.ceil(textWidth + padX * 2);

    tempCanvas.width = width;
    tempCanvas.height = height;

    // Rounded pill background
    const r = height / 2;
    ctx.fillStyle = "rgba(22, 16, 46, 0.78)";
    ctx.strokeStyle = "rgba(248, 247, 255, 0.32)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r, 1);
    ctx.lineTo(width - r, 1);
    ctx.quadraticCurveTo(width - 1, 1, width - 1, r);
    ctx.quadraticCurveTo(width - 1, height - 1, width - r, height - 1);
    ctx.lineTo(r, height - 1);
    ctx.quadraticCurveTo(1, height - 1, 1, r);
    ctx.quadraticCurveTo(1, 1, r, 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Label text
    ctx.font = font;
    ctx.fillStyle = "#F8F7FF";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, width / 2, height / 2 + 1);

    const texture = new THREE.CanvasTexture(tempCanvas);
    texture.needsUpdate = true;

    const material = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false
    });
    const sprite = new THREE.Sprite(material);
    const scaleFactor = isMobile ? 0.0086 : 0.0096;
    sprite.scale.set(width * scaleFactor, height * scaleFactor, 1);
    return sprite;
  }

  // Orbiting skill labels
  const skillNames = ["Python", "Flask", "HTML", "CSS", "Git", "Machine Learning"];
  const orbitRadiusX = isMobile ? 2.15 : 2.38;
  const orbitRadiusZ = isMobile ? 1.7 : 1.9;
  const orbitItems = skillNames.map((label, index) => {
    const sprite = createLabelSprite(label);
    const angle = (index / skillNames.length) * Math.PI * 2;
    const verticalOffset = (index % 2 === 0 ? 1 : -1) * 0.48;
    rootGroup.add(sprite);
    return { sprite, angle, verticalOffset };
  });

  function updateOrbitPositions(time) {
    orbitItems.forEach((item, index) => {
      const a = item.angle + time * 0.28;
      item.sprite.position.x = Math.cos(a) * orbitRadiusX;
      item.sprite.position.z = Math.sin(a) * orbitRadiusZ;
      item.sprite.position.y =
        item.verticalOffset + Math.sin(time * 1.1 + index) * 0.14;
    });
  }

  // Resize canvas to match container
  function resize() {
    const width = visualBox.clientWidth || 300;
    const height = visualBox.clientHeight || 300;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  resize();
  window.addEventListener("resize", resize);

  // Track gentle mouse movement (desktop)
  let targetRotX = 0;
  let targetRotY = 0;

  if (!isMobile && !prefersReducedMotion) {
    window.addEventListener("mousemove", (event) => {
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = (event.clientY / window.innerHeight) * 2 - 1;
      targetRotY = nx * 0.35;
      targetRotX = ny * 0.22;
    });
  }

  // Position and render an initial frame (also used for prefers-reduced-motion)
  updateOrbitPositions(0);
  renderer.render(scene, camera);

  if (prefersReducedMotion) {
    return;
  }

  // Animation loop paused when Home is not visible or tab is hidden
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

    // Slow crystal rotation
    crystalMesh.rotation.y = elapsed * 0.28;
    crystalMesh.rotation.x = Math.sin(elapsed * 0.25) * 0.18;

    innerMesh.rotation.y = -elapsed * 0.42;
    innerMesh.rotation.z = elapsed * 0.2;

    if (wireMesh) {
      wireMesh.rotation.copy(crystalMesh.rotation);
    }

    // Gentle mouse parallax easing
    rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.05;
    rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.05;

    // Orbit labels smoothly around the crystal
    updateOrbitPositions(elapsed);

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

  // Pause animation when Home scrolls out of view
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

  // Pause animation when browser tab is hidden
  document.addEventListener("visibilitychange", () => {
    isPageVisible = !document.hidden;
    startOrStop();
  });

  animate();
})();
