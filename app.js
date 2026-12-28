
import * as THREE from "three";

// ======================================
// SCENE DIRECTOR ENGINE V2
// ======================================

const W = 540;
const H = 960;
const FPS = 30;
const DURATION = 15000;

const canvas = document.getElementById("outputCanvas");
const ctx = canvas.getContext("2d");

const imageInput = document.getElementById("imageInput");
const nameInput = document.getElementById("productName");
const taglineInput = document.getElementById("tagline");
const styleInput = document.getElementById("sceneStyle");

const generateBtn = document.getElementById("generateBtn");
const recordBtn = document.getElementById("recordBtn");
const status = document.getElementById("status");

// ======================================
// THREE.JS SETUP
// ======================================

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  38, W / H, 0.1, 100
);

camera.position.set(0, 0, 9);

const renderer = new THREE.WebGLRenderer({
  alpha: true,
  antialias: true,
  preserveDrawingBuffer: true
});

renderer.setSize(W, H);
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setClearColor(0x000000, 0);

const ambient = new THREE.AmbientLight(0xffffff, 1.7);
scene.add(ambient);

const keyLight = new THREE.DirectionalLight(0xffd6a0, 2.5);
keyLight.position.set(3, 5, 6);
scene.add(keyLight);

const rimLight = new THREE.PointLight(0xb56a9d, 30, 30);
rimLight.position.set(-4, 1, 4);
scene.add(rimLight);

const goldLight = new THREE.PointLight(0xffc777, 22, 25);
goldLight.position.set(3, -3, 3);
scene.add(goldLight);

// ======================================
// PRODUCT OBJECT
// ======================================

const productGroup = new THREE.Group();
scene.add(productGroup);

let productMesh = null;
let texture = null;
let productReady = false;
let generated = false;
let recording = false;
let startTime = performance.now();

let imageWidth = 1;
let imageHeight = 1;

// ======================================
// LIGHTING DECORATION
// ======================================

const ring = new THREE.Mesh(
  new THREE.TorusGeometry(2.1, 0.012, 12, 120),
  new THREE.MeshBasicMaterial({
    color: 0xc9a66d,
    transparent: true,
    opacity: 0.5
  })
);

ring.position.z = -1.5;
scene.add(ring);

const particles = [];

for (let i = 0; i < 35; i++) {
  const p = new THREE.Mesh(
    new THREE.SphereGeometry(0.012, 8, 8),
    new THREE.MeshBasicMaterial({
      color: 0xd9bd89,
      transparent: true,
      opacity: 0.6
    })
  );

  p.position.set(
    (Math.random() - 0.5) * 7,
    (Math.random() - 0.5) * 11,
    -1 + Math.random() * 2
  );

  scene.add(p);
  particles.push(p);
}

// ======================================
// UPLOAD IMAGE
// ======================================

imageInput.addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    status.textContent = "Format gambar tidak valid.";
    return;
  }

  if (file.size > 15 * 1024 * 1024) {
    status.textContent = "Maksimum ukuran gambar 15 MB.";
    return;
  }

  const url = URL.createObjectURL(file);
  const img = new Image();

  img.onload = () => {
    if (texture) texture.dispose();

    if (productMesh) {
      productGroup.remove(productMesh);
      productMesh.geometry.dispose();
      productMesh.material.dispose();
    }

    imageWidth = img.width;
    imageHeight = img.height;

    texture = new THREE.Texture(img);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;

    const aspect = img.width / img.height;

    let width = 4;
    let height = width / aspect;

    if (height > 3.8) {
      height = 3.8;
      width = height * aspect;
    }

    const geometry = new THREE.PlaneGeometry(width, height);

    const material = new THREE.MeshStandardMaterial({
      map: texture,
      transparent: true,
      roughness: 0.85,
      metalness: 0.02,
      side: THREE.DoubleSide
    });

    productMesh = new THREE.Mesh(geometry, material);
    productGroup.add(productMesh);

    productReady = true;
    generated = false;

    recordBtn.disabled = true;

    status.textContent =
      "Produk berhasil dimuat. Siap membuat cinematic.";

    URL.revokeObjectURL(url);
  };

  img.onerror = () => {
    URL.revokeObjectURL(url);
    status.textContent = "Gagal memuat gambar.";
  };

  img.src = url;
});

// ======================================
// EASING FUNCTIONS
// ======================================

function smooth(t) {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
}

function easeOut(t) {
  t = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - t, 3);
}

function easeInOut(t) {
  return t < 0.5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

// ======================================
// SCENE DIRECTOR
// ======================================

const scenes = [
  {
    name: "DRAMATIC REVEAL",
    start: 0,
    end: 3,
    zoom: [10, 7.5],
    x: [0.4, 0],
    y: [-0.2, 0],
    rot: [-0.12, 0],
    tilt: [0.08, 0],
    text: "DISCOVER THE BEAUTY",
    subtitle: "A NEW LEVEL OF ELEGANCE",
    light: 0.45
  },

  {
    name: "MACRO DETAIL",
    start: 3,
    end: 6,
    zoom: [7.5, 5.4],
    x: [-0.15, 0.25],
    y: [0.15, 0.3],
    rot: [0, -0.1],
    tilt: [0, 0.04],
    text: "DETAILS MATTER",
    subtitle: "CRAFTED TO IMPRESS",
    light: 0.75
  },

  {
    name: "PRODUCT SHOWCASE",
    start: 6,
    end: 9,
    zoom: [5.4, 6.4],
    x: [0.2, -0.2],
    y: [0, 0],
    rot: [-0.1, 0.13],
    tilt: [0.04, -0.04],
    text: "ICONIC DESIGN",
    subtitle: "MADE FOR YOUR STYLE",
    light: 0.95
  },

  {
    name: "FEATURE REVEAL",
    start: 9,
    end: 12,
    zoom: [6.4, 5.6],
    x: [-0.2, 0.15],
    y: [-0.2, 0.2],
    rot: [0.13, -0.08],
    tilt: [-0.04, 0.06],
    text: "EVERY DETAIL COUNTS",
    subtitle: "QUALITY IN EVERY TOUCH",
    light: 0.8
  },

  {
    name: "FINAL HERO",
    start: 12,
    end: 15,
    zoom: [5.6, 8],
    x: [0.1, 0],
    y: [0.1, 0],
    rot: [-0.08, 0],
    tilt: [0.05, 0],
    text: "ELEGANCE IN EVERY DETAIL",
    subtitle: "YOUR SIGNATURE STYLE",
    light: 1
  }
];

// ======================================
// GET CURRENT SCENE
// ======================================

function getScene(seconds) {
  return scenes.find(s =>
    seconds >= s.start && seconds < s.end
  ) || scenes[4];
}

// ======================================
// CAMERA AND OBJECT ANIMATION
// ======================================

function updateScene(seconds) {
  const s = getScene(seconds);
  const local = (seconds - s.start) / (s.end - s.start);

  const p = easeInOut(local);

  const zoom = THREE.MathUtils.lerp(
    s.zoom[0], s.zoom[1], p
  );

  const x = THREE.MathUtils.lerp(s.x[0], s.x[1], p);
  const y = THREE.MathUtils.lerp(s.y[0], s.y[1], p);

  camera.position.set(x, y, zoom);
  camera.lookAt(0, 0, 0);

  if (productMesh) {
    productGroup.rotation.y =
      THREE.MathUtils.lerp(s.rot[0], s.rot[1], p);

    productGroup.rotation.x =
      THREE.MathUtils.lerp(s.tilt[0], s.tilt[1], p);

    // Small floating movement
    productGroup.position.y =
      Math.sin(local * Math.PI) * 0.08;

    // Perspective motion
    productGroup.scale.setScalar(
      1 + Math.sin(local * Math.PI) * 0.025
    );
  }

  ring.rotation.z = seconds * 0.13;

  particles.forEach((particle, i) => {
    particle.position.y +=
      Math.sin(seconds + i) * 0.0008;

    particle.rotation.z += 0.003;
  });

  keyLight.intensity = 1.8 + s.light * 1.5;
  rimLight.intensity = 12 + s.light * 20;

  renderer.render(scene, camera);

  return { scene: s, local, progress: p };
}

// ======================================
// BACKGROUND
// ======================================

function drawBackground(seconds, sceneData) {
  const style = styleInput.value;

  let top = "#301b2a";
  let bottom = "#050408";

  if (style === "dark") {
    top = "#170d1b";
    bottom = "#030204";
  }

  if (style === "gold") {
    top = "#392710";
    bottom = "#080502";
  }

  const gradient = ctx.createLinearGradient(0, 0, 0, H);

  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  // Spotlight

  const sweep = seconds / 15;

  const lightX = W * (0.2 + sweep * 0.6);

  const glow = ctx.createRadialGradient(
    lightX, 450, 20,
    lightX, 450, 440
  );

  glow.addColorStop(
    0,
    "rgba(224,170,103,0.23)"
  );

  glow.addColorStop(
    1,
    "rgba(0,0,0,0)"
  );

  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Moving light beam

  ctx.save();

  ctx.translate(lightX, 0);
  ctx.rotate(0.25);

  const beam = ctx.createLinearGradient(-100, 0, 100, 0);

  beam.addColorStop(0, "rgba(255,255,255,0)");
  beam.addColorStop(0.5, "rgba(255,224,176,0.09)");
  beam.addColorStop(1, "rgba(255,255,255,0)");

  ctx.fillStyle = beam;
  ctx.fillRect(-100, 0, 200, H);

  ctx.restore();
}

// ======================================
// CINEMATIC TEXT
// ======================================

function drawTypography(seconds, s) {
  const local = (seconds - s.start) / (s.end - s.start);

  const fadeIn = smooth(local / 0.2);
  const fadeOut = 1 - smooth((local - 0.78) / 0.22);

  const alpha = fadeIn * fadeOut;

  ctx.save();
  ctx.globalAlpha = alpha;

  // Top label

  ctx.textAlign = "center";
  ctx.fillStyle = "#d7b879";
  ctx.font = "bold 14px Arial";

  ctx.fillText(
    "PREMIUM PRODUCT FILM",
    W / 2,
    115
  );

  // Main title

  ctx.fillStyle = "#fffaf1";
  ctx.font = "bold 26px Arial";

  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 15;

  ctx.fillText(
    s.text,
    W / 2,
    180
  );

  // Subtitle

  ctx.shadowBlur = 0;
  ctx.fillStyle = "#d9c9b6";
  ctx.font = "italic 17px Georgia";

  ctx.fillText(
    s.subtitle,
    W / 2,
    215
  );

  // Scene indicator

  ctx.fillStyle = "#b99b6c";
  ctx.font = "11px Arial";

  ctx.fillText(
    s.name,
    W / 2,
    870
  );

  // Progress line

  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fillRect(100, 895, 340, 2);

  ctx.fillStyle = "#d8b879";
  ctx.fillRect(
    100,
    895,
    340 * (seconds / 15),
    2
  );

  // Brand / product

  if (seconds >= 12) {
    ctx.fillStyle = "#fff";
    ctx.font = "bold 20px Arial";

    ctx.fillText(
      nameInput.value.toUpperCase().slice(0, 27),
      W / 2,
      935
    );
  }

  ctx.restore();
}

// ======================================
// FRAME RENDERING
// ======================================

function renderFrame(seconds) {
  const { scene: s } = updateScene(seconds);

  drawBackground(seconds, s);

  if (productReady) {
    ctx.drawImage(
      renderer.domElement,
      0, 0, W, H
    );
  }

  drawTypography(seconds, s);

  // Cinematic vignette

  const vignette = ctx.createRadialGradient(
    W / 2, H / 2, 250,
    W / 2, H / 2, 680
  );

  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(0,0,0,0.55)");

  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);
}

// ======================================
// GENERATE
// ======================================

generateBtn.addEventListener("click", () => {
  if (!productReady) {
    status.textContent = "Upload foto produk dahulu.";
    return;
  }

  if (!nameInput.value.trim()) {
    status.textContent = "Masukkan nama produk.";
    return;
  }

  startTime = performance.now();
  generated = true;

  recordBtn.disabled = false;

  status.textContent =
    "Scene Director V2 aktif. 5 scenes siap dimainkan.";
});

// ======================================
// PREVIEW LOOP
// ======================================

function animate() {
  requestAnimationFrame(animate);

  if (recording) return;

  const elapsed = generated
    ? (performance.now() - startTime) / 1000
    : 0;

  renderFrame(elapsed % 15);
}

animate();

// ======================================
// VIDEO EXPORT
// ======================================

recordBtn.addEventListener("click", () => {
  if (!generated) return;

  if (!canvas.captureStream || !window.MediaRecorder) {
    status.textContent =
      "Browser tidak mendukung perekaman.";
    return;
  }

  const formats = [
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm"
  ];

  const mime = formats.find(type =>
    MediaRecorder.isTypeSupported(type)
  );

  if (!mime) {
    status.textContent = "Format video tidak tersedia.";
    return;
  }

  recordBtn.disabled = true;
  generateBtn.disabled = true;

  // Deterministic timeline for recording
  generated = false;
  recording = true;

  const stream = canvas.captureStream(0);

  const track = stream.getVideoTracks()[0];

  const chunks = [];

  const recorder = new MediaRecorder(stream, {
    mimeType: mime,
    videoBitsPerSecond: 7000000
  });

  let frame = 0;

  recorder.ondataavailable = e => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: mime });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "cinematic-product-ad.webm";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 60000);

    stream.getTracks().forEach(t => t.stop());

    recordBtn.disabled = false;
    generateBtn.disabled = false;
    generated = true;
    recording = false;

    status.textContent = "Video berhasil diekspor!";
  };

  recorder.onerror = () => {
    stream.getTracks().forEach(t => t.stop());
    recordBtn.disabled = false;
    generateBtn.disabled = false;
    status.textContent = "Gagal merekam video.";
    recording = false;
  };

  const totalFrames = FPS * 15;

  recorder.start();

  function captureNextFrame() {
    if (frame >= totalFrames) {
      recorder.stop();
      return;
    }

    renderFrame(frame / FPS);

    track.requestFrame();

    frame++;

    status.textContent =
      "Rendering frame " + frame + " / " + totalFrames;

    setTimeout(captureNextFrame, 1000 / FPS);
  }

  if (track.requestFrame) {
    captureNextFrame();
  } else {
    recorder.stop();
    status.textContent =
      "Browser tidak mendukung kontrol frame. Coba Chrome.";
  }
});
