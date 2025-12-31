export class AnimationLoop {
  constructor(sceneManager, controlsManager) {
    this.sceneManager = sceneManager;
    this.controlsManager = controlsManager;
    this.isAnimating = false;
  }

  start() {
    if (!this.isAnimating) {
      this.isAnimating = true;
      this.animate();
    }
  }

  stop() {
    this.isAnimating = false;
  }

  animate() {
    if (!this.isAnimating) return;

    requestAnimationFrame(() => this.animate());
    this.controlsManager.orbitControls.update();
    this.sceneManager.renderer.render(this.sceneManager.scene, this.sceneManager.camera);
  }
}