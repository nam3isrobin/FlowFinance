export function initScene(canvasId) {
  if (!window.THREE) return;
  const canvas = document.getElementById(canvasId);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7)); 
  renderer.setSize(innerWidth, innerHeight); 
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  
  const scene = new THREE.Scene(); 
  scene.background = new THREE.Color(0x0d0405); 
  scene.fog = new THREE.FogExp2(0x0d0405, .055);
  
  const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, .1, 100); 
  camera.position.set(0, 0, 10);
  
  const geometry = new THREE.IcosahedronGeometry(2.25, 5); 
  const original = geometry.attributes.position.array.slice();
  const material = new THREE.MeshPhysicalMaterial({ 
    color: 0xff3b5c, roughness: .12, metalness: .05, transmission: .22, thickness: 1.8, 
    transparent: true, opacity: .55, clearcoat: 1, clearcoatRoughness: .1, 
    emissive: 0x22050b, emissiveIntensity: .7 
  });
  
  const blob = new THREE.Mesh(geometry, material); 
  blob.position.set(4.7, .2, -1.5); 
  scene.add(blob);
  
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(3.35, .025, 12, 160), 
    new THREE.MeshBasicMaterial({ color: 0xff3b5c, transparent: true, opacity: .2 })
  ); 
  ring.position.set(-4.6, -2.4, -3); 
  ring.rotation.set(1.1, .3, .2); 
  scene.add(ring);
  
  const particlesGeometry = new THREE.BufferGeometry(); 
  const positions = new Float32Array(180 * 3);
  for (let i = 0; i < positions.length; i += 3) { 
    positions[i] = (Math.random() - .5) * 22; 
    positions[i + 1] = (Math.random() - .5) * 14; 
    positions[i + 2] = -Math.random() * 9; 
  }
  particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(particlesGeometry, new THREE.PointsMaterial({ color: 0xfb7185, size: .025, transparent: true, opacity: .42 })); 
  scene.add(particles);
  
  scene.add(new THREE.HemisphereLight(0xffd5db, 0x0d0405, 2.4)); 
  const point = new THREE.PointLight(0xff7675, 35, 14); 
  point.position.set(-4, 3, 4); 
  scene.add(point);
  
  const paused = matchMedia('(prefers-reduced-motion: reduce)').matches; 
  let time = 0;
  
  function animate() {
    requestAnimationFrame(animate);
    if (!paused) time += .008;
    const pos = geometry.attributes.position.array;
    for (let i = 0; i < pos.length; i += 3) {
      const ox = original[i], oy = original[i + 1], oz = original[i + 2];
      const wave = 1 + .055 * Math.sin(oy * 2.1 + time * 2) + .035 * Math.sin(ox * 3.2 - time * 1.4);
      pos[i] = ox * wave; pos[i + 1] = oy * wave; pos[i + 2] = oz * wave;
    }
    geometry.attributes.position.needsUpdate = true; 
    geometry.computeVertexNormals();
    blob.rotation.y = time * .2; 
    blob.rotation.x = Math.sin(time * .3) * .15; 
    ring.rotation.z = time * .08; 
    particles.rotation.y = time * .015;
    renderer.render(scene, camera);
  }
  animate();
  
  addEventListener('resize', () => { 
    camera.aspect = innerWidth / innerHeight; 
    camera.updateProjectionMatrix(); 
    renderer.setSize(innerWidth, innerHeight); 
  });
}
