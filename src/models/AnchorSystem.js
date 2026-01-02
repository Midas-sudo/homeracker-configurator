import * as THREE from "three";

export class AnchorSystem {
    constructor(snapDistance = 10.0) {
        this.SNAP_DISTANCE = snapDistance;
    }

    attachAnchors(mesh, anchorDefs = [], anchorPattern = null) {
        const anchors = [];

        console.log("Attaching anchors:", anchorDefs, anchorPattern);

        anchorDefs.forEach((def) => {
            const anchor = new THREE.Object3D();

            // Convert plain object to Vector3 if needed
            const position = def.position ?
                new THREE.Vector3(def.position.x, def.position.y, def.position.z) :
                new THREE.Vector3(0, 0, 0);

            anchor.position.copy(position);

            const dir = def.direction ?
                new THREE.Vector3(def.direction.x, def.direction.y, def.direction.z) :
                new THREE.Vector3(0, 0, 1);

            anchor.userData = {
                name: def.name ?? "anchor",
                direction: dir.clone().normalize(),
                type: def.type ?? "generic",
            };

            this.debugAnchor(anchor, 0x00ff00);
            mesh.add(anchor);
            anchors.push(anchor);
        });

        if (anchorPattern) {
            const patternAnchors = anchorPattern.generate ? this.anchorGenerator(anchorPattern) : this.anchorCalculator(anchorPattern);
            console.log("Pattern anchors calculated:", patternAnchors);

            patternAnchors.forEach((patAnchor, index) => {
                const anchor = new THREE.Object3D();
                anchor.position.copy(patAnchor);
                anchor.userData = {
                    name: `pattern_anchor_${index}`,
                    direction: new THREE.Vector3(0, 0, 1),
                    type: anchorPattern.type || "generic",
                };
                this.debugAnchor(anchor, 0x0000ff);
                mesh.add(anchor);
                anchors.push(anchor);
            });
        }

        console.log("Total anchors attached:", anchors);
        return anchors;
    }

    debugAnchor(anchor, color = 0xff0000) {
        const geo = new THREE.SphereGeometry(0.1);
        const mat = new THREE.MeshBasicMaterial({ color });
        const sphere = new THREE.Mesh(geo, mat);
        anchor.add(sphere);
    }

    anchorCalculator(anchorPattern) {
        if (!anchorPattern) return [];

        const anchors = [];
        const spacing = new THREE.Vector3(
            anchorPattern.spacing[0],
            anchorPattern.spacing[1],
            anchorPattern.spacing[2]
        );
        const count = anchorPattern.count || 1;

        if (count % 2 === 0) {
            for (let i = 0; i < count / 2; i++) {
                const pos1 = spacing.clone().multiplyScalar(i + 0.5);
                const pos2 = spacing.clone().multiplyScalar(-i - 0.5);
                anchors.push(new THREE.Object3D().position.copy(pos1));
                anchors.push(new THREE.Object3D().position.copy(pos2));
            }
        } else {
            anchors.push(new THREE.Object3D().position.set(0, 0, 0));
            for (let i = 1; i <= Math.floor(count / 2); i++) {
                const pos1 = spacing.clone().multiplyScalar(i);
                const pos2 = spacing.clone().multiplyScalar(-i);
                anchors.push(new THREE.Object3D().position.copy(pos1));
                anchors.push(new THREE.Object3D().position.copy(pos2));
            }
        }
        return anchors;
    }

    anchorGenerator(anchorPattern) {
        if (anchorPattern.type == "supports") {
            const anchors = [];

            if (anchorPattern.size % 2 === 0) {
                for (let i = 0; i < anchorPattern.size / 2; i++) {
                    const pos1 = new THREE.Vector3(0, (i + 0.5) * anchorPattern.holeSpacing, 0);
                    const pos2 = new THREE.Vector3(0, -(i + 0.5) * anchorPattern.holeSpacing, 0);
                    anchors.push(pos1);
                    anchors.push(pos2);
                }
            } else {
                const centerPos = new THREE.Vector3(0, 0, 0);
                anchors.push(centerPos);
                for (let i = 1; i <= Math.floor(anchorPattern.size / 2); i++) {
                    const pos1 = new THREE.Vector3(0, i * anchorPattern.holeSpacing, 0);
                    const pos2 = new THREE.Vector3(0, -i * anchorPattern.holeSpacing, 0);
                    anchors.push(pos1);
                    anchors.push(pos2);
                }
            }
            return anchors;
        } else if (anchorPattern.type == "connectors") {
            const anchors = [];
            // 
            return anchors;
        }
    }

    getWorldAnchorPosition(anchor) {
        return anchor.getWorldPosition(new THREE.Vector3());
    }

    snapToAnchor(sourceAnchor, targetAnchor, sourceMesh) {
        const sourcePos = this.getWorldAnchorPosition(sourceAnchor);
        const targetPos = this.getWorldAnchorPosition(targetAnchor);

        const delta = targetPos.sub(sourcePos);
        sourceMesh.position.add(delta);
    }

    areCompatible(a, b) {
        if (a === b) return false;
        if (a.userData.type === "generic") return true;
        return a.userData.type !== b.userData.type;
    }

    findClosestAnchor(activeAnchors, passiveAnchors) {
        let best = null;
        let minDist = Infinity;

        for (const a of activeAnchors) {
            for (const b of passiveAnchors) {
                if (!this.areCompatible(a, b)) continue;

                const d = this.getWorldAnchorPosition(a).distanceTo(this.getWorldAnchorPosition(b));
                console.log(this.getWorldAnchorPosition(a));


                if (d < this.SNAP_DISTANCE && d < minDist) {
                    minDist = d;
                    best = { source: a, target: b };
                }
            }
        }
        console.log("Best snap found:", best);

        return best;
    }
}