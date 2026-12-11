import { DynamicSceneMeshes, MeshData } from './models/meshBuilder';

export interface SceneOverride {
  id: string;
  staticMesh: MeshData;
  dynamicScene: DynamicSceneMeshes;
}

let activeOverride: SceneOverride | null = null;

export function setSceneOverride(override: SceneOverride | null): void {
  activeOverride = override;
}

export function getSceneOverride(): SceneOverride | null {
  return activeOverride;
}
