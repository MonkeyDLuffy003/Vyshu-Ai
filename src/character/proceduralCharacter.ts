import * as THREE from 'three';

export interface ArticulatedBones {
  root: THREE.Group;
  pelvis: THREE.Group;
  torso: THREE.Group;
  neck: THREE.Group;
  head: THREE.Group;
  leftShoulder: THREE.Group;
  leftUpperArm: THREE.Group;
  leftForearm: THREE.Group;
  leftHand: THREE.Group;
  rightShoulder: THREE.Group;
  rightUpperArm: THREE.Group;
  rightForearm: THREE.Group;
  rightHand: THREE.Group;
  leftHip: THREE.Group;
  leftUpperLeg: THREE.Group;
  leftKnee: THREE.Group;
  leftFoot: THREE.Group;
  rightHip: THREE.Group;
  rightUpperLeg: THREE.Group;
  rightKnee: THREE.Group;
  rightFoot: THREE.Group;
}

/**
 * Creates the high-fidelity full-body authentic persona of Vyshu AI.
 * Uses the pristine transparent full-body asset (/assets/images/vyshu_fullbody.png)
 * featuring her red beret, off-shoulder top, ombre pleated skirt, and white sneakers,
 * with realistic soft ground contact shadow and subtle ambient tech floor ring.
 */
export function createProceduralHumanoid(): { group: THREE.Group; bones: ArticulatedBones } {
  const root = new THREE.Group();
  root.name = 'Vyshu_FullBody_Avatar_Root';

  // Realistic Soft Floor Drop Shadow directly beneath her sneakers
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sCtx = shadowCanvas.getContext('2d');
  if (sCtx) {
    const sGrad = sCtx.createRadialGradient(128, 128, 20, 128, 128, 120);
    sGrad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
    sGrad.addColorStop(0.5, 'rgba(0, 0, 0, 0.35)');
    sGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 256, 256);
  }
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);

  const shadowGeo = new THREE.PlaneGeometry(0.85, 0.45);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
  });
  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.005;
  root.add(shadow);

  // Subtle Cyan Floor Ring (Ambient Tech Aura)
  const floorRingGeo = new THREE.RingGeometry(0.52, 0.55, 48);
  const floorRingMat = new THREE.MeshBasicMaterial({
    color: 0x00f0ff,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
  });
  const floorRing = new THREE.Mesh(floorRingGeo, floorRingMat);
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.y = 0.006;
  root.add(floorRing);

  // Authentic Full-Body Vyshu Character Plane
  // Full aspect ratio: 1024 / 1536 (1 : 1.5). Real human scale height: 1.70m, width: 1.133m.
  // Positioned so her shoes rest directly on floor Y = 0.
  const charHeight = 1.70;
  const charWidth = charHeight * (1024 / 1536); // ~1.133m
  const avatarGeo = new THREE.PlaneGeometry(charWidth, charHeight);

  const avatarTexLoader = new THREE.TextureLoader();
  const avatarTex = avatarTexLoader.load('/assets/images/vyshu_fullbody.png');
  avatarTex.colorSpace = THREE.SRGBColorSpace;
  avatarTex.generateMipmaps = true;
  avatarTex.minFilter = THREE.LinearMipmapLinearFilter;
  avatarTex.magFilter = THREE.LinearFilter;

  const avatarMat = new THREE.MeshStandardMaterial({
    map: avatarTex,
    transparent: true,
    alphaTest: 0.05,
    roughness: 0.35,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  const avatarMesh = new THREE.Mesh(avatarGeo, avatarMat);
  avatarMesh.position.set(0, charHeight / 2, 0); // Shoes planted at Y = 0, beret at Y = 1.70m!
  root.add(avatarMesh);

  // Dedicated portrait key light for crisp facial & fabric definition
  const charKeyLight = new THREE.PointLight(0xfff7f0, 1.8, 6, 1.1);
  charKeyLight.position.set(0, 1.45, 1.3);
  root.add(charKeyLight);

  // Dummy joints for compatibility with any callers expecting bones hierarchy
  const dummy = new THREE.Group();
  root.add(dummy);

  const bones: ArticulatedBones = {
    root,
    pelvis: dummy,
    torso: dummy,
    neck: dummy,
    head: avatarMesh as unknown as THREE.Group,
    leftShoulder: dummy,
    leftUpperArm: dummy,
    leftForearm: dummy,
    leftHand: dummy,
    rightShoulder: dummy,
    rightUpperArm: dummy,
    rightForearm: dummy,
    rightHand: dummy,
    leftHip: dummy,
    leftUpperLeg: dummy,
    leftKnee: dummy,
    leftFoot: dummy,
    rightHip: dummy,
    rightUpperLeg: dummy,
    rightKnee: dummy,
    rightFoot: dummy,
  };

  return { group: root, bones };
}
