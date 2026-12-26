/**
 * view-cube.ts: the orientation cube of a 3D editor, in its own tiny Three.js scene, framework-free.
 * Ported from the Card Studio 3D view, so a plain DOM app can use it without React.
 *
 * A bevelled cube mirrors the main camera's rotation. It has 26 hit zones (6 faces, 12 edges,
 * 8 corners): hover highlights a zone, a click reports its direction so the app can snap the camera.
 * The axis arrows (X red, Y green, Z blue) end in cones, so they read as directions.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const VIEW_CUBE_SIZE = 120;
/** Thickness of an edge or corner zone, as a fraction of the cube edge. */
const ZONE = 0.3;
/** The camera sees about +-1.06 units, so a cube under 1 leaves room for the arrows. */
const CUBE_EDGE = 0.66;
const ARROW_TIP = 0.98;
const HEAD_LENGTH = 0.22;
const HEAD_RADIUS = 0.075;

/** Face texts in BoxGeometry material order: +x, -x, +y, -y, +z, -z. */
export type ViewCubeLabels = [
  right: string,
  left: string,
  top: string,
  bottom: string,
  front: string,
  back: string,
];

export interface ViewCubeOptions {
  labels: ViewCubeLabels;
  /** Gets the unit direction of the clicked zone. */
  onSnap: (direction: THREE.Vector3) => void;
}

/** The 26 zone directions: every combination of -1, 0, 1 except the centre. */
export function zoneDirections(): [number, number, number][] {
  const out: [number, number, number][] = [];
  for (let x = -1; x <= 1; x++)
    for (let y = -1; y <= 1; y++)
      for (let z = -1; z <= 1; z++) if (x || y || z) out.push([x, y, z]);
  return out;
}

/** The face picture: a light tile with the view name. The cube is a physical object in every theme. */
function labelTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d');
  if (context) {
    const gradient = context.createLinearGradient(0, 0, 0, 128);
    gradient.addColorStop(0, 'rgb(244 246 249)');
    gradient.addColorStop(1, 'rgb(213 218 226)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
    context.fillStyle = 'rgb(43 50 60)';
    context.font = '700 27px system-ui, Segoe UI, Arial, sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(text, 64, 66);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function createViewCube({ labels, onSnap }: ViewCubeOptions) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.setSize(VIEW_CUBE_SIZE, VIEW_CUBE_SIZE);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const canvas = renderer.domElement;
  canvas.style.cursor = 'pointer';
  canvas.style.touchAction = 'none';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 20);
  camera.position.set(0, 0, 3.7);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9aa3b2, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(-2, 3, 4);
  scene.add(sun);

  // Cube and zones are built at edge 1 and scaled together, so the zone maths stays in unit space.
  const group = new THREE.Group();
  group.scale.setScalar(CUBE_EDGE);
  scene.add(group);
  group.add(
    new THREE.Mesh(
      new RoundedBoxGeometry(1, 1, 1, 4, 0.09),
      labels.map(
        (label) => new THREE.MeshStandardMaterial({ map: labelTexture(label), roughness: 0.75 }),
      ),
    ),
  );

  const up = new THREE.Vector3(0, 1, 0);
  const shaftStart = CUBE_EDGE / 2;
  const shaftEnd = ARROW_TIP - HEAD_LENGTH;
  const axes: [THREE.Vector3, number][] = [
    [new THREE.Vector3(1, 0, 0), 0xef4444],
    [new THREE.Vector3(0, 1, 0), 0x22c55e],
    [new THREE.Vector3(0, 0, 1), 0x3b82f6],
  ];
  for (const [direction, color] of axes) {
    const material = new THREE.MeshBasicMaterial({ color });
    // Cylinders and cones are built along +Y.
    const turn = new THREE.Quaternion().setFromUnitVectors(up, direction);
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, shaftEnd - shaftStart, 8),
      material,
    );
    shaft.position.copy(direction).multiplyScalar((shaftStart + shaftEnd) / 2);
    shaft.quaternion.copy(turn);
    const head = new THREE.Mesh(new THREE.ConeGeometry(HEAD_RADIUS, HEAD_LENGTH, 20), material);
    head.position.copy(direction).multiplyScalar(ARROW_TIP - HEAD_LENGTH / 2);
    head.quaternion.copy(turn);
    scene.add(shaft, head);
  }

  // Per axis a zone spans the face-centre band (0) or a cap ZONE thick (-1 or 1).
  const zones = zoneDirections().map((direction) => {
    const [width, height, depth] = direction.map((v) => (v === 0 ? 1 - 2 * ZONE : ZONE));
    const zone = new THREE.Mesh(
      new THREE.BoxGeometry((width ?? 0) * 1.02, (height ?? 0) * 1.02, (depth ?? 0) * 1.02),
      new THREE.MeshBasicMaterial({
        color: 0x2f81f7,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
    zone.position.fromArray(direction.map((v) => v * (0.5 - ZONE / 2))).multiplyScalar(1.01);
    zone.userData.dir = new THREE.Vector3(...direction).normalize();
    group.add(zone);
    return zone;
  });

  const ray = new THREE.Raycaster();
  let hovered: (typeof zones)[number] | null = null;
  const draw = () => renderer.render(scene, camera);
  const pick = (event: MouseEvent) => {
    const box = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new THREE.Vector2(
        ((event.clientX - box.left) / box.width) * 2 - 1,
        -((event.clientY - box.top) / box.height) * 2 + 1,
      ),
      camera,
    );
    const hit = ray.intersectObjects(zones, false)[0]?.object;
    return zones.find((zone) => zone === hit) ?? null;
  };
  const hover = (zone: (typeof zones)[number] | null) => {
    if (zone === hovered) return;
    if (hovered) hovered.material.opacity = 0;
    hovered = zone;
    if (zone) zone.material.opacity = 0.55;
    draw();
  };
  canvas.onpointermove = (event) => hover(pick(event));
  canvas.onpointerleave = () => hover(null);
  canvas.onclick = (event) => {
    event.stopPropagation();
    const zone = pick(event);
    if (zone) onSnap((zone.userData.dir as THREE.Vector3).clone());
  };

  return {
    canvas,
    /** Mirrors the main camera's rotation. */
    update(quaternion: THREE.Quaternion): void {
      camera.quaternion.copy(quaternion);
      camera.position.set(0, 0, 3.7).applyQuaternion(quaternion);
      draw();
    },
    dispose(): void {
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        for (const material of [object.material].flat()) {
          (material as THREE.MeshStandardMaterial).map?.dispose();
          material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
