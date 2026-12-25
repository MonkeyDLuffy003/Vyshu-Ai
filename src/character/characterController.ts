import * as THREE from 'three';
import { createProceduralHumanoid, ArticulatedBones } from './proceduralCharacter';

export type CharacterActionState =
  | 'idle'
  | 'walking'
  | 'turning'
  | 'interacting'
  | 'stopped';

export class CharacterController {
  public group: THREE.Group;
  public bones: ArticulatedBones;
  public state: CharacterActionState = 'idle';

  // Movement physics
  public position: THREE.Vector3 = new THREE.Vector3(0, 0, 0);
  public velocity: THREE.Vector3 = new THREE.Vector3(0, 0, 0);
  public currentHeading: number = 0; // Radians
  public targetHeading: number = 0;
  public walkSpeed: number = 2.4; // World units per second
  public angularSpeed: number = 7.0; // Radians per second

  // Path following
  private currentPath: THREE.Vector3[] = [];
  private pathIndex: number = 0;
  private onArrivedCallback: (() => void) | null = null;
  private finalFacingAngle: number | null = null;

  // Animation cycle clocks
  private animTime: number = 0;

  constructor() {
    const { group, bones } = createProceduralHumanoid();
    this.group = group;
    this.bones = bones;
    this.group.position.copy(this.position);
  }

  public setPosition(pos: THREE.Vector3): void {
    this.position.copy(pos);
    this.group.position.copy(pos);
  }

  public setHeading(angle: number): void {
    this.currentHeading = angle;
    this.targetHeading = angle;
    this.group.rotation.y = angle;
  }

  public navigatePath(path: THREE.Vector3[], finalFacing?: number, onArrived?: () => void): void {
    if (path.length === 0) {
      if (finalFacing !== undefined) {
        this.finalFacingAngle = finalFacing;
        this.targetHeading = finalFacing;
      }
      onArrived?.();
      return;
    }

    this.currentPath = path;
    this.pathIndex = 0;
    this.onArrivedCallback = onArrived || null;
    this.finalFacingAngle = finalFacing !== undefined ? finalFacing : null;
    this.state = 'walking';
  }

  public stop(): void {
    this.state = 'stopped';
    this.currentPath = [];
    this.pathIndex = 0;
    this.velocity.set(0, 0, 0);
    this.resetPose();
    setTimeout(() => {
      if (this.state === 'stopped') this.state = 'idle';
    }, 150);
  }

  public startInteraction(): void {
    this.state = 'interacting';
    this.velocity.set(0, 0, 0);
  }

  public endInteraction(): void {
    this.state = 'idle';
    this.resetPose();
  }

  public turnTo(angle: number, onComplete?: () => void): void {
    this.state = 'turning';
    this.targetHeading = angle;
    const checkTurn = setInterval(() => {
      const diff = Math.abs(THREE.MathUtils.euclideanModulo(this.targetHeading - this.currentHeading + Math.PI, Math.PI * 2) - Math.PI);
      if (diff < 0.05) {
        clearInterval(checkTurn);
        this.state = 'idle';
        onComplete?.();
      }
    }, 50);
  }

  public update(dt: number): void {
    this.animTime += dt;

    // 1. Path following navigation logic
    if (this.state === 'walking' && this.currentPath.length > 0) {
      const targetWaypoint = this.currentPath[this.pathIndex];
      const distToWaypoint = this.position.distanceTo(targetWaypoint);

      if (distToWaypoint < 0.25) {
        this.pathIndex++;
        if (this.pathIndex >= this.currentPath.length) {
          // Reached final destination
          this.currentPath = [];
          this.velocity.set(0, 0, 0);

          if (this.finalFacingAngle !== null) {
            this.targetHeading = this.finalFacingAngle;
            this.state = 'turning';
            setTimeout(() => {
              this.state = 'idle';
              this.resetPose();
              this.onArrivedCallback?.();
            }, 350);
          } else {
            this.state = 'idle';
            this.resetPose();
            this.onArrivedCallback?.();
          }
          return;
        }
      }

      // Calculate direction to next waypoint
      const nextWaypoint = this.currentPath[this.pathIndex];
      const moveDir = nextWaypoint.clone().sub(this.position);
      moveDir.y = 0;
      moveDir.normalize();

      // Desired heading angle
      this.targetHeading = Math.atan2(moveDir.x, moveDir.z);

      // Advance position
      this.position.addScaledVector(moveDir, this.walkSpeed * dt);
      this.group.position.copy(this.position);
    }

    // 2. Smooth angular heading rotation
    let angleDiff = this.targetHeading - this.currentHeading;
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;

    const maxTurn = this.angularSpeed * dt;
    if (Math.abs(angleDiff) <= maxTurn) {
      this.currentHeading = this.targetHeading;
      if (this.state === 'turning') {
        this.state = 'idle';
      }
    } else {
      this.currentHeading += Math.sign(angleDiff) * maxTurn;
    }
    this.group.rotation.y = this.currentHeading;

    // 3. Articulated Procedural Animations
    this.applyArticulatedAnimation(dt);
  }

  private applyArticulatedAnimation(dt: number): void {
    const { bones } = this;
    const t = this.animTime;

    if (this.state === 'walking') {
      const walkFreq = 9.0;
      const stride = Math.sin(t * walkFreq);
      // Gentle stride bobbing and lateral sway
      if (bones.head) {
        bones.head.position.y = 0.85 + Math.abs(stride) * 0.025;
        bones.head.rotation.z = Math.sin(t * (walkFreq / 2)) * 0.02;
      }
    } else {
      // Idle state: gentle breathing
      const breath = Math.sin(t * 1.8);
      if (bones.head) {
        bones.head.position.y = 0.85 + breath * 0.005;
        bones.head.rotation.z = 0;
      }
    }
  }

  private resetPose(): void {
    const { bones } = this;
    if (bones.head) {
      bones.head.position.y = 0.85;
      bones.head.rotation.z = 0;
    }
  }
}
