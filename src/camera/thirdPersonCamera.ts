import * as THREE from 'three';

export class ThirdPersonCamera {
  public camera: THREE.PerspectiveCamera;
  public target: THREE.Object3D | null = null;

  // Follow parameters
  public distance: number = 2.9;
  public height: number = 1.35;
  public lookAtOffset: THREE.Vector3 = new THREE.Vector3(0, 1.05, 0);

  // Manual orbit offsets (applied on top of follow)
  public orbitAngleX: number = 0; // Horizontal orbit offset
  public orbitAngleY: number = 0; // Vertical orbit offset

  private currentPosition: THREE.Vector3 = new THREE.Vector3();
  private currentLookAt: THREE.Vector3 = new THREE.Vector3();

  constructor(fov: number = 50, aspect: number = 1.0, near: number = 0.1, far: number = 100) {
    this.camera = new THREE.PerspectiveCamera(fov, aspect, near, far);
  }

  public setTarget(target: THREE.Object3D): void {
    this.target = target;
    const initialPos = target.position.clone().add(new THREE.Vector3(0, this.height, this.distance));
    this.camera.position.copy(initialPos);
    this.currentPosition.copy(initialPos);
    this.currentLookAt.copy(target.position.clone().add(this.lookAtOffset));
    this.camera.lookAt(this.currentLookAt);
  }

  public addOrbit(deltaX: number, deltaY: number): void {
    this.orbitAngleX += deltaX * 0.005;
    this.orbitAngleY = Math.max(-0.4, Math.min(0.8, this.orbitAngleY + deltaY * 0.005));
  }

  public resetOrbit(): void {
    this.orbitAngleX = 0;
    this.orbitAngleY = 0;
  }

  public update(dt: number): void {
    if (!this.target) return;

    const targetPos = this.target.position;
    const targetHeading = this.target.rotation.y;

    // Desired camera position facing character based on heading + orbit offset
    const effectiveAngle = targetHeading + this.orbitAngleX;
    const camDist = this.distance * Math.cos(this.orbitAngleY);
    const camHeight = this.height + this.distance * Math.sin(this.orbitAngleY);

    const desiredX = targetPos.x + Math.sin(effectiveAngle) * camDist;
    const desiredY = Math.max(0.6, targetPos.y + camHeight);
    const desiredZ = targetPos.z + Math.cos(effectiveAngle) * camDist;

    const desiredPos = new THREE.Vector3(desiredX, desiredY, desiredZ);
    const desiredLookAt = targetPos.clone().add(this.lookAtOffset);

    // Smooth exponential damping
    const dampRate = 4.8;
    this.currentPosition.x = THREE.MathUtils.damp(this.currentPosition.x, desiredPos.x, dampRate, dt);
    this.currentPosition.y = THREE.MathUtils.damp(this.currentPosition.y, desiredPos.y, dampRate, dt);
    this.currentPosition.z = THREE.MathUtils.damp(this.currentPosition.z, desiredPos.z, dampRate, dt);

    this.currentLookAt.x = THREE.MathUtils.damp(this.currentLookAt.x, desiredLookAt.x, dampRate * 1.5, dt);
    this.currentLookAt.y = THREE.MathUtils.damp(this.currentLookAt.y, desiredLookAt.y, dampRate * 1.5, dt);
    this.currentLookAt.z = THREE.MathUtils.damp(this.currentLookAt.z, desiredLookAt.z, dampRate * 1.5, dt);

    this.camera.position.copy(this.currentPosition);
    this.camera.lookAt(this.currentLookAt);
  }
}
