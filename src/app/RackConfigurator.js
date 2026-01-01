import { SceneManager } from '../core/SceneManager.js';
import { ControlsManager } from '../core/ControlsManager.js';
import { AnimationLoop } from '../core/AnimationLoop.js';
import { ModelLibrary } from '../models/ModelLibrary.js';
import { ModelLoader } from '../models/ModelLoader.js';
import { AnchorSystem } from '../models/AnchorSystem.js';
import { SelectionManager } from '../interaction/SelectionManager.js';
import { InputBindings } from '../interaction/InputBindings.js';
import { LibraryPanel } from '../ui/LibraryPanel.js';
import { Toolbar } from '../ui/Toolbar.js';
import { STLExport } from '../export/STLExport.js';
import { SaveConfig } from '../export/SaveConfig.js';

import { OpenscadSystem } from '../openscad/OpenscadSystem.js';

export class RackConfigurator {
  constructor() {
    // Openscad support
    this.openscadSystem = new OpenscadSystem();

    // Core systems
    this.sceneManager = new SceneManager();
    this.controlsManager = new ControlsManager(this.sceneManager.camera, this.sceneManager.renderer);
    this.animationLoop = new AnimationLoop(this.sceneManager, this.controlsManager);

    // Models and interaction
    this.modelLibrary = new ModelLibrary();
    this.modelLoader = new ModelLoader(this.sceneManager, this.openscadSystem);
    this.anchorSystem = new AnchorSystem();
    this.selectionManager = new SelectionManager(this.sceneManager, this.modelLoader.models);

    // UI components
    this.libraryPanel = new LibraryPanel(this);
    this.toolbar = new Toolbar(this);

    // Export systems
    this.stlExport = new STLExport();
    this.saveConfig = new SaveConfig();

    // State
    this.models = this.modelLoader.models;
    this.selectedObject = null;

    // Constants
    this.rackUnits = 42;
    this.unitHeight = 1.75;
    this.gridSize = 45;
    this.holeSpacing = 15;

    this.init();
  }

  init() {
    // Setup Openscad system
    //this.openscadSystem.setup();

    // Setup UI
    this.libraryPanel.setup();
    this.toolbar.setup();

    // Setup controls with models reference
    this.controlsManager.setModels(this.models);

    // Setup input bindings
    this.inputBindings = new InputBindings(this);

    // Start animation
    this.animationLoop.start();
  }

  async addModelToScene(modelData) {
    const mesh = await this.modelLoader.loadModel(modelData);
    if (mesh) {
      // Attach anchors if specified
      if (modelData.anchorVectors || modelData.anchorPattern) {
        mesh.userData.anchors = this.anchorSystem.attachAnchors(
          mesh,
          modelData.anchorVectors || [],
          modelData.anchorPattern || null
        );
      }

      console.log("Model added to scene:", mesh);

        // Update controls
      this.controlsManager.updateDragControls(this.models);
      return mesh;
    }
  }

  deleteSelected() {
    this.selectionManager.deleteSelected();
    this.controlsManager.updateDragControls(this.models);
  }

  exportAsSTL() {
    this.stlExport.export(this.models);
  }

  saveConfiguration() {
    this.saveConfig.save(this.models);
  }

  // Convenience getters
  get scene() {
    return this.sceneManager.scene;
  }

  get camera() {
    return this.sceneManager.camera;
  }

  get renderer() {
    return this.sceneManager.renderer;
  }

  get controls() {
    return this.controlsManager.orbitControls;
  }
}