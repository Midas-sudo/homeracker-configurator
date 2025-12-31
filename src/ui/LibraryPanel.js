export class LibraryPanel {
  constructor(configurator) {
    this.configurator = configurator;
    this.modelLibrary = configurator.modelLibrary;
  }

  setup() {
    const libraryEl = document.getElementById("library");
    const categories = this.modelLibrary.getCategories();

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
      this.configurator.addModelToScene(modelData);
    });
  }
}