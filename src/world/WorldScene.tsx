import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CharacterController } from '../character/characterController';
import { ThirdPersonCamera } from '../camera/thirdPersonCamera';
import { pathfinder } from '../navigation/pathfinder';
import { REGISTERED_DESTINATIONS, WORLD_WAYPOINTS } from './worldConfig';
import { InterpretedCommand } from '../commands/commandInterpreter';

interface WorldSceneProps {
  onStatusChange: (status: {
    state: string;
    zone: string;
    destinationName: string | null;
  }) => void;
  activeCommand: InterpretedCommand | null;
  onCommandHandled: () => void;
  onOpenWorkstation: () => void;
}

export const WorldScene: React.FC<WorldSceneProps> = ({
  onStatusChange,
  activeCommand,
  onCommandHandled,
  onOpenWorkstation,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const characterRef = useRef<CharacterController | null>(null);
  const tpCameraRef = useRef<ThirdPersonCamera | null>(null);

  // Command handling
  useEffect(() => {
    if (!activeCommand || !characterRef.current) return;

    const char = characterRef.current;

    switch (activeCommand.type) {
      case 'STOP':
        char.stop();
        onStatusChange({
          state: 'STOPPED',
          zone: getCurrentZone(char.position),
          destinationName: null,
        });
        onCommandHandled();
        break;

      case 'NAVIGATE':
      case 'INTERACT':
        if (activeCommand.destinationId) {
          const dest = REGISTERED_DESTINATIONS[activeCommand.destinationId];
          if (dest) {
            const startNode = pathfinder.findClosestWaypoint(char.position);
            const path = pathfinder.findPath(startNode.id, dest.waypointId);

            onStatusChange({
              state: 'NAVIGATING',
              zone: getCurrentZone(char.position),
              destinationName: dest.name,
            });

            char.navigatePath(path, dest.facingAngle, () => {
              // On arrival callback
              if (activeCommand.type === 'INTERACT' && activeCommand.destinationId === 'workstation') {
                char.startInteraction();
                onStatusChange({
                  state: 'INTERACTING',
                  zone: 'main_room',
                  destinationName: dest.name,
                });
                onOpenWorkstation();
              } else {
                onStatusChange({
                  state: 'ARRIVED',
                  zone: getCurrentZone(char.position),
                  destinationName: dest.name,
                });
              }
            });
          }
        }
        onCommandHandled();
        break;

      case 'TURN_AROUND':
        if (activeCommand.turnAngle !== undefined) {
          char.turnTo(activeCommand.turnAngle, () => {
            onStatusChange({
              state: 'IDLE',
              zone: getCurrentZone(char.position),
              destinationName: null,
            });
          });
        }
        onCommandHandled();
        break;

      case 'FACE_USER':
        char.turnTo(0, () => {
          onStatusChange({
            state: 'IDLE',
            zone: getCurrentZone(char.position),
            destinationName: null,
          });
        });
        onCommandHandled();
        break;

      default:
        onCommandHandled();
        break;
    }
  }, [activeCommand]);

  const getCurrentZone = (pos: THREE.Vector3): string => {
    if (pos.x < 4.8) return 'Main Workspace Suite';
    if (pos.x <= 11.5) return 'Transit Corridor';
    return 'Quantum Knowledge Wing';
  };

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
    scene.background = new THREE.Color(0x060914);
    scene.fog = new THREE.FogExp2(0x060914, 0.035);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // Third-person camera
    const tpCam = new ThirdPersonCamera(48, width / height, 0.1, 80);
    tpCameraRef.current = tpCam;

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();
    } catch {}

    // Lighting
    const hemiLight = new THREE.HemisphereLight(0x88ccff, 0x111628, 1.2);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff0dd, 2.0);
    keyLight.position.set(4, 7, 5);
    keyLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 30;
      const d = 10;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
    }
    scene.add(keyLight);

    // Corridor and Room B accent point lights
    const corridorLight = new THREE.PointLight(0x00f0ff, 2.0, 8, 1.5);
    corridorLight.position.set(8.5, 2.2, 1.5);
    scene.add(corridorLight);

    const kbLight = new THREE.PointLight(0xa855f7, 2.4, 10, 1.5);
    kbLight.position.set(15.0, 2.5, 1.5);
    scene.add(kbLight);

    // -------------------------------------------------------------------------
    // 3D ENVIRONMENT GEOMETRY (Main Room + Corridor + Knowledge Room)
    // -------------------------------------------------------------------------
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x12182b,
      roughness: 0.5,
      metalness: 0.3,
    });

    const floorMatMain = new THREE.MeshStandardMaterial({
      color: 0x0a0e1c,
      roughness: 0.25,
      metalness: 0.7,
    });

    const floorMatKB = new THREE.MeshStandardMaterial({
      color: 0x090c18,
      roughness: 0.25,
      metalness: 0.7,
    });

    // Zone A: Main Room Floor (10m x 10m)
    const floorMain = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), floorMatMain);
    floorMain.rotation.x = -Math.PI / 2;
    floorMain.position.set(0, 0, 0);
    floorMain.receiveShadow = !isSoftwareGl;
    scene.add(floorMain);

    // Zone A: Walls
    // Back wall (z = -5)
    const wallBack = new THREE.Mesh(new THREE.BoxGeometry(10, 3.5, 0.2), wallMat);
    wallBack.position.set(0, 1.75, -5);
    scene.add(wallBack);

    // Left wall (x = -5)
    const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.5, 10), wallMat);
    wallLeft.position.set(-5, 1.75, 0);
    scene.add(wallLeft);

    // Front wall with entrance opening (z = 5)
    const wallFrontL = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.5, 0.2), wallMat);
    wallFrontL.position.set(-3.1, 1.75, 5);
    scene.add(wallFrontL);

    const wallFrontR = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.5, 0.2), wallMat);
    wallFrontR.position.set(3.1, 1.75, 5);
    scene.add(wallFrontR);

    // Right wall with doorway to corridor (x = 5, doorway at z in [0.5, 2.5])
    const wallRightTop = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.5, 5.5), wallMat);
    wallRightTop.position.set(5, 1.75, -2.25);
    scene.add(wallRightTop);

    const wallRightBot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.5, 2.5), wallMat);
    wallRightBot.position.set(5, 1.75, 3.75);
    scene.add(wallRightBot);

    // Doorway frame
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.5, 0.2), new THREE.MeshStandardMaterial({ color: 0x00f0ff, metalness: 0.8 }));
    doorFrame.position.set(5, 1.75, 0.5);
    scene.add(doorFrame);

    const doorFrameR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.5, 0.2), new THREE.MeshStandardMaterial({ color: 0x00f0ff, metalness: 0.8 }));
    doorFrameR.position.set(5, 1.75, 2.5);
    scene.add(doorFrameR);

    // -------------------------------------------------------------------------
    // CORRIDOR: Walkable transit hallway (length 7m, width 2m)
    // -------------------------------------------------------------------------
    const corridorFloor = new THREE.Mesh(new THREE.PlaneGeometry(7, 2), new THREE.MeshStandardMaterial({ color: 0x080b18, metalness: 0.8, roughness: 0.3 }));
    corridorFloor.rotation.x = -Math.PI / 2;
    corridorFloor.position.set(8.5, 0.005, 1.5);
    scene.add(corridorFloor);

    // Corridor north & south walls
    const corrWallN = new THREE.Mesh(new THREE.BoxGeometry(7, 3.5, 0.2), wallMat);
    corrWallN.position.set(8.5, 1.75, 0.4);
    scene.add(corrWallN);

    const corrWallS = new THREE.Mesh(new THREE.BoxGeometry(7, 3.5, 0.2), wallMat);
    corrWallS.position.set(8.5, 1.75, 2.6);
    scene.add(corrWallS);

    // -------------------------------------------------------------------------
    // ZONE B: KNOWLEDGE ROOM (8m x 9m, centered at x = 15.5, z = 1.5)
    // -------------------------------------------------------------------------
    const floorKB = new THREE.Mesh(new THREE.PlaneGeometry(8, 9), floorMatKB);
    floorKB.rotation.x = -Math.PI / 2;
    floorKB.position.set(15.5, 0, 1.5);
    scene.add(floorKB);

    // KB Room walls
    const kbWallE = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.5, 9), wallMat);
    kbWallE.position.set(19.5, 1.75, 1.5);
    scene.add(kbWallE);

    const kbWallN = new THREE.Mesh(new THREE.BoxGeometry(8, 3.5, 0.2), wallMat);
    kbWallN.position.set(15.5, 1.75, -3.0);
    scene.add(kbWallN);

    const kbWallS = new THREE.Mesh(new THREE.BoxGeometry(8, 3.5, 0.2), wallMat);
    kbWallS.position.set(15.5, 1.75, 6.0);
    scene.add(kbWallS);

    // KB Room West wall with doorway
    const kbWallWTop = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.5, 3.4), wallMat);
    kbWallWTop.position.set(11.5, 1.75, -1.3);
    scene.add(kbWallWTop);

    const kbWallWBot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.5, 3.6), wallMat);
    kbWallWBot.position.set(11.5, 1.75, 4.2);
    scene.add(kbWallWBot);

    // -------------------------------------------------------------------------
    // WORKSTATION COMMAND DESK & FURNITURE
    // -------------------------------------------------------------------------
    const deskGroup = new THREE.Group();
    deskGroup.position.set(-2.8, 0, -3.5);
    scene.add(deskGroup);

    // Desk top
    const deskTop = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.08, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x151c2e, roughness: 0.3, metalness: 0.7 })
    );
    deskTop.position.set(0, 0.85, 0);
    deskGroup.add(deskTop);

    // Desk legs
    const legPositions = [
      [-1.1, 0.425, -0.45],
      [1.1, 0.425, -0.45],
      [-1.1, 0.425, 0.45],
      [1.1, 0.425, 0.45],
    ];
    legPositions.forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 0.85, 12),
        new THREE.MeshStandardMaterial({ color: 0x222d45, metalness: 0.9 })
      );
      leg.position.set(lx, ly, lz);
      deskGroup.add(leg);
    });

    // Multi-monitor array
    const monitorMat = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: 0x00f0ff,
      emissiveIntensity: 0.6,
      roughness: 0.2,
    });
    const monitorCenter = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 0.04), monitorMat);
    monitorCenter.position.set(0, 1.35, -0.2);
    deskGroup.add(monitorCenter);

    const monitorSideL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 0.03), monitorMat);
    monitorSideL.position.set(-0.85, 1.35, -0.12);
    monitorSideL.rotation.y = 0.3;
    deskGroup.add(monitorSideL);

    const monitorSideR = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 0.03), monitorMat);
    monitorSideR.position.set(0.85, 1.35, -0.12);
    monitorSideR.rotation.y = -0.3;
    deskGroup.add(monitorSideR);

    // Chair
    const chairGroup = new THREE.Group();
    chairGroup.position.set(-2.8, 0, -2.0);
    scene.add(chairGroup);

    const chairSeat = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.08, 0.5),
      new THREE.MeshStandardMaterial({ color: 0x0e1424, roughness: 0.6 })
    );
    chairSeat.position.y = 0.55;
    chairGroup.add(chairSeat);

    const chairBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.65, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x0e1424, roughness: 0.6 })
    );
    chairBack.position.set(0, 0.9, -0.22);
    chairGroup.add(chairBack);

    // Executive Lounge in Main Room
    const loungeSofa = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.45, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x141d33, roughness: 0.7 })
    );
    loungeSofa.position.set(2.5, 0.225, -2.5);
    scene.add(loungeSofa);

    // Quantum Terminal in Knowledge Room
    const qTerminal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.8, 0.9, 1.0, 16),
      new THREE.MeshStandardMaterial({ color: 0x19102c, metalness: 0.8, roughness: 0.2 })
    );
    qTerminal.position.set(16.5, 0.5, -1.2);
    scene.add(qTerminal);

    const qSphere = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.35, 1),
      new THREE.MeshBasicMaterial({ color: 0xa855f7, wireframe: true })
    );
    qSphere.position.set(16.5, 1.3, -1.2);
    scene.add(qSphere);

    // -------------------------------------------------------------------------
    // 3D VYSHU CHARACTER INITIALIZATION
    // -------------------------------------------------------------------------
    const character = new CharacterController();
    character.setPosition(new THREE.Vector3(0, 0, 0));
    character.setHeading(0);
    scene.add(character.group);
    characterRef.current = character;

    // Attach third-person camera to Vyshu
    tpCam.setTarget(character.group);

    // User touch drag for third-person orbit
    let isDragging = false;
    let prevPointerX = 0;
    let prevPointerY = 0;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      isDragging = true;
      const x = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
      const y = 'touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY;
      prevPointerX = x;
      prevPointerY = y;
    };

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging) return;
      const x = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
      const y = 'touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY;
      const deltaX = x - prevPointerX;
      const deltaY = y - prevPointerY;
      prevPointerX = x;
      prevPointerY = y;

      tpCam.addOrbit(deltaX, deltaY);
    };

    const handlePointerUp = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', handlePointerDown);
    dom.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerUp);

    dom.addEventListener('touchstart', handlePointerDown, { passive: true });
    dom.addEventListener('touchmove', handlePointerMove, { passive: true });
    window.addEventListener('touchend', handlePointerUp);

    // Render loop
    const clock = new THREE.Clock();
    let frameId = 0;

    const tick = () => {
      const dt = Math.min(clock.getDelta(), 0.1);

      // Update character kinematics & animation
      character.update(dt);

      // Rotate quantum orb
      qSphere.rotation.y += dt * 0.8;

      // Update following camera
      tpCam.update(dt);

      renderer.render(scene, tpCam.camera);

      frameId = requestAnimationFrame(tick);
    };

    tick();

    // Resize
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      tpCam.camera.aspect = w / h;
      tpCam.camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      dom.removeEventListener('mousedown', handlePointerDown);
      dom.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);
      dom.removeEventListener('touchstart', handlePointerDown);
      dom.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('touchend', handlePointerUp);
      cancelAnimationFrame(frameId);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      <div ref={mountRef} className="absolute inset-0 bg-[#060914]" />
    </div>
  );
};
