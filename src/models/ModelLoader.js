import * as THREE from "three";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { loadSTL, listSTLs } from "../storage/db.js";

export class ModelLoader {
  constructor(sceneManager, openscadSystem) {
    this.sceneManager = sceneManager;
    this.openscadSystem = openscadSystem;
    this.models = [];
    this.loadedModels = new Map();
  }

  async loadModel(modelData) {
    try {
      let mesh;

      if (modelData.url) {
        mesh = await this.loadSTL(modelData);
      } else if (modelData.modelFunction) {
        mesh = await this.buildDynamicModel(modelData);
      } else {
        mesh = this.createPrimitive(modelData);
      }

      mesh.position.set(0, 0, 0);
      mesh.userData = { ...mesh.userData, ...modelData, rackUnits: modelData.rackUnits || 1 };
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      this.sceneManager.scene.add(mesh);
      this.models.push(mesh);
      this.loadedModels.set(modelData.id, mesh);

      return mesh;
    } catch (error) {
      console.error("Error loading model:", error);
      return null;
    }
  }

  async loadSTL(modelData) {
    // const stlData = await loadSTL("rack-v1");
    // const loader = new STLLoader();
    // let geometry = loader.parse(stlData.buffer)

    return new Promise((resolve, reject) => {
      const loader = new STLLoader();
      loader.load(
        modelData.url,
        (geometry) => {
          if (geometry && geometry.isBufferGeometry && !geometry.attributes.normal) {
            geometry.computeVertexNormals();
          }

          // if (geometry && geometry.center) {
          //   geometry.center();
          // }

          const material = new THREE.MeshStandardMaterial({
            color: modelData.color || 0x888888,
            metalness: 0.3,
            roughness: 0.7,
          });

          resolve(new THREE.Mesh(geometry, material));
        },
        undefined,
        (error) => {
          console.warn("Failed to load STL, using primitive:", error);
          resolve(this.createPrimitive(modelData));
        }
      );
    });
  }

  createPrimitive(modelData) {
    const geometry = new THREE.BoxGeometry(2, (modelData.rackUnits || 1) * 1.75, 0.5);
    const material = new THREE.MeshStandardMaterial({
      color: modelData.color || 0x888888,
      metalness: 0.3,
      roughness: 0.7,
    });
    return new THREE.Mesh(geometry, material);
  }

  async buildDynamicModel(modelData) {
    return new Promise(
      async (resolve, reject) => {
        let modelName = modelData.name || "dynamic-model";
        for (const [key, value] of Object.entries(modelData.options || {})) {
          console.log("Option:", key, value);
          modelName += `_${key}-${value}`;
        }
        modelData.modelName = modelName;

        const loader = new STLLoader();
        let stlData;

        const builtModels = await listSTLs();

        if (builtModels.includes(modelName)) {
          stlData = await loadSTL(modelName);
        } else {
          // Load animation
          document.getElementById("loadingModal").style.display = "flex";
          stlData = await this.openscadSystem.generateSTLFromSCAD(
            modelName,
            modelData.modelFunction
          );
          // Hide animation
          document.getElementById("loadingModal").style.display = "none";
        }

        const geometry = loader.parse(stlData.buffer);
        if (geometry && geometry.isBufferGeometry && !geometry.attributes.normal) {
          geometry.computeVertexNormals();
        }
        const material = new THREE.MeshStandardMaterial({
          color: modelData.color || 0x888888,
          metalness: 0.3,
          roughness: 0.7,
        });

        resolve(new THREE.Mesh(geometry, material));
      },
      undefined,
      (error) => {
        console.warn("Failed to load STL, using primitive:", error);
        resolve(this.createPrimitive(modelData));
      }
    );
  }
}
