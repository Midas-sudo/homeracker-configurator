import OpenSCAD from "./openscad.js";
import { saveSTL } from "../storage/db.js";

export class OpenscadSystem {
  constructor() {
    console.log("OpenscadSystem initialized");
    this.baseLibs = "include <HR/core/main.scad>;";
    this.OpenSCADFactory = OpenSCAD; // Store the factory function
    this.libsLoaded = false;
    this.libsCache = {}; // Cache library files for faster reloading
  }

  async preloadLibs() {
    // Pre-fetch all library files once
    if (!this.libsLoaded) {
      // HR Core Library
      this.libsCache["HR/core/main.scad"] = await (
        await fetch("public/openscad/libs/HR/core/main.scad")
      ).text();
      this.libsCache["HR/core/lib/support.scad"] = await (
        await fetch("public/openscad/libs/HR/core/lib/support.scad")
      ).text();
      this.libsCache["HR/core/lib/connector.scad"] = await (
        await fetch("public/openscad/libs/HR/core/lib/connector.scad")
      ).text();
      this.libsCache["HR/core/lib/lockpin.scad"] = await (
        await fetch("public/openscad/libs/HR/core/lib/lockpin.scad")
      ).text();
      this.libsCache["HR/core/lib/constants.scad"] = await (
        await fetch("public/openscad/libs/HR/core/lib/constants.scad")
      ).text();

      // BOSL2 Library - fetch and cache
      const bosl2Files = await (await fetch("public/openscad/libs/BOSL2/bosl2_list.json")).json();
      const bosl2Promises = bosl2Files.map(async (fileUrl) => {
        const fileName = fileUrl.split("/").pop();
        const content = await (await fetch(fileUrl)).text();
        return { fileName, content };
      });

      const bosl2Results = await Promise.all(bosl2Promises);
      bosl2Results.forEach(({ fileName, content }) => {
        this.libsCache[`BOSL2/${fileName}`] = content;
      });

      this.libsLoaded = true;
    }
  }

  async createNewInstance() {
    // Create new OpenSCAD instance
    const openscad = await this.OpenSCADFactory({
      noInitialRun: true,
    });

    // Setup file system for this instance
    await this.setupInstanceFileSystem(openscad);

    return openscad;
  }

  async setupInstanceFileSystem(openscad) {
    // Ensure libs are preloaded
    await this.preloadLibs();

    // Create directory structure
    openscad.FS.mkdirTree("/home/web_user/libs/HR/core/lib/");
    openscad.FS.mkdirTree("/home/web_user/libs/BOSL2/");

    // Write HR Core Library files from cache
    openscad.FS.writeFile(
      "/home/web_user/libs/HR/core/main.scad",
      this.libsCache["HR/core/main.scad"]
    );
    openscad.FS.writeFile(
      "/home/web_user/libs/HR/core/lib/support.scad",
      this.libsCache["HR/core/lib/support.scad"]
    );
    openscad.FS.writeFile(
      "/home/web_user/libs/HR/core/lib/connector.scad",
      this.libsCache["HR/core/lib/connector.scad"]
    );
    openscad.FS.writeFile(
      "/home/web_user/libs/HR/core/lib/lockpin.scad",
      this.libsCache["HR/core/lib/lockpin.scad"]
    );
    openscad.FS.writeFile(
      "/home/web_user/libs/HR/core/lib/constants.scad",
      this.libsCache["HR/core/lib/constants.scad"]
    );

    // Write BOSL2 files from cache
    Object.keys(this.libsCache).forEach((key) => {
      if (key.startsWith("BOSL2/")) {
        openscad.FS.writeFile(`/home/web_user/libs/${key}`, this.libsCache[key]);
      }
    });

    // Set working directory
    openscad.FS.chdir("/home/web_user/libs");

    return openscad;
  }

  async generateSTLFromSCAD(modelName, modelCode) {
    // Create fresh instance
    const openscad = await this.createNewInstance();
    let stlData;

    try {
      const fullCode = this.baseLibs + "\n" + modelCode;
      openscad.FS.writeFile("input.scad", fullCode);
      openscad.callMain(["input.scad", "-q", "-o", "output.stl"]);
      stlData = openscad.FS.readFile("output.stl");

      this.cleanupInstance(openscad);
    } catch (error) {
      console.error("Error generating STL:", error);
      throw error;
    }

    const openscad_img = await this.createNewInstance();
    let imgData;
    try {
      const fullCode = this.baseLibs + "\n" + modelCode;
      openscad_img.FS.writeFile("input.scad", fullCode);
      openscad_img.callMain([
        "input.scad",
        "-q",
        "--view",
        "axes",
        "--render",
        "--projection=ortho",
        "--imgsize",
        "600,600",
        "-o",
        "output.png",
      ]);
      imgData = openscad_img.FS.readFile("output.png");

      this.cleanupInstance(openscad_img);
    } catch (error) {
      console.error("Error generating image:", error);
      throw error;
    }
    console.log(imgData);

    await saveSTL(modelName, stlData, imgData);
    return stlData;
  }

  cleanupInstance(openscad) {
    // Clean up temporary files
    try {
      openscad.FS.unlink("input.scad");
    } catch (e) {
      // Ignore if file doesn't exist
    }

    try {
      openscad.FS.unlink("output.stl");
    } catch (e) {
      // Ignore if file doesn't exist
    }
  }
}
