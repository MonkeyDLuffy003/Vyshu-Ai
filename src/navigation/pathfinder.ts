import * as THREE from 'three';
import { WORLD_WAYPOINTS, WaypointNode } from '../world/worldConfig';

export class Pathfinder {
  /**
   * Finds the closest waypoint in the graph to any given 3D position
   */
  public findClosestWaypoint(pos: THREE.Vector3): WaypointNode {
    let closestNode: WaypointNode = WORLD_WAYPOINTS['node_main_center'];
    let minDistance = Infinity;

    for (const key in WORLD_WAYPOINTS) {
      const node = WORLD_WAYPOINTS[key];
      const dist = pos.distanceTo(node.position);
      if (dist < minDistance) {
        minDistance = dist;
        closestNode = node;
      }
    }

    return closestNode;
  }

  /**
   * A* Pathfinding algorithm on the waypoint graph
   */
  public findPath(startWaypointId: string, targetWaypointId: string): THREE.Vector3[] {
    if (startWaypointId === targetWaypointId) {
      const targetPos = WORLD_WAYPOINTS[targetWaypointId]?.position;
      return targetPos ? [targetPos.clone()] : [];
    }

    const openSet: Set<string> = new Set([startWaypointId]);
    const cameFrom: Map<string, string> = new Map();

    const gScore: Map<string, number> = new Map();
    const fScore: Map<string, number> = new Map();

    for (const id in WORLD_WAYPOINTS) {
      gScore.set(id, Infinity);
      fScore.set(id, Infinity);
    }

    gScore.set(startWaypointId, 0);
    const startNode = WORLD_WAYPOINTS[startWaypointId];
    const targetNode = WORLD_WAYPOINTS[targetWaypointId];

    if (!startNode || !targetNode) return [];

    fScore.set(startWaypointId, startNode.position.distanceTo(targetNode.position));

    while (openSet.size > 0) {
      // Find node in openSet with lowest fScore
      let currentId: string | null = null;
      let lowestF = Infinity;

      for (const id of openSet) {
        const score = fScore.get(id) ?? Infinity;
        if (score < lowestF) {
          lowestF = score;
          currentId = id;
        }
      }

      if (!currentId) break;

      if (currentId === targetWaypointId) {
        // Reconstruct path
        const path: THREE.Vector3[] = [];
        let curr: string | undefined = currentId;
        while (curr) {
          const node = WORLD_WAYPOINTS[curr];
          if (node) path.unshift(node.position.clone());
          curr = cameFrom.get(curr);
        }
        return path;
      }

      openSet.delete(currentId);
      const currentNode = WORLD_WAYPOINTS[currentId];
      if (!currentNode) continue;

      for (const neighborId of currentNode.neighbors) {
        const neighborNode = WORLD_WAYPOINTS[neighborId];
        if (!neighborNode) continue;

        const tentativeG = (gScore.get(currentId) ?? Infinity) + currentNode.position.distanceTo(neighborNode.position);

        if (tentativeG < (gScore.get(neighborId) ?? Infinity)) {
          cameFrom.set(neighborId, currentId);
          gScore.set(neighborId, tentativeG);
          const h = neighborNode.position.distanceTo(targetNode.position);
          fScore.set(neighborId, tentativeG + h);
          openSet.add(neighborId);
        }
      }
    }

    // Direct fallback if graph disconnection
    return [targetNode.position.clone()];
  }
}

export const pathfinder = new Pathfinder();
