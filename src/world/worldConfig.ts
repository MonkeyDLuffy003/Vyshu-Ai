import * as THREE from 'three';

export interface WaypointNode {
  id: string;
  name: string;
  position: THREE.Vector3;
  zone: 'main_room' | 'corridor' | 'knowledge_room';
  neighbors: string[];
}

export interface CollisionBox {
  id: string;
  min: THREE.Vector3;
  max: THREE.Vector3;
}

export interface InteractiveDestination {
  id: string;
  name: string;
  waypointId: string;
  standPosition: THREE.Vector3;
  facingAngle: number; // in radians
  zone: 'main_room' | 'corridor' | 'knowledge_room';
  description: string;
}

/**
 * World Layout Coordinates:
 * Main Room: x in [-5, 5], z in [-5, 5], y in [0, 4]
 * Corridor: x in [4.5, 11], z in [0.5, 2.5]
 * Knowledge Room: x in [11, 19], z in [-3, 6]
 */

export const WORLD_WAYPOINTS: Record<string, WaypointNode> = {
  // Main Room
  'node_main_center': {
    id: 'node_main_center',
    name: 'Main Room Center',
    position: new THREE.Vector3(0, 0, 0),
    zone: 'main_room',
    neighbors: ['node_workstation', 'node_lounge', 'node_entrance', 'node_door_main'],
  },
  'node_workstation': {
    id: 'node_workstation',
    name: 'AI Workstation Terminal',
    position: new THREE.Vector3(-2.8, 0, -2.6),
    zone: 'main_room',
    neighbors: ['node_main_center'],
  },
  'node_lounge': {
    id: 'node_lounge',
    name: 'Executive Lounge Area',
    position: new THREE.Vector3(2.5, 0, -2.5),
    zone: 'main_room',
    neighbors: ['node_main_center', 'node_door_main'],
  },
  'node_entrance': {
    id: 'node_entrance',
    name: 'Main Room Entrance',
    position: new THREE.Vector3(0, 0, 3.2),
    zone: 'main_room',
    neighbors: ['node_main_center'],
  },
  'node_door_main': {
    id: 'node_door_main',
    name: 'Main Room Doorway',
    position: new THREE.Vector3(4.2, 0, 1.5),
    zone: 'main_room',
    neighbors: ['node_main_center', 'node_lounge', 'node_corridor_1'],
  },

  // Corridor
  'node_corridor_1': {
    id: 'node_corridor_1',
    name: 'Corridor West Gate',
    position: new THREE.Vector3(5.8, 0, 1.5),
    zone: 'corridor',
    neighbors: ['node_door_main', 'node_corridor_2'],
  },
  'node_corridor_2': {
    id: 'node_corridor_2',
    name: 'Corridor Transit Center',
    position: new THREE.Vector3(8.5, 0, 1.5),
    zone: 'corridor',
    neighbors: ['node_corridor_1', 'node_corridor_3'],
  },
  'node_corridor_3': {
    id: 'node_corridor_3',
    name: 'Corridor East Gate',
    position: new THREE.Vector3(11.2, 0, 1.5),
    zone: 'corridor',
    neighbors: ['node_corridor_2', 'node_door_knowledge'],
  },

  // Knowledge Room
  'node_door_knowledge': {
    id: 'node_door_knowledge',
    name: 'Knowledge Room Doorway',
    position: new THREE.Vector3(12.2, 0, 1.5),
    zone: 'knowledge_room',
    neighbors: ['node_corridor_3', 'node_kb_center'],
  },
  'node_kb_center': {
    id: 'node_kb_center',
    name: 'Knowledge Room Hub',
    position: new THREE.Vector3(14.5, 0, 1.5),
    zone: 'knowledge_room',
    neighbors: ['node_door_knowledge', 'node_kb_terminal', 'node_kb_archives'],
  },
  'node_kb_terminal': {
    id: 'node_kb_terminal',
    name: 'Quantum Knowledge Terminal',
    position: new THREE.Vector3(16.5, 0, -1.2),
    zone: 'knowledge_room',
    neighbors: ['node_kb_center'],
  },
  'node_kb_archives': {
    id: 'node_kb_archives',
    name: 'Memory Archives Pod',
    position: new THREE.Vector3(16.2, 0, 4.0),
    zone: 'knowledge_room',
    neighbors: ['node_kb_center'],
  },
};

export const REGISTERED_DESTINATIONS: Record<string, InteractiveDestination> = {
  workstation: {
    id: 'workstation',
    name: 'AI Workstation',
    waypointId: 'node_workstation',
    standPosition: new THREE.Vector3(-2.8, 0, -2.6),
    facingAngle: -Math.PI / 2, // Face computer desk
    zone: 'main_room',
    description: 'Autonomous agent diagnostic and task command desk',
  },
  door: {
    id: 'door',
    name: 'Corridor Doorway',
    waypointId: 'node_door_main',
    standPosition: new THREE.Vector3(4.2, 0, 1.5),
    facingAngle: 0, // Face corridor
    zone: 'main_room',
    description: 'Threshold doorway connecting Main Room to Knowledge Wing',
  },
  knowledge_room: {
    id: 'knowledge_room',
    name: 'Knowledge Room',
    waypointId: 'node_kb_terminal',
    standPosition: new THREE.Vector3(16.5, 0, -1.2),
    facingAngle: -Math.PI / 2,
    zone: 'knowledge_room',
    description: 'Quantum memory database and research laboratory',
  },
  main_room: {
    id: 'main_room',
    name: 'Main Personal Room',
    waypointId: 'node_main_center',
    standPosition: new THREE.Vector3(0, 0, 0),
    facingAngle: 0,
    zone: 'main_room',
    description: 'Central personal workspace of Vyshu',
  },
  entrance: {
    id: 'entrance',
    name: 'Room Entrance',
    waypointId: 'node_entrance',
    standPosition: new THREE.Vector3(0, 0, 3.2),
    facingAngle: -Math.PI,
    zone: 'main_room',
    description: 'Welcoming front entrance of the virtual suite',
  },
  lounge: {
    id: 'lounge',
    name: 'Executive Lounge',
    waypointId: 'node_lounge',
    standPosition: new THREE.Vector3(2.5, 0, -2.5),
    facingAngle: -Math.PI / 4,
    zone: 'main_room',
    description: 'Comfortable reflection and review seating zone',
  },
  archives: {
    id: 'archives',
    name: 'Memory Archives',
    waypointId: 'node_kb_archives',
    standPosition: new THREE.Vector3(16.2, 0, 4.0),
    facingAngle: Math.PI / 2,
    zone: 'knowledge_room',
    description: 'Indexed memory capsules and 14-day history archive',
  },
};
