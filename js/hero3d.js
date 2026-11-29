// Interactive 3D Metallic Gold Sculpture for ZXH OFFICIAL
(function initHero3D() {
  const canvas = document.getElementById('hero3dCanvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const container = canvas.parentElement;
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    42,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );
  camera.position.set(0, 0, 5.2);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true
  });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  // Warm Luxury Studio Lighting (Metallic Gold Reflections)
  const ambientLight = new THREE.AmbientLight(0xfff4d6, 0.55);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xf3e5ab, 2.8);
  keyLight.position.set(4, 5, 5);
  scene.add(keyLight);

  const warmRimLight = new THREE.DirectionalLight(0xd4af37, 2.2);
  warmRimLight.position.set(-5, -3, 3);
  scene.add(warmRimLight);

  const topSpot = new THREE.PointLight(0xffe8a3, 1.8, 15);
  topSpot.position.set(0, 4, 2);
  scene.add(topSpot);

  // Materials
  const goldSolidMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    metalness: 0.92,
    roughness: 0.18
  });

  const goldWireMat = new THREE.MeshBasicMaterial({
    color: 0xf3e5ab,
    wireframe: true,
    transparent: true,
    opacity: 0.18
  });

  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x111217,
    metalness: 0.75,
    roughness: 0.25
  });

  const sculptureGroup = new THREE.Group();
  scene.add(sculptureGroup);

  let primaryMesh;
  let cageMesh;
  let ringMesh;

  function buildGeometry(type) {
    while (sculptureGroup.children.length > 0) {
      sculptureGroup.remove(sculptureGroup.children[0]);
    }

    if (type === 'crown') {
      primaryMesh = new THREE.Mesh(
        new THREE.TorusKnotGeometry(0.95, 0.28, 140, 20, 2, 3),
        goldSolidMat
      );
      cageMesh = new THREE.Mesh(
        new THREE.TorusKnotGeometry(1.12, 0.34, 72, 10, 2, 3),
        goldWireMat
      );
      sculptureGroup.add(primaryMesh, cageMesh);
    } else if (type === 'astrolabe') {
      primaryMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.92, 0), obsidianMat);
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.045, 16, 80), goldSolidMat);
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.035, 16, 80), goldSolidMat);
      r1.rotation.x = Math.PI / 3;
      r2.rotation.y = Math.PI / 2.5;
      ringMesh = new THREE.Group();
      ringMesh.add(r1, r2);
      sculptureGroup.add(primaryMesh, ringMesh);
    } else {
      // Default: Faceted Gold Monolith
      primaryMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.18, 0), goldSolidMat);
      cageMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.42, 1), goldWireMat);
      ringMesh = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.025, 16, 90), goldSolidMat);
      ringMesh.rotation.x = Math.PI / 2.4;
      sculptureGroup.add(primaryMesh, cageMesh, ringMesh);
    }
  }

  buildGeometry('monolith');

  // Switcher Buttons
  document.querySelectorAll('.shape-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.shape-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      buildGeometry(btn.dataset.geometry);
    });
  });

  // Pointer & Touch Orbit Interaction
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;
  let targetRotX = 0.25;
  let targetRotY = 0.5;

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    targetRotY += (e.clientX - prevX) * 0.008;
    targetRotX += (e.clientY - prevY) * 0.008;
    prevX = e.clientX;
    prevY = e.clientY;
  });

  window.addEventListener('pointerup', () => {
    isDragging = false;
  });

  window.addEventListener('resize', () => {
    if (!container.clientWidth || !container.clientHeight) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    if (!isDragging) {
      targetRotY += 0.005;
    }

    sculptureGroup.rotation.y += (targetRotY - sculptureGroup.rotation.y) * 0.08;
    sculptureGroup.rotation.x += (targetRotX - sculptureGroup.rotation.x) * 0.08;
    sculptureGroup.position.y = Math.sin(elapsed * 1.6) * 0.07;

    if (ringMesh) {
      ringMesh.rotation.z = elapsed * 0.35;
    }

    renderer.render(scene, camera);
  }

  animate();
})();
