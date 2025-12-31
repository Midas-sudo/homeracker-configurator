import * as THREE from "three";

export class SelectionManager {
    constructor(sceneManager, models) {
        this.sceneManager = sceneManager;
        this.models = models;
        this.selectedObject = null;
        this.raycaster = new THREE.Raycaster();
    }

    handleClick(event) {
        const mouse = new THREE.Vector2();
        const rect = this.sceneManager.renderer.domElement.getBoundingClientRect();

        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        this.raycaster.setFromCamera(mouse, this.sceneManager.camera);
        const intersects = this.raycaster.intersectObjects(this.models);

        if (intersects.length > 0) {
            this.selectObject(intersects[0].object);
        } else {
            this.selectObject(null);
        }

        return this.selectedObject;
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

        return this.selectedObject;
    }

    deleteSelected() {
        if (this.selectedObject) {
            const index = this.models.indexOf(this.selectedObject);
            if (index > -1) {
                this.models.splice(index, 1);
                this.sceneManager.scene.remove(this.selectedObject);
                this.selectedObject = null;
                return true;
            }
        }
        return false;
    }

    rotateSelected(axis, angle = Math.PI / 2) {
        if (this.selectedObject) {

            switch (axis) {
                case 'x':
                    this.selectedObject.rotation.x += angle;
                    break;
                case 'y':
                    this.selectedObject.rotation.y += angle;
                    break;
                case 'z':
                    this.selectedObject.rotation.z += angle;
                    break;
            }
            console.log(this.selectedObject.rotation);
            return true;
        }
        return false;
    }
}