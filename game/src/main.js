import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

// Scene Setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 5, 15);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0xffffff, 0.5));

const dirLight = new THREE.DirectionalLight(0xffffff, 1);
dirLight.position.set(10, 20, 10);
scene.add(dirLight);

// Ground
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(300, 300),
  new THREE.MeshStandardMaterial({ color: "#88cc88" })
);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

// Road
const road = new THREE.Mesh(
  new THREE.PlaneGeometry(60, 200),
  new THREE.MeshStandardMaterial({ color: "#333" })
);
road.rotation.x = -Math.PI / 2;
road.position.y = 0.01;
scene.add(road);

// Car Setup
let car, wheelFL, wheelFR, wheelRL, wheelRR;
const loader = new GLTFLoader();
loader.load("./car.glb", (gltf) => {
  car = gltf.scene;
  car.name = "bmw_car";
  car.position.set(0, 0.5, 0);
  scene.add(car);

  // Get wheels by name
  wheelFL = car.getObjectByName("wheel_fl");
  wheelFR = car.getObjectByName("wheel_fr");
  wheelRL = car.getObjectByName("wheel_rl");
  wheelRR = car.getObjectByName("wheel_rr");
});

// Controls
const keys = {};
window.addEventListener("keydown", (e) => (keys[e.key.toLowerCase()] = true));
window.addEventListener("keyup", (e) => (keys[e.key.toLowerCase()] = false));

// Car Physics Variables
let speed = 0;
const maxForwardSpeed = 8;
const maxReverseSpeed = -4;
const acceleration = 0.12;
const brakeDeceleration = 0.15;
const friction = 0.96;

let steering = 0;
const maxSteerAngle = Math.PI / 6; // 30 degrees
const steerSpeed = 0.04;
const steerReturnSpeed = 0.03;

const forwardVector = new THREE.Vector3();

// Main Loop
function animate() {
  requestAnimationFrame(animate);
  if (car) {
    updateCarPhysics();
    updateCameraFollow();
  }
  renderer.render(scene, camera);
}
animate();

// Update Car Physics
function updateCarPhysics() {
  // Handle acceleration & braking
  if (keys["w"] || keys["arrowup"]) {
    speed += acceleration;
  } else if (keys["s"] || keys["arrowdown"]) {
    speed -= brakeDeceleration;
  } else {
    speed *= friction; // Natural friction
  }

  // Clamp speed
  speed = Math.max(maxReverseSpeed, Math.min(maxForwardSpeed, speed));

  // Handle steering
  if (keys["a"] || keys["arrowleft"]) {
    steering += steerSpeed;
  } else if (keys["d"] || keys["arrowright"]) {
    steering -= steerSpeed;
  } else {
    // Auto-center steering
    if (steering > 0) steering -= steerReturnSpeed;
    if (steering < 0) steering += steerReturnSpeed;
    if (Math.abs(steering) < 0.01) steering = 0; // Deadzone
  }

  // Clamp steering
  steering = Math.max(-maxSteerAngle, Math.min(maxSteerAngle, steering));

  // Apply steering effect (reverse steering works properly)
  let steerEffect = (speed / maxForwardSpeed) * steering;
  if (speed < 0) steerEffect *= -1;

  car.rotation.y += steerEffect;

  // Move car forward in local direction
  forwardVector.set(0, 0, -1).applyEuler(car.rotation);
  car.position.addScaledVector(forwardVector, speed * 0.1);

  // Wheels animation
  if (wheelFL && wheelFR && wheelRL && wheelRR) {
    const wheelSpin = speed * 0.15;
    wheelFL.rotation.x -= wheelSpin;
    wheelFR.rotation.x -= wheelSpin;
    wheelRL.rotation.x -= wheelSpin;
    wheelRR.rotation.x -= wheelSpin;

    // Front wheels turn when steering
    wheelFL.rotation.y = steering;
    wheelFR.rotation.y = steering;
  }
}

// Camera follow car smoothly
const targetCamPos = new THREE.Vector3();
const targetLookAt = new THREE.Vector3();

function updateCameraFollow() {
  targetCamPos.copy(car.position).add(new THREE.Vector3(0, 5, 12).applyQuaternion(car.quaternion));
  targetLookAt.copy(car.position).add(new THREE.Vector3(0, 2, 0));

  camera.position.lerp(targetCamPos, 0.08);
  camera.lookAt(targetLookAt);
}
