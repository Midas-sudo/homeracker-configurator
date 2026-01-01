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

      if (category === "dynamic_rails") {
        const supportConfigBox = document.createElement("div");
        supportConfigBox.className = "model-config-item";

        const sizeLabel = document.createElement("label");
        sizeLabel.textContent = "Select Size (U): ";
        supportConfigBox.appendChild(sizeLabel);

        const sizeInput = document.createElement("input");
        sizeInput.type = "number";
        sizeInput.min = "1";
        sizeInput.value = "1";
        supportConfigBox.appendChild(sizeInput);

        const xHolesCheckboxDiv = document.createElement("div");
        xHolesCheckboxDiv.className = "model-config-checkbox";
        const xHolesCheckboxLabel = document.createElement("label");
        xHolesCheckboxLabel.textContent = "Include X Holes  ";
        xHolesCheckboxDiv.appendChild(xHolesCheckboxLabel);
        const extraInfo = document.createElement("i");
        extraInfo.className = "fa fa-info-circle";
        extraInfo.title = "X Holes provide additional mounting options for accessories.";
        xHolesCheckboxLabel.appendChild(extraInfo);
        const xHolesInput = document.createElement("input");
        xHolesInput.type = "checkbox";
        xHolesInput.checked = false;
        xHolesCheckboxDiv.appendChild(xHolesInput);

        supportConfigBox.appendChild(xHolesCheckboxDiv);

        const item = document.createElement("div");
        item.className = "model-item";
        item.textContent = "Drag to add Support";
        item.draggable = true;

        supportConfigBox.appendChild(item);
        categoryEl.appendChild(supportConfigBox);

        item.addEventListener("dragstart", (e) => {
          const modelFunction = `support(${sizeInput.value}, ${xHolesInput.checked});`;
          models[0].anchorPattern.size = parseInt(sizeInput.value);
          const options = {
            size: parseInt(sizeInput.value),
            xHoles: xHolesInput.checked,
          }
          const model = { ...models[0], modelFunction: modelFunction, options: options };
          e.dataTransfer.setData("model", JSON.stringify(model));
        });
      } else {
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
      }

      libraryEl.appendChild(categoryEl);
    }

    // Handle drop in viewer
    const viewer = document.getElementById("viewer");
    viewer.addEventListener("dragover", (e) => e.preventDefault());
    viewer.addEventListener("drop", (e) => {
      console.log(JSON.parse(e.dataTransfer.getData("model")));
      e.preventDefault();
      const modelData = JSON.parse(e.dataTransfer.getData("model"));
      this.configurator.addModelToScene(modelData);
    });
  }
}