import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { DragControls } from "three/addons/controls/DragControls.js";
import { AnchorSystem } from "../models/AnchorSystem.js";

export class ControlsManager {
  constructor(camera, renderer) {
    this.camera = camera;
    this.renderer = renderer;
    this.models = [];
    this.dragControls = null;
    this.anchorSystem = new AnchorSystem();

    this.init();
  }

  init() {
    // Orbit controls
    this.orbitControls = new OrbitControls(this.camera, this.renderer.domElement);
    this.orbitControls.enableDamping = true;

    const x_coord = document.getElementById("x-coordinate");
    const y_coord = document.getElementById("y-coordinate");
    const z_coord = document.getElementById("z-coordinate");

    this.orbitControls.addEventListener("change", () => {
      const pos = this.camera.position;
      x_coord.textContent = pos.x.toFixed(2);
      y_coord.textContent = pos.y.toFixed(2);
      z_coord.textContent = pos.z.toFixed(2);
    });
  }

  setModels(models) {
    this.models = models;
    this.updateDragControls();
  }

  updateDragControls() {
    if (this.dragControls) {
      this.dragControls.dispose();
    }

    this.dragControls = new DragControls(this.models, this.camera, this.renderer.domElement);

    this.dragControls.addEventListener("dragstart", (e) => {
      this.orbitControls.enabled = false;
    });

    this.dragControls.addEventListener("dragend", (e) => {
      this.orbitControls.enabled = true;
      this.handleDragEnd(e.object);
    });

    this.dragControls.addEventListener("drag", (event) => {
      this.handleDrag(event.object);
    });
  }

  handleDragEnd(dragged) {
    const snapInfo = dragged.userData.snapInfo;
    if (!snapInfo) return;

    this.anchorSystem.snapToAnchor(snapInfo.source, snapInfo.target, dragged);
  }

  handleDrag(dragged) {
    const activeAnchors = dragged.userData.anchors ?? [];
    let bestSnap = null;

    for (const other of this.models) {
      if (other === dragged) continue;

      const passiveAnchors = other.userData.anchors ?? [];
      const snap = this.anchorSystem.findClosestAnchor(activeAnchors, passiveAnchors);

      if (snap) {
        bestSnap = snap;
        break;
      }
    }
    dragged.userData.snapInfo = bestSnap;
  }
}
