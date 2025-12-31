import * as THREE from "three";

export class SceneManager {
  constructor() {
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.gridSize = 45;
    
    this.init();
  }

  init() {
    // Scene setup
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x2d2d2d);

    // Axes helper
    const axes = new THREE.AxesHelper(100);
    axes.material.linewidth = 2;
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
    const viewer = document.getElementById("viewer");
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(viewer.clientWidth, viewer.clientHeight);
    this.renderer.shadowMap.enabled = true;
    viewer.appendChild(this.renderer.domElement);

    // Lighting
    this.setupLighting();

    // Grid helper
    this.setupGrid();

    // Handle window resize
    window.addEventListener("resize", () => this.onWindowResize());
  }

  setupLighting() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 15);
    directionalLight.castShadow = true;
    this.scene.add(directionalLight);
  }

  setupGrid() {
    const GRID_SQUARE_MM = this.gridSize;
    const GRID_DIVISIONS = 20;
    const GRID_SIZE = GRID_SQUARE_MM * GRID_DIVISIONS;

    const gridHelper = new THREE.GridHelper(GRID_SIZE, GRID_DIVISIONS);
    this.scene.add(gridHelper);
  }

  onWindowResize() {
    const viewer = document.getElementById("viewer");
    this.camera.aspect = viewer.clientWidth / viewer.clientHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(viewer.clientWidth, viewer.clientHeight);
  }
}