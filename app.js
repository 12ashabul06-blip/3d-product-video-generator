import * as THREE from "three";

// ==============================
// CONFIGURATION
// ==============================

const WIDTH = 540;
const HEIGHT = 960;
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

// ==============================
// THREE.JS ENGINE
// ==============================

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  38,
  WIDTH / HEIGHT,
  0.1,
  100
);

camera.position.set(0, 0, 9);

const renderer = new THREE.WebGLRenderer({
  alpha: true,
  antialias: true,
  preserveDrawingBuffer: true
});

renderer.setSize(WIDTH, HEIGHT);
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;

scene.add(new THREE.AmbientLight(0xffffff, 2));

const keyLight = new THREE.PointLight(
  0xffd8a0,
  45,
  30
);

keyLight.position.set(3, 4, 5);
scene.add(keyLight);

const rimLight = new THREE.PointLight(
  0x9d477a,
  30,
  30
);

rimLight.position.set(-4, 1, 3);
scene.add(rimLight);

// Decorative golden ring

const ringGeometry = new THREE.TorusGeometry(
  1.9,
  0.012,
  12,
  100
);

const ringMaterial = new THREE.MeshBasicMaterial({
  color: 0xb99555,
  transparent: true,
  opacity: 0.65
});

const ring = new THREE.Mesh(
  ringGeometry,
  ringMaterial
);

ring.position.z = -1;
scene.add(ring);

// Product container

const productGroup = new THREE.Group();
scene.add(productGroup);

let productMesh = null;
let uploadedTexture = null;
let generated = false;
let startTime = performance.now();

// ==============================
// UPLOAD PRODUCT
// ==============================

imageInput.addEventListener("change", event => {

  const file = event.target.files[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    status.textContent = "File harus berupa gambar.";
    return;
  }

  if (file.size > 15 * 1024 * 1024) {
    status.textContent = "Ukuran gambar maksimal 15 MB.";
    return;
  }

  const imageURL = URL.createObjectURL(file);

  const image = new Image();

  image.onload = () => {

    if (uploadedTexture) {
      uploadedTexture.dispose();
    }

    if (productMesh) {
      productGroup.remove(productMesh);
      productMesh.geometry.dispose();
      productMesh.material.dispose();
    }

    uploadedTexture = new THREE.Texture(image);
    uploadedTexture.colorSpace = THREE.SRGBColorSpace;
    uploadedTexture.needsUpdate = true;

    const aspect = image.width / image.height;

    let width = 3.8;
    let height = width / aspect;

    if (height > 3.5) {
      height = 3.5;
      width = height * aspect;
    }

    const geometry = new THREE.PlaneGeometry(
      width,
      height
    );

    const material = new THREE.MeshBasicMaterial({
      map: uploadedTexture,
      transparent: true,
      side: THREE.DoubleSide
    });

    productMesh = new THREE.Mesh(
      geometry,
      material
    );

    productGroup.add(productMesh);

    generated = false;
    recordBtn.disabled = true;

    URL.revokeObjectURL(imageURL);

    status.textContent =
      "Produk berhasil diunggah. Siap membuat animasi.";

    generateBtn.disabled = false;
  };

  image.onerror = () => {
    URL.revokeObjectURL(imageURL);
    status.textContent = "Gagal membaca gambar.";
  };

  image.src = imageURL;

});

// ==============================
// GENERATE VIDEO SCENE
// ==============================

generateBtn.addEventListener("click", () => {

  if (!productMesh) {
    status.textContent = "Upload foto produk terlebih dahulu.";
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
    "Scene cinematic berhasil dibuat.";

});

// ==============================
// BACKGROUND STYLE
// ==============================

function getBackground() {

  const style = styleInput.value;

  if (style === "gold") {
    return ["#36230f", "#100b08", "#050403"];
  }

  if (style === "dark") {
    return ["#251021", "#100711", "#050407"];
  }

  return ["#301b2a", "#100b12", "#050408"];
}

// ==============================
// TEXT DRAWING
// ==============================

function drawText(time) {

  const progress = Math.min(time / 1500, 1);

  const alpha = Math.max(0, Math.min(1, progress));

  ctx.save();

  ctx.globalAlpha = alpha;

  // Brand label

  ctx.textAlign = "center";
  ctx.fillStyle = "#dfc18a";
  ctx.font = "bold 17px Arial";

  ctx.fillText(
    "PREMIUM COLLECTION",
    WIDTH / 2,
    125
  );

  // Product name

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 32px Arial";

  ctx.fillText(
    nameInput.value.toUpperCase().slice(0, 26),
    WIDTH / 2,
    190
  );

  // Tagline

  ctx.fillStyle = "#d8c8bb";
  ctx.font = "italic 19px Georgia";

  ctx.fillText(
    taglineInput.value.slice(0, 40),
    WIDTH / 2,
    235
  );

  // Bottom label

  ctx.fillStyle = "#d4b67e";
  ctx.font = "13px Arial";

  ctx.fillText(
    "DESIGNED FOR YOUR STYLE",
    WIDTH / 2,
    855
  );

  // Golden divider

  ctx.fillStyle = "#b99555";

  ctx.fillRect(
    WIDTH / 2 - 48,
    880,
    96,
    2
  );

  ctx.restore();

}

// ==============================
// RENDER ENGINE
// ==============================

function render() {

  requestAnimationFrame(render);

  const now = performance.now();

  const elapsed = now - startTime;

  const t = generated
    ? (elapsed % DURATION) / DURATION
    : 0;

  // Camera movement

  camera.position.x = Math.sin(t * Math.PI * 2) * 0.18;

  camera.position.y = Math.cos(t * Math.PI * 2) * 0.12;

  camera.position.z = 9 - Math.sin(t * Math.PI * 2) * 0.25;

  camera.lookAt(0, 0, 0);

  // Product animation

  if (productMesh) {

    productGroup.rotation.y = generated
      ? Math.sin(t * Math.PI * 2) * 0.22
      : 0;

    productGroup.rotation.x = generated
      ? Math.sin(t * Math.PI * 2) * 0.05
      : 0;

    const zoom = generated
      ? 1 + Math.sin(t * Math.PI * 2) * 0.045
      : 1;

    productGroup.scale.setScalar(zoom);

    productGroup.position.y = generated
      ? Math.sin(t * Math.PI * 2) * 0.12
      : 0;

  }

  ring.rotation.z += 0.001;

  renderer.render(scene, camera);

  // Background gradient

  const colors = getBackground();

  const gradient = ctx.createLinearGradient(
    0, 0, 0, HEIGHT
  );

  gradient.addColorStop(0, colors[0]);
  gradient.addColorStop(0.5, colors[1]);
  gradient.addColorStop(1, colors[2]);

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Ambient light glow

  const glow = ctx.createRadialGradient(
    WIDTH / 2,
    450,
    20,
    WIDTH / 2,
    450,
    430
  );

  glow.addColorStop(0, "rgba(190,135,90,0.19)");
  glow.addColorStop(1, "rgba(0,0,0,0)");

  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Three dimensional scene

  ctx.drawImage(
    renderer.domElement,
    0,
    0,
    WIDTH,
    HEIGHT
  );

  if (generated) {
    drawText(elapsed);
  } else if (productMesh) {
    ctx.textAlign = "center";
    ctx.fillStyle = "#d8c8bb";
    ctx.font = "18px Arial";
    ctx.fillText("PRODUCT PREVIEW", WIDTH / 2, 855);
  } else {
    ctx.textAlign = "center";
    ctx.fillStyle = "#a99da7";
    ctx.font = "20px Arial";
    ctx.fillText(
      "UPLOAD YOUR PRODUCT",
      WIDTH / 2,
      HEIGHT / 2
    );
  }

}

render();

// ==============================
// VIDEO EXPORT
// ==============================

recordBtn.addEventListener("click", () => {

  if (!generated) return;

  if (!canvas.captureStream || !window.MediaRecorder) {
    status.textContent =
      "Browser ini belum mendukung perekaman video.";
    return;
  }

  const mimeTypes = [
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm"
  ];

  const mimeType = mimeTypes.find(type =>
    MediaRecorder.isTypeSupported(type)
  );

  if (!mimeType) {
    status.textContent =
      "Format perekaman tidak didukung browser.";
    return;
  }

  const stream = canvas.captureStream(30);

  const chunks = [];

  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: 5000000
  });

  recordBtn.disabled = true;
  generateBtn.disabled = true;

  status.textContent = "Sedang merekam video...";

  recorder.ondataavailable = event => {
    if (event.data.size > 0) {
      chunks.push(event.data);
    }
  };

  recorder.onstop = () => {

    const blob = new Blob(chunks, {
      type: mimeType
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "product-advertisement.webm";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 60000);

    stream.getTracks().forEach(track => track.stop());

    status.textContent =
      "Video selesai! File berhasil diekspor.";

    recordBtn.disabled = false;
    generateBtn.disabled = false;

  };

  recorder.onerror = () => {
    status.textContent = "Terjadi kesalahan saat merekam.";
    recordBtn.disabled = false;
    generateBtn.disabled = false;
    stream.getTracks().forEach(track => track.stop());
  };

  recorder.start(250);

  let seconds = 0;

  const interval = setInterval(() => {

    seconds++;

    status.textContent =
      "Rendering video: " + seconds + " / 15 detik";

    if (seconds >= 15) {
      clearInterval(interval);

      if (recorder.state !== "inactive") {
        recorder.stop();
      }
    }

  }, 1000);

});
