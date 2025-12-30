import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { STLExporter } from "three/addons/exporters/STLExporter.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { DragControls } from "three/addons/controls/DragControls.js";

const camInfo = document.createElement("div");
camInfo.classList.add("camera-info");
document.body.appendChild(camInfo);

class RackConfigurator {
  constructor() {
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.dragControls = null;

    this.models = [];
    this.loadedModels = new Map();
    this.selectedObject = null;

    this.rackUnits = 42; // Standard 42U rack height
    this.unitHeight = 1.75; // inches (converted to scene units)
    this.gridSize = 45;
    this.holeSpacing = 15;

    this.init();
    this.loadModelLibrary();
    this.setupEventListeners();
  }

  init() {
    // Scene setup
    const axes = new THREE.AxesHelper(100);
    axes.material.linewidth = 2;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x2d2d2d);

    this.scene.add(axes);

    // Camera
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.set(120, 120, 120);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth - 300, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    document.getElementById("viewer").appendChild(this.renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 15);
    directionalLight.castShadow = true;
    this.scene.add(directionalLight);

    // Grid helper
    const GRID_SQUARE_MM = this.gridSize;
    const GRID_DIVISIONS = 20; // number of squares
    const GRID_SIZE = GRID_SQUARE_MM * GRID_DIVISIONS;

    const gridHelper = new THREE.GridHelper(GRID_SIZE, GRID_DIVISIONS);
    this.scene.add(gridHelper);

    // Orbit controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.addEventListener("change", () => {
      const p = this.camera.position;

      camInfo.textContent =
        `Camera\nx: ${p.x.toFixed(1)}\n` + `y: ${p.y.toFixed(1)}\n` + `z: ${p.z.toFixed(1)}`;
    });

    // Axis gizmo
    //this.initAxisGizmo();

    // Start animation loop
    this.animate();

    // Handle window resize
    window.addEventListener("resize", () => this.onWindowResize());

    // if q is pressed set camera to front view
    window.addEventListener("keydown", (e) => {
      if (e.key === "q") {
        this.camera.position.set(0, 0, 100);
        this.controls.target.set(0, 0, 0);
        this.controls.update();
      }
      if (e.key === "w") {
        this.camera.position.set(100, 0, 0);
        this.controls.target.set(0, 0, 0);
        this.controls.update();
      }
      if (e.key === "e") {
        this.camera.position.set(0, 100, 0);
        this.controls.target.set(0, 0, 0);
        this.controls.update();
      }
    });
  }

  initAxisGizmo() {
    // Grid helper
    const GRID_SQUARE_MM = 1;
    const GRID_DIVISIONS = 20; // number of squares
    const GRID_SIZE = GRID_SQUARE_MM * GRID_DIVISIONS;
    // Gizmo scene
    this.gizmoScene = new THREE.Scene();

    // Gizmo camera (orthographic is best)
    const size = 2;
    this.gizmoCamera = new THREE.OrthographicCamera(-size, size, size, -size, 0.1, 10);
    this.gizmoCamera.position.set(3, 3, 3);
    this.gizmoCamera.lookAt(0, 0, 0);

    // Axis helper
    const axes = new THREE.AxesHelper(1.5);
    axes.material.linewidth = 2;

    const cameraDir = new THREE.Vector3();
    this.gizmoCamera.getWorldDirection(cameraDir);

    // compensate for parent (box) rotation
    const parentInv = new THREE.Quaternion(
      -0.2798481423331214,
      0.36470519963100084,
      0.11591689595929514,
      0.8804762392171496
    ).invert();
    axes.quaternion.copy(parentInv);
    this.gizmoAxis = axes;

    // Gizmo Group
    this.gizmoGroup = new THREE.Group();

    const box = new THREE.BoxHelper(axes, 0xffffff);
    this.gizmoGroup.add(axes);
    this.gizmoScene.add(this.gizmoGroup);

    // Axis labels
    const xLabel = makeLabel("X", "#ff0000");
    xLabel.position.set(1.6, 0, 0);

    const yLabel = makeLabel("Y", "#00ff00");
    yLabel.position.set(0, 1.6, 0);

    const zLabel = makeLabel("Z", "#0000ff");
    zLabel.position.set(0, 0, 1.6);

    this.gizmoScene.add(xLabel, yLabel, zLabel);

    // Optional: center sphere
    const center = new THREE.Mesh(
      new THREE.SphereGeometry(0.1),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );

    // 1,1,0 sphere
    center.position.set(1, 0, 0);

    this.gizmoScene.add(center);
  }

  async loadModelLibrary() {
    // Define available models from the Homeracker repository
    const modelLibrary = [
      {
        id: "rail_vertical",
        name: "Vertical Rail",
        category: "rails",
        url: "public/models/rails/vertical_rail.stl",
        rackUnits: 42,
        color: 0x888888,
      },
      {
        id: "rail_20h",
        name: "Rail (20 Hole)",
        category: "rails",
        url: "public/models/supports/support_20.stl",
        rackUnits: 1,
        color: 0x666666,
        anchorPattern: {
          spacing: [0, this.holeSpacing, 0],
          count: 20,
          type: "male",
        },
      },
      {
        id: "bracket_l",
        name: "L Bracket",
        category: "brackets",
        url: "public/models/brackets/l_bracket.stl",
        color: 0x4a90e2,
        anchorVectors: [
          {
            name: "+z_hole",
            position: new THREE.Vector3(0, 0, 15),
            type: "female",
          },
          {
            name: "-x_hole",
            position: new THREE.Vector3(-15, 0, 0),
            type: "female",
          },
          {
            name: "-z_hole",
            position: new THREE.Vector3(0, 0, -15),
            type: "female",
          },
          {
            name: "+x_hole",
            position: new THREE.Vector3(15, 0, 0),
            type: "female",
          },
        ],
      },
      {
        id: "bracket_t",
        name: "T Bracket",
        category: "brackets",
        url: "public/models/brackets/t_bracket.stl",
        color: 0xe24a4a,
        anchorVectors: [
          {
            name: "left_hole",
            position: new THREE.Vector3(0, 0, 0),
          },
          {
            name: "right_hole",
            position: new THREE.Vector3(0, 0, 0),
          },
        ],
      },
      {
        id: "connector_3-3",
        name: "Connector 3D 3Directions",
        category: "Connectors",
        url: "public/models/connectors/connector_3-3.stl",
        color: 0xe2a84a,
        anchorVectors: [
          {
            name: "+z_hole",
            position: new THREE.Vector3(0, 0, 15),
            type: "female",
          },
          {
            name: "+x_hole",
            position: new THREE.Vector3(15, 0, 0),
            type: "female",
          },
          {
            name: "+y_hole",
            position: new THREE.Vector3(0, 15, 0),
            type: "female",
          },
        ],
      },
    ];

    // Populate sidebar
    const libraryEl = document.getElementById("library");
    const categories = {};

    modelLibrary.forEach((model) => {
      if (!categories[model.category]) {
        categories[model.category] = [];
      }
      categories[model.category].push(model);
    });

    for (const [category, models] of Object.entries(categories)) {
      const categoryEl = document.createElement("div");
      categoryEl.className = "category";

      const title = document.createElement("h3");
      title.textContent = category.toUpperCase();
      categoryEl.appendChild(title);

      models.forEach((model) => {
        const item = document.createElement("div");
        item.className = "model-item";
        item.textContent = model.name;
        item.dataset.modelId = model.id;
        item.draggable = true;

        item.addEventListener("dragstart", (e) => {
          e.dataTransfer.setData("model", JSON.stringify(model));
        });

        categoryEl.appendChild(item);
      });

      libraryEl.appendChild(categoryEl);
    }

    // Handle drop in viewer
    const viewer = document.getElementById("viewer");
    viewer.addEventListener("dragover", (e) => e.preventDefault());
    viewer.addEventListener("drop", (e) => {
      e.preventDefault();
      const modelData = JSON.parse(e.dataTransfer.getData("model"));
      this.addModelToScene(modelData);
    });
  }

  attachAnchors(mesh, anchorDefs = [], anchorPattern = null) {
    const anchors = [];

    anchorDefs.forEach((def) => {
      console.log("Attaching anchor:", def);
      const anchor = new THREE.Object3D();

      anchor.position.copy(def.position);
      const dir = def.direction ?? new THREE.Vector3(0, 0, 1);

      anchor.userData = {
        name: def.name ?? "anchor",
        direction: dir.clone().normalize(),
        type: def.type ?? "generic",
      };

      this.debugAnchor(anchor, 0x00ff00);
      mesh.add(anchor);
      anchors.push(anchor);
    });

    if (anchorPattern) {
      const patternAnchors = this.anchorCalculator(anchorPattern);

      console.log("Attaching pattern anchors:", patternAnchors);
      patternAnchors.forEach((patAnchor, index) => {
        console.log("Attaching pattern anchor:", patAnchor);
        const anchor = new THREE.Object3D();

        anchor.position.copy(patAnchor);
        anchor.userData = {
          name: `pattern_anchor_${index}`,
          direction: new THREE.Vector3(0, 0, 1),
          type: anchorPattern.type || "generic",
        };
        this.debugAnchor(anchor, 0x0000ff);

        mesh.add(anchor);
        anchors.push(anchor);
      });
    }

    return anchors;
  }

  debugAnchor(anchor, color = 0xff0000) {
    const geo = new THREE.SphereGeometry(0.1);
    const mat = new THREE.MeshBasicMaterial({ color });
    const sphere = new THREE.Mesh(geo, mat);
    anchor.add(sphere);
  }

  anchorCalculator(anchorPattern) {
    if (!anchorPattern) return [];

    const anchors = [];
    const spacing = new THREE.Vector3(
      anchorPattern.spacing[0],
      anchorPattern.spacing[1],
      anchorPattern.spacing[2]
    );
    const count = anchorPattern.count || 1;

    if (count % 2 === 0) {
      for (let i = 0; i < count / 2; i++) {
        const pos1 = spacing.clone().multiplyScalar(i + 0.5);
        const pos2 = spacing.clone().multiplyScalar(-i - 0.5);
        anchors.push(new THREE.Object3D().position.copy(pos1));
        anchors.push(new THREE.Object3D().position.copy(pos2));
      }
    } else {
      anchors.push(new THREE.Object3D().position.set(0, 0, 0));
      for (let i = 1; i <= Math.floor(count / 2); i++) {
        const pos1 = spacing.clone().multiplyScalar(i);
        const pos2 = spacing.clone().multiplyScalar(-i);
        anchors.push(new THREE.Object3D().position.copy(pos1));
        anchors.push(new THREE.Object3D().position.copy(pos2));
      }
    }
    return anchors;
  }

  async addModelToScene(modelData) {
    try {
      let mesh;

      // Try to load STL, fallback to primitive geometry
      if (modelData.url) {
        const loader = new STLLoader();
        mesh = await new Promise((resolve, reject) => {
          loader.load(
            modelData.url,
            (geometry) => {
              // Ensure normals for proper shading
              if (geometry && geometry.isBufferGeometry && !geometry.attributes.normal) {
                geometry.computeVertexNormals();
              }
              console.log("Loaded STL geometry:", geometry);
              // Center geometry so positioning is more intuitive
              // if (geometry && geometry.center) {
              //   geometry.center();
              // }

              const material = new THREE.MeshStandardMaterial({
                color: modelData.color || 0x888888,
                metalness: 0.3,
                roughness: 0.7,
              });

              const stlMesh = new THREE.Mesh(geometry, material);

              stlMesh.userData.anchors = this.attachAnchors(
                stlMesh,
                modelData.anchorVectors || [],
                modelData.anchorPattern || null
              );

              resolve(stlMesh);

              // const box = new THREE.BoxHelper(stlMesh, 0xffff00);
              // this.scene.add(box);

              console.log(geometry);
              console.log(stlMesh);
            },
            undefined,
            (error) => {
              console.warn("Failed to load STL, using primitive:", error);
              // Fallback to primitive geometry
              const geometry = new THREE.BoxGeometry(2, modelData.rackUnits * this.unitHeight, 0.5);
              const material = new THREE.MeshStandardMaterial({
                color: modelData.color || 0x888888,
                metalness: 0.3,
                roughness: 0.7,
              });
              resolve(new THREE.Mesh(geometry, material));
            }
          );
        });
      } else {
        // Create primitive geometry
        const geometry = new THREE.BoxGeometry(2, modelData.rackUnits * this.unitHeight, 0.5);
        const material = new THREE.MeshStandardMaterial({
          color: modelData.color || 0x888888,
          metalness: 0.3,
          roughness: 0.7,
        });
        mesh = new THREE.Mesh(geometry, material);
      }

      mesh.position.set(0, 0, 0);
      mesh.userData = { ...mesh.userData, ...modelData, rackUnits: modelData.rackUnits || 1 };
      console.log("Added model to scene:", mesh);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      this.scene.add(mesh);
      this.models.push(mesh);

      // Update drag controls
      this.updateDragControls();

      return mesh;
    } catch (error) {
      console.error("Error adding model:", error);
    }
  }

  updateDragControls() {
    if (this.dragControls) {
      this.dragControls.dispose();
    }

    this.dragControls = new DragControls(this.models, this.camera, this.renderer.domElement);

    this.dragControls.addEventListener("dragstart", (e) => {
      this.controls.enabled = false;
    });

    this.dragControls.addEventListener("dragend", (e) => {
      this.controls.enabled = true;

      const dragged = e.object;
      console.log("Dragged", dragged);

      const snapInfo = dragged.userData.snapInfo;
      if (!snapInfo) return;

      const bestSnap = snapInfo;
      snapToAnchor(bestSnap.source, bestSnap.target, dragged);
    });

    this.dragControls.addEventListener("drag", (event) => {
      const dragged = event.object;
      const activeAnchors = dragged.userData.anchors ?? [];

      let bestSnap = null;

      for (const other of this.models) {
        if (other === dragged) continue;

        const passiveAnchors = other.userData.anchors ?? [];
        const snap = findClosestAnchor(activeAnchors, passiveAnchors);

        if (snap) {
          bestSnap = snap;
          break;
        }
      }
      event.object.userData.snapInfo = bestSnap;
    });
  }

  setupEventListeners() {
    // Reset view
    document.getElementById("resetView").addEventListener("click", () => {
      this.camera.position.set(10, 10, 10);
      this.controls.reset();
    });

    // Save configuration
    document.getElementById("saveConfig").addEventListener("click", () => {
      this.saveConfiguration();
    });

    // Export STL
    document.getElementById("exportSTL").addEventListener("click", () => {
      this.exportAsSTL();
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if (e.key === "Delete" || e.key === "Backspace") {
        this.deleteSelected();
      }
    });

    // Click to select
    this.renderer.domElement.addEventListener("click", (event) => {
      this.handleClick(event);
    });

    // Rotate Z
    document.getElementById("rotateZ").addEventListener("click", () => {
      if (this.selectedObject) {
        this.selectedObject.rotation.z += Math.PI / 2;
      }
    });

    // Rotate Y
    document.getElementById("rotateY").addEventListener("click", () => {
      if (this.selectedObject) {
        this.selectedObject.rotation.y += Math.PI / 2;
      }
    });

    // Rotate X
    document.getElementById("rotateX").addEventListener("click", () => {
      if (this.selectedObject) {
        this.selectedObject.rotation.x += Math.PI / 2;
      }
    });

    // Scroll to move
    this.renderer.domElement.addEventListener("wheel", (event) => {
      if (this.selectedObject && this.controls.enabled == false) {
        event.preventDefault();

        // Move in direction of camera vector
        const cameraDirection = new THREE.Vector3();
        this.camera.getWorldDirection(cameraDirection);
        //cameraDirection.y = 0; // Ignore vertical movement
        cameraDirection.normalize();

        const delta = event.deltaY * 0.1;
        this.selectedObject.position.addScaledVector(cameraDirection, delta);
      }
    });
  }

  handleClick(event) {
    const mouse = new THREE.Vector2();
    const rect = this.renderer.domElement.getBoundingClientRect();

    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, this.camera);

    const intersects = raycaster.intersectObjects(this.models);

    if (intersects.length > 0) {
      this.selectObject(intersects[0].object);
    } else {
      this.selectObject(null);
    }
  }

  selectObject(object) {
    // Remove highlight from previous selection
    if (this.selectedObject) {
      this.selectedObject.material.emissive.setHex(
        this.selectedObject.userData.originalEmissive || 0x000000
      );
    }

    this.selectedObject = object;

    if (object) {
      // Store original emissive color
      if (!object.userData.originalEmissive) {
        object.userData.originalEmissive = object.material.emissive.getHex();
      }

      // Highlight selected object
      object.material.emissive.setHex(0x444444);
    }
  }

  deleteSelected() {
    if (this.selectedObject) {
      const index = this.models.indexOf(this.selectedObject);
      if (index > -1) {
        this.models.splice(index, 1);
        this.scene.remove(this.selectedObject);
        this.updateDragControls();
        this.selectedObject = null;
      }
    }
  }

  saveConfiguration() {
    const config = {
      models: this.models.map((model) => ({
        type: model.userData.id,
        position: model.position.toArray(),
        rotation: model.rotation.toArray(),
        rackUnits: model.userData.rackUnits,
      })),
      timestamp: new Date().toISOString(),
    };

    // Save to localStorage or send to server
    localStorage.setItem("rackConfig", JSON.stringify(config));

    // Download as JSON file
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rack-config-${new Date().getTime()}.json`;
    a.click();
    URL.revokeObjectURL(url);

    alert("Configuration saved!");
  }

  exportAsSTL() {
    const exporter = new STLExporter();
    const mergedScene = new THREE.Group();

    // Clone all models into a single group
    this.models.forEach((model) => {
      mergedScene.add(model.clone());
    });

    const stlString = exporter.parse(mergedScene);
    const blob = new Blob([stlString], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rack-assembly.stl";
    a.click();
    URL.revokeObjectURL(url);
  }

  onWindowResize() {
    const viewer = document.getElementById("viewer");
    this.camera.aspect = viewer.clientWidth / viewer.clientHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(viewer.clientWidth, viewer.clientHeight);
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    this.controls.update();

    const width = this.renderer.domElement.width;
    const height = this.renderer.domElement.height;

    // 1️⃣ Render MAIN scene (full viewport)
    this.renderer.setScissorTest(false);
    this.renderer.setViewport(0, 0, width, height);
    this.renderer.render(this.scene, this.camera);

    // 2️⃣ Sync gizmo rotation
    // const q = this.camera.quaternion.clone();
    // console.log(q);
    //
    // this.gizmoGroup.quaternion.copy(new THREE.Quaternion(q.x, q.y, q.z, q.w)).normalize();
    // // 3️⃣ Render GIZMO (corner)
    // const size = 120;
    // const margin = 10;
    //
    // this.renderer.clearDepth(); // critical
    // this.renderer.setScissorTest(true);
    // this.renderer.setScissor(width - size - margin, margin, size, size);
    // this.renderer.setViewport(width - size - margin, margin, size, size);
    //
    // this.renderer.render(this.gizmoScene, this.gizmoCamera);
    // this.renderer.setScissorTest(false);
  }
}

// Initialize app when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  new RackConfigurator();
});

function makeLabel(text, color) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;

  const ctx = canvas.getContext("2d");
  ctx.fillStyle = color;
  ctx.font = "48px sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 64, 64);

  const texture = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }));
  sprite.scale.set(1.5, 1.5, 1.5);

  return sprite;
}

function getWorldAnchorPosition(anchor) {
  return anchor.getWorldPosition(new THREE.Vector3());
}

function snapToAnchor(sourceAnchor, targetAnchor, sourceMesh) {
  const sourcePos = getWorldAnchorPosition(sourceAnchor);
  const targetPos = getWorldAnchorPosition(targetAnchor);

  const delta = targetPos.sub(sourcePos);
  sourceMesh.position.add(delta);
}

const SNAP_DISTANCE = 10.0; // mm-scale, adjust

function areCompatible(a, b) {
  if (a === b) return false;
  if (a.userData.type === "generic") return true;
  return a.userData.type !== b.userData.type;
}

function findClosestAnchor(activeAnchors, passiveAnchors) {
  let best = null;
  let minDist = Infinity;

  for (const a of activeAnchors) {
    for (const b of passiveAnchors) {
      if (!areCompatible(a, b)) continue;

      const d = getWorldAnchorPosition(a).distanceTo(getWorldAnchorPosition(b));

      if (d < SNAP_DISTANCE && d < minDist) {
        minDist = d;
        best = { source: a, target: b };
      }
    }
  }

  return best;
}
