import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  createFloorTexture,
  createWallTexture,
  createSkylineTexture,
  createScreenCanvas,
  createEqualizerCanvas,
  createHologramAvatarTexture,
} from './proceduralTextures';
import {
  RoomCustomizationConfig,
  LIGHTING_THEMES,
  CameraPresetId,
} from '../../services/virtualRoomSettingsService';
import { proceduralAudioService } from '../../services/proceduralAudioService';

export interface InteractiveObjectInfo {
  id: string;
  name: string;
  category: string;
  status: string;
  description: string;
  actions: { label: string; actionId: string; primary?: boolean }[];
}

interface ThreeRoomSceneProps {
  config: RoomCustomizationConfig;
  onSelectObject: (info: InteractiveObjectInfo | null) => void;
  onVyshuChatTrigger: () => void;
  isAmbientPlaying: boolean;
  onToggleAmbient: () => void;
}

export const ThreeRoomScene: React.FC<ThreeRoomSceneProps> = ({
  config,
  onSelectObject,
  onVyshuChatTrigger,
  isAmbientPlaying,
  onToggleAmbient,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  // Dynamic elements refs
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);
  const accentLightRef = useRef<THREE.PointLight | null>(null);
  const deskLampLightRef = useRef<THREE.PointLight | null>(null);
  const floorMeshRef = useRef<THREE.Mesh | null>(null);
  const windowMeshRef = useRef<THREE.Mesh | null>(null);
  const holoGlobeRef = useRef<THREE.Group | null>(null);
  const holoRingsRef = useRef<THREE.Group | null>(null);
  const vyshuPodiumRingRef = useRef<THREE.Mesh | null>(null);
  const vyshuMeshRef = useRef<THREE.Mesh | null>(null);
  const serverRackGroupRef = useRef<THREE.Group | null>(null);
  const holoProjectorGroupRef = useRef<THREE.Group | null>(null);
  const deskLampGroupRef = useRef<THREE.Group | null>(null);
  const terrariumGroupRef = useRef<THREE.Group | null>(null);
  const musicTerminalGroupRef = useRef<THREE.Group | null>(null);

  // Texture updates
  const screenUpdaterRef = useRef<(() => void) | null>(null);
  const equalizerUpdaterRef = useRef<((playing: boolean) => void) | null>(null);

  // Camera transition targets
  const targetCamPos = useRef(new THREE.Vector3(0, 3.2, 7.5));
  const targetCamLook = useRef(new THREE.Vector3(0, 1.4, 0));
  const isTransitioningCam = useRef(false);

  // Interactive meshes registry
  const interactiveObjectsMap = useRef<Map<THREE.Object3D, InteractiveObjectInfo>>(new Map());

  // Handle camera preset changes
  useEffect(() => {
    setCameraPreset(config.cameraPreset);
  }, [config.cameraPreset]);

  // Handle lighting & accent color updates
  useEffect(() => {
    updateLightingAndColors();
  }, [config.lightingTheme, config.accentColor, config.skylineTheme, config.deskLampOn]);

  // Handle visible objects toggling
  useEffect(() => {
    if (serverRackGroupRef.current) {
      serverRackGroupRef.current.visible = config.visibleObjects.serverRack;
    }
    if (holoProjectorGroupRef.current) {
      holoProjectorGroupRef.current.visible = config.visibleObjects.holoProjector;
    }
    if (deskLampGroupRef.current) {
      deskLampGroupRef.current.visible = config.visibleObjects.deskLamp;
    }
    if (terrariumGroupRef.current) {
      terrariumGroupRef.current.visible = config.visibleObjects.bioTerrarium;
    }
    if (musicTerminalGroupRef.current) {
      musicTerminalGroupRef.current.visible = config.visibleObjects.musicTerminal;
    }
  }, [config.visibleObjects]);

  // Set camera target positions based on preset
  const setCameraPreset = (preset: CameraPresetId) => {
    isTransitioningCam.current = true;
    switch (preset) {
      case 'vyshu':
        targetCamPos.current.set(1.5, 1.7, 4.4);
        targetCamLook.current.set(2.2, 1.45, 0.4);
        break;
      case 'workstation':
        targetCamPos.current.set(-2.5, 2.1, 2.5);
        targetCamLook.current.set(-2.5, 1.3, -0.6);
        break;
      case 'servers':
        targetCamPos.current.set(3.4, 2.3, -1.0);
        targetCamLook.current.set(3.4, 1.5, -3.2);
        break;
      case 'top':
        targetCamPos.current.set(0, 9.0, 0.2);
        targetCamLook.current.set(0, 0, 0);
        break;
      case 'overview':
      default:
        targetCamPos.current.set(0, 3.2, 7.5);
        targetCamLook.current.set(0, 1.4, 0);
        break;
    }
  };

  const updateLightingAndColors = () => {
    const theme = LIGHTING_THEMES[config.lightingTheme] || LIGHTING_THEMES['cyber-cyan'];
    const accent = config.accentColor;

    if (keyLightRef.current) {
      keyLightRef.current.color.set(theme.keyLightColor);
      keyLightRef.current.intensity = theme.intensity * 2.2;
    }
    if (hemiLightRef.current) {
      hemiLightRef.current.color.set(theme.keyLightColor);
      hemiLightRef.current.groundColor.set(theme.ambientColor);
      hemiLightRef.current.intensity = theme.intensity * 1.1;
    }
    if (accentLightRef.current) {
      accentLightRef.current.color.set(accent);
      accentLightRef.current.intensity = 2.5;
    }
    if (deskLampLightRef.current) {
      deskLampLightRef.current.intensity = config.deskLampOn ? 2.8 : 0;
    }
    if (sceneRef.current) {
      sceneRef.current.fog = new THREE.FogExp2(theme.fogColor, 0.045);
      sceneRef.current.background = new THREE.Color(theme.fogColor);
    }
    if (floorMeshRef.current) {
      const mat = floorMeshRef.current.material as THREE.MeshStandardMaterial;
      if (mat.map) mat.map.dispose();
      mat.map = createFloorTexture(accent);
      mat.needsUpdate = true;
    }
    if (windowMeshRef.current) {
      const mat = windowMeshRef.current.material as THREE.MeshBasicMaterial;
      if (mat.map) mat.map.dispose();
      mat.map = createSkylineTexture(config.skylineTheme, accent);
      mat.needsUpdate = true;
    }
  };

  // Main Scene Setup
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL
    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    // Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const initialTheme = LIGHTING_THEMES[config.lightingTheme];
    scene.background = new THREE.Color(initialTheme.fogColor);
    scene.fog = new THREE.FogExp2(initialTheme.fogColor, 0.045);

    // Camera setup (Optimized for both mobile portrait and desktop widescreen)
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isPortrait = width < height;
    const camera = new THREE.PerspectiveCamera(isPortrait ? 56 : 46, width / height, 0.1, 80);

    if (isPortrait) {
      targetCamPos.current.set(0, 2.3, 7.8);
      targetCamLook.current.set(0, 1.3, 0);
    }
    camera.position.copy(targetCamPos.current);
    cameraRef.current = camera;

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    container.appendChild(renderer.domElement);

    // Studio Environment Reflections
    try {
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      pmremGenerator.dispose();
    } catch {}

    // Orbit Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.2;
    controls.maxDistance = 14;
    controls.maxPolarAngle = Math.PI / 2 - 0.05; // Keep above floor
    controls.target.copy(targetCamLook.current);
    controlsRef.current = controls;

    // Cancels scripted transitions if user starts manual orbit
    controls.addEventListener('start', () => {
      isTransitioningCam.current = false;
    });

    // -------------------------------------------------------------
    // LIGHTING RIG (Balanced 3-point Studio Rig)
    // -------------------------------------------------------------
    const hemiLight = new THREE.HemisphereLight(
      initialTheme.keyLightColor,
      initialTheme.ambientColor,
      initialTheme.intensity * 1.1
    );
    scene.add(hemiLight);
    hemiLightRef.current = hemiLight;

    const keyLight = new THREE.DirectionalLight(initialTheme.keyLightColor, initialTheme.intensity * 2.2);
    keyLight.position.set(4, 6, 4);
    keyLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
      const d = 6;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
    }
    scene.add(keyLight);
    keyLightRef.current = keyLight;

    // Accent PointLight for room center glow
    const accentLight = new THREE.PointLight(config.accentColor, 2.5, 12, 1.2);
    accentLight.position.set(2.2, 2.5, 0.4);
    scene.add(accentLight);
    accentLightRef.current = accentLight;

    // Desk Lamp PointLight
    const deskLampLight = new THREE.PointLight('#ffddaa', config.deskLampOn ? 2.8 : 0, 5, 1.8);
    deskLampLight.position.set(-2.0, 1.6, -0.6);
    scene.add(deskLampLight);
    deskLampLightRef.current = deskLampLight;

    // -------------------------------------------------------------
    // 1. ROOM SHELL & ARCHITECTURE
    // -------------------------------------------------------------
    // Floor (Extended seamless cyber floor spanning past camera horizon)
    const floorGeo = new THREE.PlaneGeometry(64, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      roughness: 0.25,
      metalness: 0.85,
      map: createFloorTexture(config.accentColor),
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(0, 0, 10);
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);
    floorMeshRef.current = floorMesh;

    // Walls
    const wallMat = new THREE.MeshStandardMaterial({
      roughness: 0.65,
      metalness: 0.3,
      map: createWallTexture(),
    });

    // Back wall
    const backWallGeo = new THREE.PlaneGeometry(16, 6);
    const backWall = new THREE.Mesh(backWallGeo, wallMat);
    backWall.position.set(0, 3, -8);
    backWall.receiveShadow = !isSoftwareGl;
    scene.add(backWall);

    // Left wall with window opening
    const leftWallGeo = new THREE.PlaneGeometry(16, 6);
    const leftWall = new THREE.Mesh(leftWallGeo, wallMat);
    leftWall.position.set(-8, 3, 0);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.receiveShadow = !isSoftwareGl;
    scene.add(leftWall);

    // Right wall
    const rightWallGeo = new THREE.PlaneGeometry(16, 6);
    const rightWall = new THREE.Mesh(rightWallGeo, wallMat);
    rightWall.position.set(8, 3, 0);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.receiveShadow = !isSoftwareGl;
    scene.add(rightWall);

    // Panoramic Skyline Window
    const windowFrameGeo = new THREE.BoxGeometry(8.2, 4.2, 0.2);
    const windowFrameMat = new THREE.MeshStandardMaterial({
      color: 0x141a29,
      roughness: 0.3,
      metalness: 0.9,
    });
    const windowFrame = new THREE.Mesh(windowFrameGeo, windowFrameMat);
    windowFrame.position.set(-1.0, 3.2, -7.9);
    scene.add(windowFrame);

    const windowGlassGeo = new THREE.PlaneGeometry(8.0, 4.0);
    const windowGlassMat = new THREE.MeshBasicMaterial({
      map: createSkylineTexture(config.skylineTheme, config.accentColor),
    });
    const windowMesh = new THREE.Mesh(windowGlassGeo, windowGlassMat);
    windowMesh.position.set(-1.0, 3.2, -7.8);
    scene.add(windowMesh);
    windowMeshRef.current = windowMesh;

    // Window vertical mullions
    for (let mx = -3.0; mx <= 3.0; mx += 2.0) {
      const mullionGeo = new THREE.BoxGeometry(0.08, 4.0, 0.1);
      const mullion = new THREE.Mesh(mullionGeo, windowFrameMat);
      mullion.position.set(-1.0 + mx, 3.2, -7.75);
      scene.add(mullion);
    }

    // Recessed Ceiling with LED light strips
    const ceilingGeo = new THREE.PlaneGeometry(16, 16);
    const ceilingMat = new THREE.MeshStandardMaterial({
      color: 0x090d18,
      roughness: 0.8,
      metalness: 0.2,
    });
    const ceiling = new THREE.Mesh(ceilingGeo, ceilingMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = 6;
    scene.add(ceiling);

    // -------------------------------------------------------------
    // 2. VYSHU'S DEDICATED DIGITAL PRESENCE & AVATAR PODIUM
    // -------------------------------------------------------------
    const vyshuGroup = new THREE.Group();
    vyshuGroup.position.set(2.2, 0, 0.4);
    scene.add(vyshuGroup);

    // Contact shadow beneath podium
    const shadowGeo = new THREE.CircleGeometry(1.6, 32);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    });
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.01;
    vyshuGroup.add(contactShadow);

    // Multi-tier metallic holographic pedestal
    const tier1Geo = new THREE.CylinderGeometry(1.4, 1.5, 0.12, 36);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x182238,
      roughness: 0.2,
      metalness: 0.85,
    });
    const tier1 = new THREE.Mesh(tier1Geo, pedestalMat);
    tier1.position.y = 0.06;
    tier1.receiveShadow = !isSoftwareGl;
    vyshuGroup.add(tier1);

    const tier2Geo = new THREE.CylinderGeometry(1.15, 1.25, 0.1, 36);
    const tier2 = new THREE.Mesh(tier2Geo, pedestalMat);
    tier2.position.y = 0.16;
    vyshuGroup.add(tier2);

    // Concentric glowing techno ring on top of podium
    const ringGeo = new THREE.RingGeometry(0.7, 0.95, 36);
    const ringMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(config.accentColor),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
    });
    const podiumGlowRing = new THREE.Mesh(ringGeo, ringMat);
    podiumGlowRing.rotation.x = -Math.PI / 2;
    podiumGlowRing.position.y = 0.215;
    vyshuGroup.add(podiumGlowRing);
    vyshuPodiumRingRef.current = podiumGlowRing;

    // Outer rotating holographic gyro rings
    const gyroGroup = new THREE.Group();
    gyroGroup.position.y = 1.4;
    vyshuGroup.add(gyroGroup);
    holoRingsRef.current = gyroGroup;

    const torusMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(config.accentColor),
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const gyroRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.012, 8, 36), torusMat);
    gyroRing1.rotation.x = Math.PI / 3;
    gyroGroup.add(gyroRing1);

    const gyroRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.01, 8, 36), torusMat);
    gyroRing2.rotation.y = Math.PI / 4;
    gyroGroup.add(gyroRing2);

    // Volumetric holographic light cone from pedestal base
    const coneGeo = new THREE.CylinderGeometry(0.7, 0.2, 2.2, 32, 1, true);
    const coneMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(config.accentColor),
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const holoCone = new THREE.Mesh(coneGeo, coneMat);
    holoCone.position.y = 1.15;
    vyshuGroup.add(holoCone);

    // Sleek curved holographic glass stanchion
    const stanchionGeo = new THREE.BoxGeometry(0.04, 2.1, 0.04);
    const stanchionMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.9,
      roughness: 0.2,
    });
    const leftStanchion = new THREE.Mesh(stanchionGeo, stanchionMat);
    leftStanchion.position.set(-0.76, 1.45, 0);
    vyshuGroup.add(leftStanchion);

    const rightStanchion = new THREE.Mesh(stanchionGeo, stanchionMat);
    rightStanchion.position.set(0.76, 1.45, 0);
    vyshuGroup.add(rightStanchion);

    // Curved Optical Glass Hologram Panel
    const glassGeo = new THREE.CylinderGeometry(2.2, 2.2, 2.0, 32, 1, true, -Math.PI / 9, (2 * Math.PI) / 9);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(config.accentColor),
      transparent: true,
      opacity: 0.18,
      roughness: 0.1,
      metalness: 0.2,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const glassBacking = new THREE.Mesh(glassGeo, glassMat);
    glassBacking.position.set(0, 1.45, -2.18);
    vyshuGroup.add(glassBacking);

    // Holographic Avatar Projection Surface
    const avatarPlaneGeo = new THREE.PlaneGeometry(1.4, 2.0);
    const avatarPlaneMat = new THREE.MeshStandardMaterial({
      transparent: true,
      roughness: 0.15,
      metalness: 0.2,
      emissive: new THREE.Color(config.accentColor),
      emissiveIntensity: 0.45,
    });

    const avatarMesh = new THREE.Mesh(avatarPlaneGeo, avatarPlaneMat);
    avatarMesh.position.set(0, 1.45, 0.04);
    vyshuGroup.add(avatarMesh);
    vyshuMeshRef.current = avatarMesh;

    // Load authentic image via holographic capsule processor
    const avatarTexturePath = '/assets/aistudio/file_000000008bc882088ff323eed13ea572_bf3ad829.png';
    createHologramAvatarTexture(avatarTexturePath, config.accentColor, (hologramTex) => {
      avatarPlaneMat.map = hologramTex;
      avatarPlaneMat.needsUpdate = true;
    });

    // Register Vyshu interactive object
    const vyshuInfo: InteractiveObjectInfo = {
      id: 'vyshu',
      name: 'Vyshu AI (Digital Presence)',
      category: 'Autonomous Agent Core',
      status: 'Attentive & Ready',
      description:
        'Vyshu is your autonomous on-device operator. Tap to engage voice or open quick chat.',
      actions: [
        { label: 'Chat with Vyshu', actionId: 'chat', primary: true },
        { label: 'Voice Mode', actionId: 'voice' },
        { label: 'Check Status', actionId: 'status' },
      ],
    };
    interactiveObjectsMap.current.set(avatarMesh, vyshuInfo);
    interactiveObjectsMap.current.set(glassBacking, vyshuInfo);

    // -------------------------------------------------------------
    // 3. WORKSTATION COMMAND DESK & MULTI-MONITOR RIG
    // -------------------------------------------------------------
    const workstationGroup = new THREE.Group();
    workstationGroup.position.set(-2.5, 0, -0.6);
    scene.add(workstationGroup);

    // Desk top: Beveled ergonomic curved box
    const deskTopGeo = new THREE.BoxGeometry(2.6, 0.08, 1.2);
    const deskTopMat = new THREE.MeshStandardMaterial({
      color: 0x11192b,
      roughness: 0.3,
      metalness: 0.7,
    });
    const deskTop = new THREE.Mesh(deskTopGeo, deskTopMat);
    deskTop.position.set(0, 0.85, 0);
    deskTop.castShadow = !isSoftwareGl;
    deskTop.receiveShadow = !isSoftwareGl;
    workstationGroup.add(deskTop);

    // Desk legs (brushed titanium columns)
    const legGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.85, 16);
    const legMat = new THREE.MeshStandardMaterial({
      color: 0x243048,
      roughness: 0.2,
      metalness: 0.9,
    });
    const legPositions = [
      [-1.15, 0.425, -0.45],
      [1.15, 0.425, -0.45],
      [-1.15, 0.425, 0.45],
      [1.15, 0.425, 0.45],
    ];
    legPositions.forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(lx, ly, lz);
      leg.castShadow = !isSoftwareGl;
      workstationGroup.add(leg);
    });

    // Desk LED underglow tube
    const ledTubeGeo = new THREE.CylinderGeometry(0.015, 0.015, 2.5, 12);
    const ledTubeMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(config.accentColor),
    });
    const ledTube = new THREE.Mesh(ledTubeGeo, ledTubeMat);
    ledTube.rotation.z = Math.PI / 2;
    ledTube.position.set(0, 0.82, 0.58);
    workstationGroup.add(ledTube);

    // Multi-Monitor Array: Center screen with live canvas telemetry
    const { texture: screenTex, update: updateScreen } = createScreenCanvas();
    screenUpdaterRef.current = updateScreen;

    const centerScreenGeo = new THREE.BoxGeometry(1.2, 0.7, 0.04);
    const screenMat = new THREE.MeshStandardMaterial({
      map: screenTex,
      roughness: 0.2,
      metalness: 0.2,
      emissive: new THREE.Color(0x0c1b30),
      emissiveIntensity: 0.5,
    });
    const centerScreen = new THREE.Mesh(centerScreenGeo, screenMat);
    centerScreen.position.set(0, 1.35, -0.2);
    centerScreen.castShadow = !isSoftwareGl;
    workstationGroup.add(centerScreen);

    // Left and right angled screens
    const sideScreenGeo = new THREE.BoxGeometry(0.75, 0.6, 0.03);
    const sideScreenMat = new THREE.MeshStandardMaterial({
      color: 0x0a1020,
      roughness: 0.2,
      metalness: 0.4,
      emissive: new THREE.Color(0x061122),
      emissiveIntensity: 0.4,
    });

    const leftScreen = new THREE.Mesh(sideScreenGeo, sideScreenMat);
    leftScreen.position.set(-0.88, 1.35, -0.12);
    leftScreen.rotation.y = 0.35;
    workstationGroup.add(leftScreen);

    const rightScreen = new THREE.Mesh(sideScreenGeo, sideScreenMat);
    rightScreen.position.set(0.88, 1.35, -0.12);
    rightScreen.rotation.y = -0.35;
    workstationGroup.add(rightScreen);

    // Monitor articulated stand
    const standPostGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.45, 16);
    const standPost = new THREE.Mesh(standPostGeo, legMat);
    standPost.position.set(0, 1.1, -0.35);
    workstationGroup.add(standPost);

    // Holographic keyboard on desk
    const kbGeo = new THREE.BoxGeometry(0.7, 0.015, 0.22);
    const kbMat = new THREE.MeshStandardMaterial({
      color: 0x090e1a,
      roughness: 0.4,
      metalness: 0.6,
      emissive: new THREE.Color(config.accentColor),
      emissiveIntensity: 0.15,
    });
    const kb = new THREE.Mesh(kbGeo, kbMat);
    kb.position.set(0, 0.9, 0.15);
    workstationGroup.add(kb);

    // Ergonomic Cyber Chair
    const chairGroup = new THREE.Group();
    chairGroup.position.set(-2.5, 0, 0.6);
    scene.add(chairGroup);

    // Chair base: 5-spoke star
    const chairBaseGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.04, 5);
    const chairMat = new THREE.MeshStandardMaterial({
      color: 0x1a233a,
      roughness: 0.35,
      metalness: 0.8,
    });
    const chairBase = new THREE.Mesh(chairBaseGeo, chairMat);
    chairBase.position.y = 0.12;
    chairGroup.add(chairBase);

    // Chair piston
    const pistonGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.4, 16);
    const piston = new THREE.Mesh(pistonGeo, legMat);
    piston.position.y = 0.32;
    chairGroup.add(piston);

    // Chair seat
    const seatGeo = new THREE.BoxGeometry(0.6, 0.08, 0.55);
    const cushionMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.7,
      metalness: 0.1,
    });
    const seat = new THREE.Mesh(seatGeo, cushionMat);
    seat.position.y = 0.55;
    chairGroup.add(seat);

    // Chair backrest
    const backGeo = new THREE.BoxGeometry(0.55, 0.75, 0.06);
    const chairBack = new THREE.Mesh(backGeo, cushionMat);
    chairBack.position.set(0, 0.95, 0.25);
    chairBack.rotation.x = -0.1;
    chairGroup.add(chairBack);

    // Register Workstation interactive object
    const workstationInfo: InteractiveObjectInfo = {
      id: 'workstation',
      name: 'Agent Command Workstation',
      category: 'System Diagnostics & Telemetry',
      status: 'Active [Telemetry Synced]',
      description:
        'Multi-screen command array showing live cognitive agent matrix, neural latency, and task execution pipeline.',
      actions: [
        { label: 'Run Diagnostic', actionId: 'diagnostic', primary: true },
        { label: 'Inspect Agent Matrix', actionId: 'agents' },
        { label: 'Focus Camera', actionId: 'cam_workstation' },
      ],
    };
    interactiveObjectsMap.current.set(centerScreen, workstationInfo);
    interactiveObjectsMap.current.set(deskTop, workstationInfo);

    // -------------------------------------------------------------
    // 4. NEURAL SERVER RACK / QUANTUM COMPUTE CORE
    // -------------------------------------------------------------
    const serverRackGroup = new THREE.Group();
    serverRackGroup.position.set(3.4, 0, -3.2);
    serverRackGroup.visible = config.visibleObjects.serverRack;
    scene.add(serverRackGroup);
    serverRackGroupRef.current = serverRackGroup;

    // Cabinet outer frame (6 parts)
    const rackFrameGeo = new THREE.BoxGeometry(1.0, 2.6, 0.9);
    const rackMat = new THREE.MeshStandardMaterial({
      color: 0x0a0f1d,
      roughness: 0.3,
      metalness: 0.85,
    });
    const rackBody = new THREE.Mesh(rackFrameGeo, rackMat);
    rackBody.position.y = 1.3;
    rackBody.castShadow = !isSoftwareGl;
    serverRackGroup.add(rackBody);

    // Translucent glass door
    const rackDoorGeo = new THREE.PlaneGeometry(0.9, 2.4);
    const rackDoorMat = new THREE.MeshPhysicalMaterial({
      color: 0x041020,
      roughness: 0.1,
      metalness: 0.1,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const rackDoor = new THREE.Mesh(rackDoorGeo, rackDoorMat);
    rackDoor.position.set(0, 1.3, 0.46);
    serverRackGroup.add(rackDoor);

    // Blade server drawers with blinking LEDs
    for (let s = 0; s < 6; s++) {
      const bladeGeo = new THREE.BoxGeometry(0.85, 0.28, 0.8);
      const bladeMat = new THREE.MeshStandardMaterial({
        color: 0x131d33,
        roughness: 0.4,
        metalness: 0.7,
      });
      const blade = new THREE.Mesh(bladeGeo, bladeMat);
      blade.position.set(0, 0.4 + s * 0.36, 0.02);
      serverRackGroup.add(blade);

      // Status LED cluster on each blade
      const ledGeo = new THREE.BoxGeometry(0.04, 0.02, 0.01);
      const ledMat1 = new THREE.MeshBasicMaterial({ color: 0x10b981 });
      const led1 = new THREE.Mesh(ledGeo, ledMat1);
      led1.position.set(-0.35, 0.4 + s * 0.36, 0.43);
      serverRackGroup.add(led1);

      const ledMat2 = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
      const led2 = new THREE.Mesh(ledGeo, ledMat2);
      led2.position.set(-0.28, 0.4 + s * 0.36, 0.43);
      serverRackGroup.add(led2);
    }

    const serverRackInfo: InteractiveObjectInfo = {
      id: 'serverRack',
      name: 'Neural Server Rack // Compute Core',
      category: 'Memory & Provider Infrastructure',
      status: 'Online [6 Blade Units Active]',
      description:
        'Houses long-term memory nodes, local LLM provider routing, and Vault API key rotational clusters.',
      actions: [
        { label: 'Inspect Brain Memory', actionId: 'memory', primary: true },
        { label: 'Check Vault Providers', actionId: 'vault' },
        { label: 'Focus Camera', actionId: 'cam_servers' },
      ],
    };
    interactiveObjectsMap.current.set(rackBody, serverRackInfo);
    interactiveObjectsMap.current.set(rackDoor, serverRackInfo);

    // -------------------------------------------------------------
    // 5. HOLOGRAPHIC DATA PROJECTOR & FLOATING NEURAL GLOBE
    // -------------------------------------------------------------
    const holoProjectorGroup = new THREE.Group();
    holoProjectorGroup.position.set(0, 0, -2.8);
    holoProjectorGroup.visible = config.visibleObjects.holoProjector;
    scene.add(holoProjectorGroup);
    holoProjectorGroupRef.current = holoProjectorGroup;

    // Circular projector stand
    const projBaseGeo = new THREE.CylinderGeometry(0.65, 0.75, 0.35, 24);
    const projBase = new THREE.Mesh(projBaseGeo, pedestalMat);
    projBase.position.y = 0.175;
    projBase.castShadow = !isSoftwareGl;
    holoProjectorGroup.add(projBase);

    // Emitter lens
    const lensGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.05, 24);
    const lensMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(config.accentColor),
    });
    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.position.y = 0.37;
    holoProjectorGroup.add(lens);

    // Floating rotating 3D Neural Globe
    const globeGroup = new THREE.Group();
    globeGroup.position.y = 1.3;
    holoProjectorGroup.add(globeGroup);
    holoGlobeRef.current = globeGroup;

    const globeGeo = new THREE.IcosahedronGeometry(0.48, 2);
    const globeMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(config.accentColor),
      wireframe: true,
      transparent: true,
      opacity: 0.65,
    });
    const globeMesh = new THREE.Mesh(globeGeo, globeMat);
    globeGroup.add(globeMesh);

    // Inner glowing core
    const coreGeo = new THREE.SphereGeometry(0.18, 16, 16);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    globeGroup.add(coreMesh);

    // Orbiting particle ring
    const ringOrbGeo = new THREE.TorusGeometry(0.68, 0.015, 8, 32);
    const ringOrbMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.5,
    });
    const ringOrb = new THREE.Mesh(ringOrbGeo, ringOrbMat);
    ringOrb.rotation.x = Math.PI / 3;
    globeGroup.add(ringOrb);

    const holoInfo: InteractiveObjectInfo = {
      id: 'holoProjector',
      name: 'Holographic Neural Visualizer',
      category: 'Data Projection Array',
      status: 'Synaptic Projection Online',
      description:
        'Visualizes active cognitive pathways, multi-step agent plans, and real-time reasoning topologies in 3D.',
      actions: [
        { label: 'Pulse Neural Core', actionId: 'pulse', primary: true },
        { label: 'Toggle Projection', actionId: 'toggle_holo' },
      ],
    };
    interactiveObjectsMap.current.set(projBase, holoInfo);
    interactiveObjectsMap.current.set(globeMesh, holoInfo);

    // -------------------------------------------------------------
    // 6. ATMOSPHERIC MUSIC / SYNTH TERMINAL
    // -------------------------------------------------------------
    const musicGroup = new THREE.Group();
    musicGroup.position.set(-1.4, 0.89, -0.7);
    musicGroup.visible = config.visibleObjects.musicTerminal;
    scene.add(musicGroup);
    musicTerminalGroupRef.current = musicGroup;

    const { texture: eqTex, update: updateEqualizer } = createEqualizerCanvas();
    equalizerUpdaterRef.current = updateEqualizer;

    const musicConsoleGeo = new THREE.BoxGeometry(0.45, 0.06, 0.28);
    const musicConsoleMat = new THREE.MeshStandardMaterial({
      color: 0x101726,
      roughness: 0.3,
      metalness: 0.8,
    });
    const musicConsole = new THREE.Mesh(musicConsoleGeo, musicConsoleMat);
    musicGroup.add(musicConsole);

    // Slanted screen on console
    const eqScreenGeo = new THREE.PlaneGeometry(0.38, 0.18);
    const eqScreenMat = new THREE.MeshBasicMaterial({
      map: eqTex,
    });
    const eqScreen = new THREE.Mesh(eqScreenGeo, eqScreenMat);
    eqScreen.rotation.x = -Math.PI / 3;
    eqScreen.position.set(0, 0.06, -0.02);
    musicGroup.add(eqScreen);

    const musicInfo: InteractiveObjectInfo = {
      id: 'musicTerminal',
      name: 'Atmospheric Synth Console',
      category: 'Web Audio Procedural Engine',
      status: isAmbientPlaying ? 'Generative 432Hz Audio Active' : 'Audio Standby',
      description:
        'Procedural binaural soundscape generator synthesized in real-time via Web Audio API. Zero external audio files.',
      actions: [
        {
          label: isAmbientPlaying ? 'Stop Ambient Drone' : 'Play Ambient 432Hz Drone',
          actionId: 'toggle_audio',
          primary: true,
        },
      ],
    };
    interactiveObjectsMap.current.set(musicConsole, musicInfo);
    interactiveObjectsMap.current.set(eqScreen, musicInfo);

    // -------------------------------------------------------------
    // 7. COZY DESK LAMP
    // -------------------------------------------------------------
    const lampGroup = new THREE.Group();
    lampGroup.position.set(-3.5, 0.89, -0.9);
    lampGroup.visible = config.visibleObjects.deskLamp;
    scene.add(lampGroup);
    deskLampGroupRef.current = lampGroup;

    // Lamp base
    const lampBaseGeo = new THREE.CylinderGeometry(0.1, 0.12, 0.02, 16);
    const lampBaseMat = new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      roughness: 0.2,
      metalness: 0.9,
    });
    const lampBase = new THREE.Mesh(lampBaseGeo, lampBaseMat);
    lampGroup.add(lampBase);

    // Curved arm
    const lampArmGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.45, 12);
    const lampArm = new THREE.Mesh(lampArmGeo, lampBaseMat);
    lampArm.position.set(0.05, 0.22, 0);
    lampArm.rotation.z = -0.3;
    lampGroup.add(lampArm);

    // Lamp shade
    const lampShadeGeo = new THREE.ConeGeometry(0.12, 0.16, 16, 1, true);
    const lampShadeMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.3,
      metalness: 0.8,
      side: THREE.DoubleSide,
    });
    const lampShade = new THREE.Mesh(lampShadeGeo, lampShadeMat);
    lampShade.position.set(0.15, 0.42, 0);
    lampShade.rotation.z = 0.5;
    lampGroup.add(lampShade);

    // Glowing bulb inside
    const bulbGeo = new THREE.SphereGeometry(0.035, 12, 12);
    const bulbMat = new THREE.MeshBasicMaterial({
      color: config.deskLampOn ? 0xfff0c2 : 0x475569,
    });
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(0.15, 0.4, 0);
    lampGroup.add(bulb);

    const deskLampInfo: InteractiveObjectInfo = {
      id: 'deskLamp',
      name: 'Warm Minimalist Desk Lamp',
      category: 'Environmental Lighting',
      status: config.deskLampOn ? 'Illuminated [Warm 2700K]' : 'Off',
      description:
        'Provides cozy warm focused illumination for the primary workstation. Click to toggle lighting.',
      actions: [
        {
          label: config.deskLampOn ? 'Turn Lamp Off' : 'Turn Lamp On',
          actionId: 'toggle_lamp',
          primary: true,
        },
      ],
    };
    interactiveObjectsMap.current.set(lampBase, deskLampInfo);
    interactiveObjectsMap.current.set(lampShade, deskLampInfo);

    // -------------------------------------------------------------
    // 8. TECH BIO-TERRARIUM
    // -------------------------------------------------------------
    const terrariumGroup = new THREE.Group();
    terrariumGroup.position.set(3.4, 0.85, -1.2);
    terrariumGroup.visible = config.visibleObjects.bioTerrarium;
    scene.add(terrariumGroup);
    terrariumGroupRef.current = terrariumGroup;

    // Heavy base
    const terraBaseGeo = new THREE.CylinderGeometry(0.24, 0.26, 0.06, 16);
    const terraBase = new THREE.Mesh(terraBaseGeo, pedestalMat);
    terrariumGroup.add(terraBase);

    // Glass cylinder
    const terraGlassGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.6, 24, 1, true);
    const terraGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x88e0ff,
      roughness: 0.05,
      metalness: 0.1,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    const terraGlass = new THREE.Mesh(terraGlassGeo, terraGlassMat);
    terraGlass.position.y = 0.33;
    terrariumGroup.add(terraGlass);

    // Glowing crystal cluster inside
    const crystalGeo = new THREE.OctahedronGeometry(0.14, 0);
    const crystalMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
    });
    const crystal = new THREE.Mesh(crystalGeo, crystalMat);
    crystal.position.y = 0.25;
    terrariumGroup.add(crystal);

    const terrariumInfo: InteractiveObjectInfo = {
      id: 'bioTerrarium',
      name: 'Cybernetic Bio-Terrarium',
      category: 'Ambient Environment',
      status: 'Bioluminescent Flora Healthy',
      description:
        'A micro-ecosystem of synthetic bioluminescent crystals that regulates ambient air quality in the workspace.',
      actions: [{ label: 'Scan Biosphere', actionId: 'scan_bio', primary: true }],
    };
    interactiveObjectsMap.current.set(terraBase, terrariumInfo);
    interactiveObjectsMap.current.set(crystal, terrariumInfo);

    // -------------------------------------------------------------
    // RAYCASTING & INTERACTION DISCIPLINE
    // -------------------------------------------------------------
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const getRaycastIntersection = (clientX: number, clientY: number): THREE.Object3D | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const interactableList = Array.from(interactiveObjectsMap.current.keys());
      const intersects = raycaster.intersectObjects(interactableList, false);

      if (intersects.length > 0) {
        return intersects[0].object;
      }
      return null;
    };

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const clientX = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY;

      const hit = getRaycastIntersection(clientX, clientY);
      if (hit && interactiveObjectsMap.current.has(hit)) {
        const info = interactiveObjectsMap.current.get(hit)!;
        proceduralAudioService.playRoomChime('inspect');
        onSelectObject(info);
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener('click', handlePointerDown);

    // -------------------------------------------------------------
    // ANIMATION & RENDER LOOP
    // -------------------------------------------------------------
    const clock = new THREE.Clock();
    let frameId = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      const dt = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      // Camera preset smooth damping
      if (isTransitioningCam.current && cameraRef.current && controlsRef.current) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamPos.current.x, 3.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamPos.current.y, 3.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamPos.current.z, 3.5, dt);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, targetCamLook.current.x, 3.5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, targetCamLook.current.y, 3.5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, targetCamLook.current.z, 3.5, dt);

        if (camera.position.distanceTo(targetCamPos.current) < 0.05) {
          isTransitioningCam.current = false;
        }
      }

      controls.update();

      // Floating animations
      if (vyshuMeshRef.current) {
        vyshuMeshRef.current.position.y = 1.45 + Math.sin(elapsed * 1.8) * 0.025;
      }
      if (holoRingsRef.current) {
        holoRingsRef.current.rotation.y = elapsed * 0.45;
        holoRingsRef.current.rotation.z = Math.sin(elapsed * 0.6) * 0.15;
      }
      if (vyshuPodiumRingRef.current) {
        vyshuPodiumRingRef.current.rotation.z = -elapsed * 0.25;
      }
      if (holoGlobeRef.current) {
        holoGlobeRef.current.rotation.y = elapsed * 0.8;
        holoGlobeRef.current.rotation.x = Math.sin(elapsed * 0.4) * 0.2;
      }

      // Live screen updates
      if (screenUpdaterRef.current && Math.floor(elapsed * 20) % 2 === 0) {
        screenUpdaterRef.current();
      }
      if (equalizerUpdaterRef.current) {
        equalizerUpdaterRef.current(isAmbientPlaying);
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    // Resize Handler
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', onResize);
      dom.removeEventListener('click', handlePointerDown);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Isolated WebGL Canvas Container */}
      <div ref={mountRef} className="absolute inset-0 z-0 bg-[#050814]" />
    </div>
  );
};
