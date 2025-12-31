export class Toolbar {
    constructor(configurator) {
        this.configurator = configurator;
    }

    setup() {
        // Reset view
        document.getElementById("resetView").addEventListener("click", () => {
            this.configurator.camera.position.set(10, 10, 10);
            this.configurator.controls.reset();
        });

        // Save configuration
        document.getElementById("saveConfig").addEventListener("click", () => {
            this.configurator.saveConfiguration();
        });

        // Export STL
        document.getElementById("exportSTL").addEventListener("click", () => {
            this.configurator.exportAsSTL();
        });

        document.getElementById("rotateZ").addEventListener("click", () => {
            if (this.configurator.selectionManager.selectedObject) {
                this.configurator.selectionManager.selectedObject.rotation.z += Math.PI / 2;
            }
        });

        // Rotate Y
        document.getElementById("rotateY").addEventListener("click", () => {
            if (this.configurator.selectionManager.selectedObject) {
                this.configurator.selectionManager.selectedObject.rotation.y += Math.PI / 2;
            }
        });

        // Rotate X
        document.getElementById("rotateX").addEventListener("click", () => {
            if (this.configurator.selectionManager.selectedObject) {
                this.configurator.selectionManager.selectedObject.rotation.x += Math.PI / 2;
            }
        });

        // Rotation buttons
        document.getElementById("rotateZ").addEventListener("click", () => {
            this.configurator.selectionManager.rotateSelected('z');
        });

        document.getElementById("rotateY").addEventListener("click", () => {
            this.configurator.selectionManager.rotateSelected('y');
        });

        document.getElementById("rotateX").addEventListener("click", () => {
            this.configurator.selectionManager.rotateSelected('x');
        });
    }
}