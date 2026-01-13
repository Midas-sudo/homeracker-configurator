import * as THREE from "three";

export class InputBindings {
  constructor(configurator) {
    this.configurator = configurator;
    this.setupKeyboard();
    this.setupMouse();
  }

  setupKeyboard() {
    document.addEventListener("keydown", (e) => {
      // Delete selected
      if (e.key === "Delete" || e.key === "Backspace") {
        this.configurator.deleteSelected();
      }
      
      // Camera presets
      if (e.key === "q") {
        this.configurator.camera.position.set(0, 0, 100);
        this.configurator.controls.target.set(0, 0, 0);
        this.configurator.controls.update();
      }
      if (e.key === "w") {
        this.configurator.camera.position.set(100, 0, 0);
        this.configurator.controls.target.set(0, 0, 0);
        this.configurator.controls.update();
      }
      if (e.key === "e") {
        this.configurator.camera.position.set(0, 100, 0);
        this.configurator.controls.target.set(0, 0, 0);
        this.configurator.controls.update();
      }
    });
  }

  setupMouse() {
    const renderer = this.configurator.renderer;
    
    // Click to select
    renderer.domElement.addEventListener("click", (event) => {
      this.configurator.selectionManager.handleClick(event);
    });

    // Scroll to move selected
    renderer.domElement.addEventListener("wheel", (event) => {
      const selected = this.configurator.selectionManager.selectedObject;
      const controls = this.configurator.controls;

      if (selected && !controls.enabled) {
        console.log("Scrolling to move selected object");
        event.preventDefault();
        
        const cameraDirection = new THREE.Vector3();
        this.configurator.camera.getWorldDirection(cameraDirection);
        cameraDirection.normalize();

        const delta = event.deltaY * 0.1;
        selected.position.addScaledVector(cameraDirection, delta);
      }
    });
  }
}