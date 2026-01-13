export class LibraryPanel {
  constructor(configurator) {
    this.configurator = configurator;
    this.modelLibrary = configurator.modelLibrary;
  }

  setup() {
    // const libraryEl = document.getElementById("library");
    // const categories = this.modelLibrary.getCategories();
    //
    // for (const [category, models] of Object.entries(categories)) {
    //   const categoryEl = document.createElement("div");
    //   categoryEl.className = "category";
    //
    //   const title = document.createElement("h3");
    //   title.textContent = category.toUpperCase();
    //   categoryEl.appendChild(title);
    //
    //   if (category === "dynamic_supports") {
    // const supportConfigBox = document.createElement("div");
    // supportConfigBox.className = "model-config-item";
    //
    // const sizeLabel = document.createElement("label");
    // sizeLabel.textContent = "Select Size (U): ";
    // supportConfigBox.appendChild(sizeLabel);
    //
    // const sizeInput = document.createElement("input");
    // sizeInput.type = "number";
    // sizeInput.min = "1";
    // sizeInput.value = "1";
    // supportConfigBox.appendChild(sizeInput);
    //
    // const xHolesCheckboxDiv = document.createElement("div");
    // xHolesCheckboxDiv.className = "model-config-checkbox";
    // const xHolesCheckboxLabel = document.createElement("label");
    // xHolesCheckboxLabel.textContent = "Include X Holes  ";
    // xHolesCheckboxDiv.appendChild(xHolesCheckboxLabel);
    // const extraInfo = document.createElement("i");
    // extraInfo.className = "fa fa-info-circle";
    // extraInfo.title = "X Holes provide additional mounting options for accessories.";
    // xHolesCheckboxLabel.appendChild(extraInfo);
    // const xHolesInput = document.createElement("input");
    // xHolesInput.type = "checkbox";
    // xHolesInput.checked = false;
    // xHolesCheckboxDiv.appendChild(xHolesInput);
    //
    // supportConfigBox.appendChild(xHolesCheckboxDiv);
    //
    // const item = document.createElement("div");
    // item.className = "model-item";
    // item.textContent = "Drag to add Support";
    // item.draggable = true;
    // item.id = "support-item";
    //
    // supportConfigBox.appendChild(item);
    // categoryEl.appendChild(supportConfigBox);
    //
    // item.addEventListener("dragstart", (e) => {
    //   const modelFunction = `support(${sizeInput.value}, ${xHolesInput.checked});`;
    //   models[0].anchorPattern.size = parseInt(sizeInput.value);
    //   const options = {
    //     size: parseInt(sizeInput.value),
    //     xHoles: xHolesInput.checked,
    //   };
    //   const model = { ...models[0], modelFunction: modelFunction, options: options };
    //   e.dataTransfer.setData("model", JSON.stringify(model));
    // });
    //   } else if (category === "dynamic_connectors") {
    // const connectorsConfigBox = document.createElement("div");
    // connectorsConfigBox.className = "model-config-item";
    //
    // const directionsLabel = document.createElement("label");
    // directionsLabel.textContent = "Select Directions: ";
    // connectorsConfigBox.appendChild(directionsLabel);
    //
    // const cubeScene = this.createCubeScene("80px");
    // connectorsConfigBox.appendChild(cubeScene);
    //
    // const PullThroughCheckboxDiv = document.createElement("div");
    // PullThroughCheckboxDiv.className = "model-config-checkbox-multiple";
    // const PullThroughCheckboxLabel = document.createElement("label");
    // PullThroughCheckboxLabel.textContent = "Enable Pull-Through: ";
    // PullThroughCheckboxDiv.appendChild(PullThroughCheckboxLabel);
    // const extraInfo = document.createElement("i");
    // extraInfo.className = "fa fa-info-circle";
    // extraInfo.title =
    //   "Pull-Through allows support pieces to pass through the connector along the selected axis.";
    // PullThroughCheckboxLabel.appendChild(extraInfo);
    //
    // const xPullThroughLabel = document.createElement("label");
    // xPullThroughLabel.textContent = "X Axis ";
    // PullThroughCheckboxDiv.appendChild(xPullThroughLabel);
    // const xPullThroughInput = document.createElement("input");
    // xPullThroughInput.type = "checkbox";
    // xPullThroughInput.checked = false;
    // xPullThroughLabel.appendChild(xPullThroughInput);
    //
    // const yPullThroughLabel = document.createElement("label");
    // yPullThroughLabel.textContent = "Y Axis ";
    // PullThroughCheckboxDiv.appendChild(yPullThroughLabel);
    // const yPullThroughInput = document.createElement("input");
    // yPullThroughInput.type = "checkbox";
    // yPullThroughInput.checked = false;
    // yPullThroughLabel.appendChild(yPullThroughInput);
    //
    // const zPullThroughLabel = document.createElement("label");
    // zPullThroughLabel.textContent = "Z Axis ";
    // PullThroughCheckboxDiv.appendChild(zPullThroughLabel);
    // const zPullThroughInput = document.createElement("input");
    // zPullThroughInput.type = "checkbox";
    // zPullThroughInput.checked = false;
    // zPullThroughLabel.appendChild(zPullThroughInput);
    //
    // xPullThroughInput.addEventListener("change", () => {
    //   if (xPullThroughInput.checked) {
    //     yPullThroughInput.checked = false;
    //     zPullThroughInput.checked = false;
    //   }
    // });
    //
    // yPullThroughInput.addEventListener("change", () => {
    //   if (yPullThroughInput.checked) {
    //     xPullThroughInput.checked = false;
    //     zPullThroughInput.checked = false;
    //   }
    // });
    //
    // zPullThroughInput.addEventListener("change", () => {
    //   if (zPullThroughInput.checked) {
    //     xPullThroughInput.checked = false;
    //     yPullThroughInput.checked = false;
    //   }
    // });
    //
    // const PullThroughInput = {
    //   get checked() {
    //     if (xPullThroughInput.checked) return "x";
    //     if (yPullThroughInput.checked) return "y";
    //     if (zPullThroughInput.checked) return "z";
    //     return false;
    //   },
    // };
    //  connectorsConfigBox.appendChild(PullThroughCheckboxDiv);
    //  const item = document.createElement("div");
    //  item.className = "model-item";
    //  item.textContent = "Drag to add Connector";
    //  item.draggable = true;
    //  connectorsConfigBox.appendChild(item);
    //  item.addEventListener("dragstart", (e) => {
    //    const cube = cubeScene.querySelector(".cube");
    //    const faces = cube.querySelectorAll(".face.selected");
    //    let config = [false, false, false, false, false, false];
    //    faces.forEach((face) => {
    //      const correspondance = ["left", "right", "front", "back", "top", "bottom"].indexOf(
    //        face.classList[1]
    //      );
    //      config[correspondance] = true;
    //    });
    //    const PullThrough = PullThroughInput.checked;
    //    const modelFunction = `custom_connector([${config.join(", ")}], "${PullThrough}");`;
    //    const options = {
    //      directions: config,
    //      PullThrough: PullThrough,
    //    };
    //    const model = { ...models[0], modelFunction: modelFunction, options: options };
    //    e.dataTransfer.setData("model", JSON.stringify(model));
    //  });
    //  categoryEl.appendChild(connectorsConfigBox);
    //   } else {
    //     models.forEach((model) => {
    //       const item = document.createElement("div");
    //       item.className = "model-item";
    //       item.textContent = model.name;
    //       item.dataset.modelId = model.id;
    //       item.draggable = true;
    //
    //       item.addEventListener("dragstart", (e) => {
    //         e.dataTransfer.setData("model", JSON.stringify(model));
    //       });
    //
    //       categoryEl.appendChild(item);
    //     });
    //   }
    //
    //   libraryEl.appendChild(categoryEl);
    // }

    // Handle drop in viewer
    const viewer = document.getElementById("viewer");
    viewer.addEventListener("dragover", (e) => e.preventDefault());
    viewer.addEventListener("drop", (e) => {
      e.preventDefault();
      const modelData = JSON.parse(e.dataTransfer.getData("model"));
      this.configurator.addModelToScene(modelData);
    });

    // Setup specific events
    this.setupSupportEvents();
    this.setupConnectorEvents();
  }

  createCubeScene() {
    const sceneEl = document.createElement("div");
    sceneEl.className = "scene";

    const cubeEl = document.createElement("div");
    cubeEl.className = "cube";

    cubeEl.isDown = false;
    cubeEl.x = 30;
    cubeEl.y = -25;

    cubeEl.addEventListener("mousedown", () => (cubeEl.isDown = true));
    document.addEventListener("mouseup", () => (cubeEl.isDown = false));

    document.addEventListener("mousemove", (e) => {
      if (!cubeEl.isDown) return;
      cubeEl.x += e.movementX * 0.8;
      cubeEl.y -= e.movementY * 0.8;
      cubeEl.style.transform = `rotateX(${cubeEl.y}deg) rotateY(${cubeEl.x}deg)`;
    });

    const faces = ["front", "back", "right", "left", "top", "bottom"];
    faces.forEach((face) => {
      const faceEl = document.createElement("div");
      faceEl.className = `face ${face}`;
      faceEl.textContent = face.charAt(0).toUpperCase() + face.slice(1);
      faceEl.id = `${face}`;
      cubeEl.appendChild(faceEl);
      console.log("Adding face listener to", faceEl.id);

      faceEl.addEventListener("click", () => {
        faceEl.classList.toggle("selected");
      });
    });

    sceneEl.appendChild(cubeEl);
    return sceneEl;
  }

  setupSupportEvents() {
    const item = document.getElementById("support-item");
    const increaseButton = document.getElementById("increase-support-size");
    const decreaseButton = document.getElementById("decrease-support-size");
    const sizeInput = document.getElementById("support-size-input");
    const xHolesInput = document.getElementById("x-holes-checkbox");

    const models = this.modelLibrary.getModelsByCategory("dynamic_supports");

    item.addEventListener("dragstart", (e) => {
      const modelFunction = `support(${sizeInput.value}, ${xHolesInput.checked});`;
      models[0].anchorPattern.size = parseInt(sizeInput.value);
      const options = {
        size: parseInt(sizeInput.value),
        xHoles: xHolesInput.checked,
      };
      const model = { ...models[0], modelFunction: modelFunction, options: options };
      e.dataTransfer.setData("model", JSON.stringify(model));
    });

    increaseButton.addEventListener("click", () => {
      let currentSize = parseInt(sizeInput.value);
      if (isNaN(currentSize)) currentSize = 1;
      sizeInput.value = currentSize + 1;
    });

    decreaseButton.addEventListener("click", () => {
      let currentSize = parseInt(sizeInput.value);
      if (isNaN(currentSize) || currentSize <= 1) return;
      sizeInput.value = currentSize - 1;
    });
  }

  setupConnectorEvents() {
    const xPullThroughInput = document.getElementById("pull-x-checkbox");
    const yPullThroughInput = document.getElementById("pull-y-checkbox");
    const zPullThroughInput = document.getElementById("pull-z-checkbox");

    const topButton = document.getElementById("connector-top");
    const bottomButton = document.getElementById("connector-bottom");
    const leftButton = document.getElementById("connector-left");
    const rightButton = document.getElementById("connector-right");
    const frontButton = document.getElementById("connector-front");
    const backButton = document.getElementById("connector-back");

    const cubeButtons = [leftButton, rightButton, frontButton, backButton, topButton, bottomButton];

    xPullThroughInput.addEventListener("change", () => {
      if (xPullThroughInput.checked) {
        yPullThroughInput.checked = false;
        zPullThroughInput.checked = false;
      }
    });

    yPullThroughInput.addEventListener("change", () => {
      if (yPullThroughInput.checked) {
        xPullThroughInput.checked = false;
        zPullThroughInput.checked = false;
      }
    });

    zPullThroughInput.addEventListener("change", () => {
      if (zPullThroughInput.checked) {
        xPullThroughInput.checked = false;
        yPullThroughInput.checked = false;
      }
    });

    for (const button of cubeButtons) {
      button.addEventListener("click", () => {
        button.classList.toggle("bg-brand");
        button.classList.toggle("text-black");
        button.classList.toggle("bg-dark-panel");
        button.classList.toggle("text-gray-400");
      });
    }

    const PullThroughInput = {
      get checked() {
        if (xPullThroughInput.checked) return "x";
        if (yPullThroughInput.checked) return "y";
        if (zPullThroughInput.checked) return "z";
        return false;
      },
    };

    const cubeFaces = {
      get active() {
        let activeFaces = [];
        for (const face of cubeButtons) {
          activeFaces.push(face.classList.contains("bg-brand"));
        }
        return activeFaces;
      },
    };

    const models = this.modelLibrary.getModelsByCategory("dynamic_connectors");

    const item = document.getElementById("connector-item");

    item.addEventListener("dragstart", (e) => {
      const config = cubeFaces.active;
      const PullThrough = PullThroughInput.checked;

      models[0].anchorPattern.directions = config;

      const modelFunction = `custom_connector([${config.join(", ")}], "${PullThrough}");`;
      const options = {
        directions: config,
        PullThrough: PullThrough,
      };
      const model = { ...models[0], modelFunction: modelFunction, options: options };
      e.dataTransfer.setData("model", JSON.stringify(model));
    });
  }
}
