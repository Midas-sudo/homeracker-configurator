import { STLExporter } from "three/addons/exporters/STLExporter.js";

export class STLExport {
  export(models) {
    const exporter = new STLExporter();
    const mergedScene = new THREE.Group();

    // Clone all models into a single group
    models.forEach((model) => {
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
}