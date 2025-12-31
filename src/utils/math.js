import * as THREE from "three";

export function vector3FromArray(arr) {
  return new THREE.Vector3(arr[0], arr[1], arr[2]);
}

export function quaternionFromArray(arr) {
  return new THREE.Quaternion(arr[0], arr[1], arr[2], arr[3]);
}

export function roundToGrid(position, gridSize) {
  return new THREE.Vector3(
    Math.round(position.x / gridSize) * gridSize,
    Math.round(position.y / gridSize) * gridSize,
    Math.round(position.z / gridSize) * gridSize
  );
}