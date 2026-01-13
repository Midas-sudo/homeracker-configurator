export class ModelLibrary {
  constructor(holeSpacing = 15) {
    this.holeSpacing = holeSpacing;
    this.models = this.getLibrary();
  }

  getLibrary() {
    return [
      {
        id: "dynamic_rail",
        name: "Support",
        category: "dynamic_supports",
        rackUnits: 1,
        color: 0xffc699,
        anchorPattern: {
          type: "supports",
          generate: true,
          holeSpacing: this.holeSpacing,
          size: 1,
        },
      },
      {
        id: "dynamic_connector",
        name: "Connector",
        category: "dynamic_connectors",
        rackUnits: 1,
        color: 0x93b3a7,
        anchorPattern: {
          type: "connectors",
          generate: true,
          holeSpacing: this.holeSpacing,
        },
      },
    ];
  }

  getCategories() {
    const categories = {};
    this.models.forEach((model) => {
      if (!categories[model.category]) {
        categories[model.category] = [];
      }
      categories[model.category].push(model);
    });
    return categories;
  }

  getModelById(id) {
    return this.models.find((model) => model.id === id);
  }

  getModelsByCategory(category) {
    return this.models.filter((model) => model.category === category);
  }
}
