import { loadSTL, listSTLs } from "../storage/db.js";

export class CacheList {
  constructor() {
    this.cache = new Map();
  }

  async getSTL(id) {
    if (this.cache.has(id)) {
      return this.cache.get(id);
    }
    const stl = await loadSTL(id);
    this.cache.set(id, stl);
    return stl;
  }

  async getAllSTLs() {
    const ids = await listSTLs();
    const promises = ids.map(id => this.getSTL(id));
    return Promise.all(promises);
  }
}
