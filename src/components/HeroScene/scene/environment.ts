// Procedural photo-studio environment. Both models are PBR metal, and metal is
// only ever as good as what it reflects: without an environment map it renders
// black except for hard specular dots. This builds a small dark room with a few
// softboxes, pre-filters it once at startup (no HDR download), and hands back a
// texture for scene.environment.

import * as THREE from 'three';

interface Softbox {
  size: [number, number];
  pos: [number, number, number];
  color: THREE.ColorRepresentation;
  power: number;
}

export function createStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  accent: THREE.Color,
): { texture: THREE.Texture; dispose: () => void } {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0x060505);

  const boxes: Softbox[] = [
    // Big overhead: shapes the brow, nose bridge and crown.
    { size: [7, 3], pos: [0, 7, 2], color: 0xfff1e2, power: 5 },
    // Tall strips left and right: the long clean highlights that run down a
    // cheek or a blade.
    { size: [2.4, 9], pos: [-7, 1, 2.5], color: accent, power: 5.5 },
    { size: [1.4, 9], pos: [7, 1.5, 1], color: 0x4fc8ff, power: 3.5 },
    // Behind the subject: picked up at grazing angles, draws the silhouette.
    { size: [9, 0.8], pos: [0, 3, -8], color: accent, power: 7 },
    // Wide, dim overhead-front scrim: gives flat steel a soft gradient to hold
    // from any angle instead of dropping to black between the strips.
    { size: [12, 6], pos: [1, 5, 8], color: 0xd9d4de, power: 0.9 },
    // Low front fill, barely there: stops the shadow side going dead.
    { size: [5, 1.5], pos: [1.5, -5, 6], color: 0x5a4a44, power: 2.5 },
  ];
  const geo = new THREE.PlaneGeometry(1, 1);
  const mats: THREE.Material[] = [];
  for (const b of boxes) {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(b.color).multiplyScalar(b.power),
      side: THREE.DoubleSide,
    });
    mats.push(mat);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.scale.set(b.size[0], b.size[1], 1);
    mesh.position.set(...b.pos);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  }

  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(room, 0.039, 0.1, 50);
  pmrem.dispose();
  geo.dispose();
  mats.forEach((m) => m.dispose());

  return { texture: target.texture, dispose: () => target.dispose() };
}
