export class SaveConfig {
  save(models) {
    const config = {
      models: models.map((model) => ({
        type: model.userData.id,
        position: [model.position.x, model.position.y, model.position.z],
        rotation: [model.rotation.x, model.rotation.y, model.rotation.z, model.rotation.order],
        rackUnits: model.userData.rackUnits,
      })),
      timestamp: new Date().toISOString(),
    };

    // Save to localStorage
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

  load() {
    const saved = localStorage.getItem("rackConfig");
    if (saved) {
      return JSON.parse(saved);
    }
    return null;
  }
}