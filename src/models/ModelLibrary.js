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
          size: 1,
        },
      },
      {
        id: "rail_20h",
        name: "Rail (20 Hole)",
        category: "supports",
        url: "public/models/supports/support_20.stl",
        rackUnits: 1,
        color: 0x666666,
        anchorPattern: {
          spacing: [0, this.holeSpacing, 0],
          count: 20,
          type: "male",
        },
      },
      {
        id: "connector_2-4",
        name: "Connector 2D 4Directions",
        category: "Connectors",
        url: "public/models/connectors/connector_2-4.stl",
        color: 0x4a90e2,
        anchorVectors: [
          {
            name: "+z_hole",
            position: { x: 0, y: 0, z: 15 },
            type: "female",
          },
          {
            name: "-x_hole",
            position: { x: -15, y: 0, z: 0 },
            type: "female",
          },
          {
            name: "-z_hole",
            position: { x: 0, y: 0, z: 15 },
            type: "female",
          },
          {
            name: "+x_hole",
            position: { x: 15, y: 0, z: 0 },
            type: "female",
          },
        ],
      },
      {
        id: "connector_3-3",
        name: "Connector 3D 3Directions",
        category: "Connectors",
        url: "public/models/connectors/connector_3-3.stl",
        color: 0xe2a84a,
        anchorVectors: [
          {
            name: "+z_hole",
            position: { x: 0, y: 0, z: 15 },
            type: "female",
          },
          {
            name: "+x_hole",
            position: { x: 15, y: 0, z: 0 },
            type: "female",
          },
          {
            name: "+y_hole",
            position: { x: 0, y: 15, z: 0 },
            type: "female",
          },
        ],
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
