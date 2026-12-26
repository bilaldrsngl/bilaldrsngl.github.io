/* SNAKEE in the browser. The scene and the movement come from the Unity project
   (Assets/Scenes/SNAKE.unity and SnakeControllerr.cs in bilaldrsngl/snakee). */
import * as THREE from './vendor/three.js';

const MOVE_SPEED = 3, STEER_SPEED = 180, GAP = 40; // same values as in the Unity inspector
const STEP = 1 / 60;
const START = { x: 2.49649, z: 2.34126 };
const HEAD_Y = 2, FOOD_Y = 1.49;
const REACH = 0.75; // head radius plus food radius
const FOOD = [[0.15, 9.61625], [6, 3], [7, 9.61625], [4, 3], [8, 9.61625], [0.15, 4], [12, 9.61625], [1, 5], [2, 6], [13, 9.61625], [14, 2]];
const EDGE = { min: -14, max: 15 }; // the floor is 30 x 30, centred on 0.5

// Unity's z axis points the other way, so z is negated wherever a position is set.
const place = (object, x, y, z) => object.position.set(x, y, -z);

export function createSnakee(canvas, { onScore, onWin }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#8fc6ea');
  const camera = new THREE.PerspectiveCamera(50, 4 / 3, 0.3, 1000);
  // The Unity camera stands still far away. Here it follows the snake, to stay readable on a phone.
  const follow = { x: 0, z: 0 };
  function aim(ease) {
    follow.x += (x + 1.3 - follow.x) * ease;
    follow.z += (z + 1.2 - follow.z) * ease;
    place(camera, follow.x, 11, follow.z - 10.5);
    camera.lookAt(follow.x, 0.85, -follow.z);
  }

  const sun = new THREE.DirectionalLight('#ffffff', 5);
  const direction = new THREE.Vector3(0, 0, -1).applyQuaternion(new THREE.Quaternion(-0.40821788, 0.23456968, 0.10938163, 0.8754261));
  sun.position.copy(direction).multiplyScalar(-40);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 });
  sun.shadow.normalBias = 0.03;
  scene.add(sun, new THREE.HemisphereLight('#c3d6e4', '#6b6a62', 1.6));

  const material = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.5 });
  const colors = { snake: material('#4d9ed6'), eye: material('#23272e'), food: material('#ff0000'), floor: material('#4b7d4f') };
  const sphere = new THREE.SphereGeometry(0.5, 32, 24);
  const ball = (kind, size) => {
    const mesh = new THREE.Mesh(sphere, colors[kind]);
    mesh.scale.setScalar(size);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  };

  const floor = new THREE.Mesh(new THREE.BoxGeometry(30, 1, 30), colors.floor);
  place(floor, 0.5, 0.35, 0.5);
  floor.receiveShadow = true;
  scene.add(floor);

  const head = new THREE.Group();
  const eyes = [ball('eye', 0.1), ball('eye', 0.1)];
  place(eyes[0], 0.14941502, 0.2401979, 0.39182234);
  place(eyes[1], -0.111, 0.208, 0.442);
  head.add(ball('snake', 1), ...eyes);
  scene.add(head);

  let x, z, angle, steer, history, parts = [], food = [], score, won;
  const keys = { left: false, right: false };

  function reset() {
    scene.remove(...parts, ...food);
    ({ x, z } = START);
    angle = steer = score = 0;
    won = false;
    history = [];
    parts = [];
    place(head, x, HEAD_Y, z);
    head.rotation.y = 0;
    aim(1);
    food = FOOD.map(([fx, fz]) => {
      const mesh = ball('food', 0.5);
      place(mesh, fx, FOOD_Y, fz);
      scene.add(mesh);
      return mesh;
    });
    onScore(0, FOOD.length);
  }

  function grow() {
    const part = ball('snake', 1);
    part.position.copy(parts.length ? parts[parts.length - 1].position : head.position);
    parts.push(part);
    scene.add(part);
  }

  function update() {
    // Input.GetAxis eases towards the pressed direction instead of jumping to it.
    const wanted = keys.right - keys.left;
    if (steer * wanted < 0) steer = 0;
    steer += Math.max(-3 * STEP, Math.min(3 * STEP, wanted - steer));

    x = Math.max(EDGE.min, Math.min(EDGE.max, x + Math.sin(angle) * MOVE_SPEED * STEP));
    z = Math.max(EDGE.min, Math.min(EDGE.max, z + Math.cos(angle) * MOVE_SPEED * STEP));
    angle += steer * STEER_SPEED * Math.PI / 180 * STEP;
    place(head, x, HEAD_Y, z);
    head.rotation.y = -angle;
    aim(0.05);

    history.unshift(head.position.clone());
    history.length = Math.min(history.length, (parts.length + 1) * GAP + 1);
    parts.forEach((part, i) => {
      const point = history[Math.min(i * GAP, history.length - 1)];
      part.position.lerp(point, MOVE_SPEED * STEP);
    });

    const eaten = food.find((mesh) => mesh.position.distanceTo(head.position) < REACH);
    if (!eaten) return;
    scene.remove(eaten);
    food.splice(food.indexOf(eaten), 1);
    grow();
    score++;
    onScore(score, FOOD.length);
    if (!food.length) { won = true; onWin(); }
  }

  function draw() {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, 2);
    if (canvas.width !== Math.floor(width * ratio) || canvas.height !== Math.floor(height * ratio)) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    renderer.render(scene, camera);
  }

  // Fixed 60 steps a second, because the gap between body parts is counted in steps.
  let frame = 0, last = 0, rest = 0;
  function loop(now) {
    rest = Math.min(rest + Math.max(0, now - last) / 1000, 0.1);
    last = now;
    while (rest >= STEP) { if (!won) update(); rest -= STEP; }
    draw();
    frame = won ? 0 : requestAnimationFrame(loop);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    keys.left = keys.right = false;
  }
  function resume() {
    if (frame || won) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  }

  return { keys, stop, resume, start() { stop(); reset(); resume(); } };
}
