import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

export interface LightingRigHandles {
  group: THREE.Group;
  corePointLight: THREE.PointLight;
  rimLight: THREE.DirectionalLight;
  keyLight: THREE.DirectionalLight;
  setQuality: (isMobile: boolean) => void;
  update: (timeSec: number, actIndex: number) => void;
  dispose: () => void;
}

export function buildLightingRig(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean,
): LightingRigHandles {
  const group = new THREE.Group();
  group.name = 'LIGHTING';

  // Mandatory zero-dependency studio environment reflections on every device
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.045).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.72;
  pmremGenerator.dispose();

  // Deep obsidian horizon-matched exponential fog for atmospheric depth
  scene.background = new THREE.Color(0x07070c);
  scene.fog = new THREE.FogExp2(0x07070c, 0.0115);

  // 1. Cool sky / dark ground hemisphere fill (never flat white ambient alone)
  const hemi = new THREE.HemisphereLight(0x6e6a9c, 0x16111c, 0.72);
  hemi.name = 'LIGHT_HEMISPHERE_COOL';
  hemi.position.set(0, 42, 0);
  group.add(hemi);

  // 2. Warm architectural key light (single primary shadow caster for efficiency)
  const keyLight = new THREE.DirectionalLight(0xffe1b5, 2.35);
  keyLight.name = 'LIGHT_KEY_WARM_GOLD';
  keyLight.position.set(22, 34, 24);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 4;
  keyLight.shadow.camera.far = 92;
  const d = 28;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  keyLight.shadow.radius = 3;
  group.add(keyLight);

  // 3. Deep violet rim light carving obsidian silhouettes
  const rimLight = new THREE.DirectionalLight(0x8b5cf6, 1.35);
  rimLight.name = 'LIGHT_RIM_DEEP_PURPLE';
  rimLight.position.set(-28, 18, -26);
  group.add(rimLight);

  // 4. Subtle cool cyan side counter-fill toward the network gallery
  const cyanFill = new THREE.DirectionalLight(0x37c8e0, 0.65);
  cyanFill.name = 'LIGHT_FILL_FAINT_CYAN';
  cyanFill.position.set(30, 9, -12);
  group.add(cyanFill);

  // 5. Internal luminous orange/gold core point light
  const corePointLight = new THREE.PointLight(0xff8a2b, 58, 36, 2);
  corePointLight.name = 'LIGHT_CORE_INTERNAL';
  corePointLight.position.set(0, 6.4, 0);
  group.add(corePointLight);

  // 6. Soft area studio light strips for beveled metallic glints (skip on software WebGL)
  if (!isSoftwareGl) {
    RectAreaLightUniformsLib.init();
    const overheadSoftbox = new THREE.RectAreaLight(0xf6d58c, 3.2, 18, 6);
    overheadSoftbox.name = 'LIGHT_SOFTBOX_OCULUS';
    overheadSoftbox.position.set(0, 26, 0);
    overheadSoftbox.lookAt(0, 6.4, 0);
    group.add(overheadSoftbox);

    const northSoftbox = new THREE.RectAreaLight(0x8b5cf6, 2.2, 14, 4);
    northSoftbox.name = 'LIGHT_SOFTBOX_NORTH_CHAMBER';
    northSoftbox.position.set(-12, 11, -12);
    northSoftbox.lookAt(-12, 2.2, -12);
    group.add(northSoftbox);
  }

  scene.add(group);

  const setQuality = (isMobile: boolean) => {
    if (!isSoftwareGl && keyLight.shadow.mapSize.width !== (isMobile ? 1024 : 2048)) {
      keyLight.shadow.mapSize.width = isMobile ? 1024 : 2048;
      keyLight.shadow.mapSize.height = isMobile ? 1024 : 2048;
      keyLight.shadow.map?.dispose();
      keyLight.shadow.map = null;
    }
  };

  const update = (timeSec: number, actIndex: number) => {
    const breath = Math.sin(timeSec * 1.15) * 6.5;
    const actBoost = actIndex === 1 ? 26 : actIndex === 4 ? 32 : actIndex === 5 ? 16 : 0;
    corePointLight.intensity = 58 + breath + actBoost;
    rimLight.intensity = actIndex === 3 ? 1.75 : 1.35;
  };

  const dispose = () => {
    envTex.dispose();
    scene.environment = null;
  };

  return { group, corePointLight, rimLight, keyLight, setQuality, update, dispose };
}
