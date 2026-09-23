import * as THREE from 'three';
import { Beyond3DItem, BeyondModelParams } from '../types.js';

export interface SculptResult {
  group: THREE.Group;
  primaryMesh: THREE.Mesh | null;
  coreMesh: THREE.Mesh | null;
  rings: THREE.Mesh[];
  animatables: {
    object: THREE.Object3D;
    type: 'rotate_x' | 'rotate_y' | 'rotate_z' | 'float_y' | 'pulse_core';
    speed: number;
    baseY?: number;
  }[];
}

export class BeyondProceduralSculptor {
  /**
   * Create standard Certified Beyond 2126 materials
   */
  public static createMaterials(params: BeyondModelParams) {
    let mainColor = 0xf5f5f3; // Matte off-white nano-silk ceramic
    let metalness = 0.15;
    let roughness = 0.08;

    if (params.materialFinish === 'titanium_brushed') {
      mainColor = 0xe2e8f0;
      metalness = 0.75;
      roughness = 0.22;
    } else if (params.materialFinish === 'obsidian_black') {
      mainColor = 0x0f172a;
      metalness = 0.55;
      roughness = 0.06;
    }

    // High-end PBR Lacquered White with High Clearcoat & Low Roughness
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: mainColor,
      metalness: metalness,
      roughness: roughness,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 0.95,
      wireframe: params.wireframe,
      side: THREE.DoubleSide
    });

    // Dark graphite core material (#2B2E33)
    const darkCoreMat = new THREE.MeshStandardMaterial({
      color: 0x2b2e33,
      metalness: 0.85,
      roughness: 0.25,
      wireframe: params.wireframe
    });

    // Energy Colors based on Certified Chart
    let energyHex = 0x2563eb; // Royal Blue #2563EB
    if (params.energyColor === 'success_green') energyHex = 0x059669;
    if (params.energyColor === 'ultraviolet') energyHex = 0x8b5cf6;
    if (params.energyColor === 'pure_white') energyHex = 0x7befff; // Cyan LED #7BEFFF

    const ringMat = new THREE.MeshStandardMaterial({
      color: energyHex,
      emissive: energyHex,
      emissiveIntensity: 0.95 * (params.coreIntensity || 1),
      roughness: 0.1,
      metalness: 0.4,
      transparent: true,
      opacity: 0.9,
      wireframe: params.wireframe
    });

    const coreMat = new THREE.MeshStandardMaterial({
      color: energyHex,
      emissive: energyHex,
      emissiveIntensity: 1.8 * (params.coreIntensity || 1),
      roughness: 0.0,
      metalness: 0.2,
      transparent: true,
      opacity: 0.95,
      wireframe: params.wireframe
    });

    const cyanNeonMat = new THREE.MeshStandardMaterial({
      color: 0x7befff,
      emissive: 0x7befff,
      emissiveIntensity: 1.6,
      roughness: 0.1,
      metalness: 0.1
    });

    const violetNeonMat = new THREE.MeshStandardMaterial({
      color: 0x9d7cff,
      emissive: 0x9d7cff,
      emissiveIntensity: 1.6,
      roughness: 0.1,
      metalness: 0.1
    });

    const smokedGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      roughness: 0.05,
      metalness: 0.5,
      transparent: true,
      opacity: 0.72,
      transmission: 0.4,
      ior: 1.5,
      wireframe: params.wireframe
    });

    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      metalness: 0.98,
      roughness: 0.05,
      wireframe: params.wireframe
    });

    return { bodyMat, darkCoreMat, ringMat, coreMat, cyanNeonMat, violetNeonMat, smokedGlassMat, chromeMat, energyHex };
  }

  /**
   * Main sculptor entry point: builds procedural 3D model based on item archetype and params
   */
  public static sculpt(item: Beyond3DItem, params: BeyondModelParams): SculptResult {
    const group = new THREE.Group();
    group.name = `Beyond2126_${item.modelCode}`;

    const mats = this.createMaterials(params);
    const rings: THREE.Mesh[] = [];
    const animatables: SculptResult['animatables'] = [];
    let primaryMesh: THREE.Mesh | null = null;
    let coreMesh: THREE.Mesh | null = null;

    const {
      bodyLength = 4,
      bodyWidth = 1.5,
      ringRadius = 1.6,
      ringCount = 2,
      coreType = 'spherical'
    } = params;

    // Archetype Switcher
    switch (item.sculptArchetype) {
      case 'hubless_motorcycle': {
        // IMAGE 1 REFERENCE: Certified Hubless Motorcycle 2126
        // 1. Organic Monocoque S-Curve Body Frame
        const frameCurveGeo = new THREE.CylinderGeometry(0.35, 0.45, bodyLength * 0.75, 32);
        frameCurveGeo.rotateZ(Math.PI / 2);
        frameCurveGeo.scale(1.2, 0.7, 0.6);
        primaryMesh = new THREE.Mesh(frameCurveGeo, mats.bodyMat);
        primaryMesh.position.set(0, 0.2, 0);
        group.add(primaryMesh);

        // Top tank & aerodynamic fairing
        const fairingGeo = new THREE.ConeGeometry(0.4, bodyLength * 0.6, 32);
        fairingGeo.rotateZ(-Math.PI / 2);
        fairingGeo.scale(1.0, 0.5, 0.5);
        const fairing = new THREE.Mesh(fairingGeo, mats.bodyMat);
        fairing.position.set(0, 0.48, 0.2);
        group.add(fairing);

        // Dark graphite inner negative-space core body (#2B2E33)
        const innerCoreGeo = new THREE.BoxGeometry(0.28, 0.4, bodyLength * 0.45);
        const innerCore = new THREE.Mesh(innerCoreGeo, mats.darkCoreMat);
        innerCore.position.set(0, 0.1, 0);
        group.add(innerCore);

        // 2. Hubless Front Wheel (Hollow Torus + Dark Graphite Inner Rim + Cyan LED Strip)
        const wheelRadius = 0.85;
        const wheelTube = 0.09;
        const frontWheelGeo = new THREE.TorusGeometry(wheelRadius, wheelTube, 24, 48);
        const frontWheel = new THREE.Mesh(frontWheelGeo, mats.bodyMat);
        frontWheel.position.set(0, -0.05, bodyLength * 0.42);
        group.add(frontWheel);

        const frontRimNeon = new THREE.Mesh(
          new THREE.TorusGeometry(wheelRadius * 0.96, 0.02, 16, 48),
          mats.cyanNeonMat
        );
        frontRimNeon.position.copy(frontWheel.position);
        group.add(frontRimNeon);
        rings.push(frontRimNeon);

        // 3. Hubless Rear Wheel (Hollow Torus + Dark Graphite Inner Rim + Cyan LED Strip)
        const rearWheelGeo = new THREE.TorusGeometry(wheelRadius * 0.95, wheelTube * 1.1, 24, 48);
        const rearWheel = new THREE.Mesh(rearWheelGeo, mats.bodyMat);
        rearWheel.position.set(0, -0.05, -bodyLength * 0.42);
        group.add(rearWheel);

        const rearRimNeon = new THREE.Mesh(
          new THREE.TorusGeometry(wheelRadius * 0.91, 0.02, 16, 48),
          mats.cyanNeonMat
        );
        rearRimNeon.position.copy(rearWheel.position);
        group.add(rearRimNeon);
        rings.push(rearRimNeon);

        // 4. Central Suspended Quantum Energy Core
        coreMesh = this.createCore(coreType, mats.coreMat, 0.42);
        coreMesh.position.set(0, 0.08, 0);
        group.add(coreMesh);

        // 5. Minimalist Aerodynamic Handlebars with Cyan HUD slit
        const barGeo = new THREE.BoxGeometry(0.72, 0.04, 0.06);
        const bar = new THREE.Mesh(barGeo, mats.chromeMat);
        bar.position.set(0, 0.55, bodyLength * 0.28);
        group.add(bar);

        const hudSlit = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.02, 0.02), mats.cyanNeonMat);
        hudSlit.position.set(0, 0.56, bodyLength * 0.28);
        group.add(hudSlit);
        break;
      }

      case 'neural_glide': {
        // IMAGE 2 REFERENCE: Certified Personal Neural Glide
        // 1. Large Biomorphic Torus Ring Main Body
        const loopGeo = new THREE.TorusGeometry(bodyWidth * 1.2, 0.22, 32, 64);
        loopGeo.scale(0.8, 1.4, 0.9);
        primaryMesh = new THREE.Mesh(loopGeo, mats.bodyMat);
        primaryMesh.rotation.x = Math.PI / 3.5;
        group.add(primaryMesh);

        // 2. Suspended Neural Halo Steering Ring
        const haloGeo = new THREE.TorusGeometry(bodyWidth * 0.65, 0.035, 16, 48);
        const halo = new THREE.Mesh(haloGeo, mats.cyanNeonMat);
        halo.position.set(0, 0.75, 0.1);
        halo.rotation.x = Math.PI / 3.5;
        group.add(halo);
        rings.push(halo);
        animatables.push({ object: halo, type: 'rotate_z', speed: 0.4 });

        // 3. Central Dark Graphite Seat / Foot Deck
        const deckGeo = new THREE.CylinderGeometry(bodyWidth * 0.5, bodyWidth * 0.55, 0.08, 32);
        const deck = new THREE.Mesh(deckGeo, mats.darkCoreMat);
        deck.position.set(0, -0.15, 0);
        group.add(deck);

        // 4. Underside Focused Ion Thrust Core
        coreMesh = this.createCore(coreType, mats.coreMat, 0.55);
        coreMesh.position.set(0, -0.3, 0);
        group.add(coreMesh);
        break;
      }

      case 'bio_bicycle': {
        // IMAGE 3 REFERENCE: Certified Next Evolution Bio-Bicycle
        // 1. Organic Continuous Monocoque Frame
        const frameArchGeo = new THREE.TorusGeometry(bodyLength * 0.4, 0.06, 16, 48, Math.PI);
        const frameArch = new THREE.Mesh(frameArchGeo, mats.bodyMat);
        frameArch.rotation.z = Math.PI;
        frameArch.position.set(0, 0.25, 0);
        primaryMesh = frameArch;
        group.add(frameArch);

        // Cantilevered Sleek Saddle
        const seatGeo = new THREE.BoxGeometry(0.18, 0.04, 0.42);
        const seat = new THREE.Mesh(seatGeo, mats.darkCoreMat);
        seat.position.set(0, 0.48, -0.2);
        group.add(seat);

        // 2. Spoke-less Wheels
        const wheelR = 0.75;
        const fWheel = new THREE.Mesh(new THREE.TorusGeometry(wheelR, 0.04, 16, 48), mats.bodyMat);
        fWheel.position.set(0, -0.1, bodyLength * 0.45);
        group.add(fWheel);

        const rWheel = new THREE.Mesh(new THREE.TorusGeometry(wheelR, 0.04, 16, 48), mats.bodyMat);
        rWheel.position.set(0, -0.1, -bodyLength * 0.45);
        group.add(rWheel);

        // Cyan accent ring on wheels
        const fWheelNeon = new THREE.Mesh(new THREE.TorusGeometry(wheelR * 0.95, 0.015, 12, 48), mats.cyanNeonMat);
        fWheelNeon.position.copy(fWheel.position);
        group.add(fWheelNeon);
        rings.push(fWheelNeon);

        // 3. Lower Kinetic Recovery Center Hub
        coreMesh = this.createCore(coreType, mats.coreMat, 0.35);
        coreMesh.position.set(0, -0.15, 0);
        group.add(coreMesh);
        break;
      }

      case 'sky_rider_pod': {
        // IMAGE 4 REFERENCE: Certified Neural Sky Rider Urban Pod
        // 1. Teardrop Monocoque Cockpit Pod
        const podGeo = new THREE.SphereGeometry(bodyWidth * 0.85, 32, 24);
        podGeo.scale(1.0, 1.2, 1.5);
        primaryMesh = new THREE.Mesh(podGeo, mats.bodyMat);
        group.add(primaryMesh);

        // 2. Panoramic Smoked Glass Canopy Bubble
        const canopyGeo = new THREE.SphereGeometry(bodyWidth * 0.75, 32, 20);
        canopyGeo.scale(0.85, 0.9, 1.3);
        const canopy = new THREE.Mesh(canopyGeo, mats.smokedGlassMat);
        canopy.position.set(0, 0.25, 0.2);
        group.add(canopy);

        // 3. Levitation Propulsion Skirt Ring
        const skirtGeo = new THREE.TorusGeometry(bodyWidth * 0.92, 0.08, 16, 48);
        const skirt = new THREE.Mesh(skirtGeo, mats.cyanNeonMat);
        skirt.rotation.x = Math.PI / 2;
        skirt.position.set(0, -0.65, 0);
        group.add(skirt);
        rings.push(skirt);

        // 4. Central Energy Cell
        coreMesh = this.createCore(coreType, mats.coreMat, 0.48);
        coreMesh.position.set(0, -0.2, -0.4);
        group.add(coreMesh);
        break;
      }

      case 'gravity_weaver': {
        // IMAGE 5 REFERENCE: Certified Gravity Weaver 2126 Monumental Cruiser
        // 1. Wide Monocoque Manta Flying Hull
        const wingGeo = new THREE.ConeGeometry(bodyWidth * 1.8, bodyLength, 32);
        wingGeo.rotateX(Math.PI / 2);
        wingGeo.scale(2.2, 0.32, 1.0);
        primaryMesh = new THREE.Mesh(wingGeo, mats.bodyMat);
        group.add(primaryMesh);

        // 2. Centerline Smoked Glass Bridge Canopy
        const bridgeGeo = new THREE.SphereGeometry(bodyWidth * 0.4, 32, 16);
        bridgeGeo.scale(0.7, 0.35, 2.4);
        const bridge = new THREE.Mesh(bridgeGeo, mats.smokedGlassMat);
        bridge.position.set(0, 0.35, 0.3);
        group.add(bridge);

        // 3. Underside Glowing Lavender-Purple Field Plate (#9D7CFF)
        const underPlateGeo = new THREE.BoxGeometry(bodyWidth * 2.8, 0.04, bodyLength * 0.6);
        const underPlate = new THREE.Mesh(underPlateGeo, mats.violetNeonMat);
        underPlate.position.set(0, -0.16, -0.1);
        group.add(underPlate);
        rings.push(underPlate);

        // 4. Dual Lateral Gravity Drive Toruses
        const driveL = new THREE.Mesh(new THREE.TorusGeometry(bodyWidth * 0.55, 0.08, 16, 32), mats.ringMat);
        driveL.position.set(bodyWidth * 1.6, 0.05, -0.5);
        driveL.rotation.y = 0.2;
        group.add(driveL);
        rings.push(driveL);

        const driveR = driveL.clone();
        driveR.position.set(-bodyWidth * 1.6, 0.05, -0.5);
        driveR.rotation.y = -0.2;
        group.add(driveR);
        rings.push(driveR);

        // 5. Singularity Core
        coreMesh = this.createCore(coreType, mats.coreMat, 0.6);
        coreMesh.position.set(0, 0.05, -bodyLength * 0.2);
        group.add(coreMesh);
        break;
      }

      case 'nanolyse_neutralizer': {
        // IMAGE 6 REFERENCE: Certified Cellular Pathogen Neutralizer (Nanolyse X-7)
        // 1. Articulated Segmented White Ceramic Carapace Plates (4 Overlapping Segments)
        const segments: THREE.Mesh[] = [];
        const segmentCount = 4;
        for (let i = 0; i < segmentCount; i++) {
          const segRadius = (bodyWidth * 0.6) * (1 - i * 0.14);
          const segGeo = new THREE.SphereGeometry(segRadius, 24, 16);
          segGeo.scale(1.2, 0.85, 1.0);
          const seg = new THREE.Mesh(segGeo, mats.bodyMat);
          seg.position.set(0, 0, (segmentCount / 2 - i) * 0.65);
          group.add(seg);
          segments.push(seg);

          // Chrome ball joint between segments
          if (i > 0) {
            const joint = new THREE.Mesh(new THREE.SphereGeometry(segRadius * 0.45, 16, 16), mats.chromeMat);
            joint.position.set(0, 0, (segmentCount / 2 - i + 0.5) * 0.65);
            group.add(joint);
          }
        }
        primaryMesh = segments[0];

        // 2. Front Violet Iris Lens Array (#8B5CF6 / #9D7CFF)
        const irisGeo = new THREE.CylinderGeometry(0.28, 0.32, 0.12, 32);
        irisGeo.rotateX(Math.PI / 2);
        const iris = new THREE.Mesh(irisGeo, mats.violetNeonMat);
        iris.position.set(0, 0, (segmentCount / 2) * 0.65 + 0.35);
        group.add(iris);
        rings.push(iris);

        // 3. Rear Variable Propulsion Filaments / Flagella (Biological living tentacles)
        const filamentCount = 4;
        for (let f = 0; f < filamentCount; f++) {
          const angle = (f / filamentCount) * Math.PI * 2;
          const filGeo = new THREE.CylinderGeometry(0.02, 0.04, 1.2, 12);
          filGeo.rotateX(Math.PI / 2);
          const fil = new THREE.Mesh(filGeo, mats.chromeMat);
          fil.position.set(
            Math.cos(angle) * 0.25,
            Math.sin(angle) * 0.2,
            -(segmentCount / 2) * 0.65 - 0.55
          );
          fil.rotation.z = angle;
          group.add(fil);
          animatables.push({ object: fil, type: 'rotate_z', speed: 0.3 + f * 0.1 });
        }

        // 4. Central Detection Core
        coreMesh = this.createCore(coreType, mats.coreMat, 0.4);
        coreMesh.position.set(0, 0.1, 0);
        group.add(coreMesh);
        break;
      }

      case 'manta_ship': {
        // Monocoque Swept Wings + Central Fuselage
        const bodyGeo = new THREE.ConeGeometry(bodyWidth * 1.6, bodyLength, 32);
        bodyGeo.rotateX(Math.PI / 2);
        bodyGeo.scale(1.8, 0.35, 1.0);
        primaryMesh = new THREE.Mesh(bodyGeo, mats.bodyMat);
        group.add(primaryMesh);

        // Cockpit Canopy (smoked glass)
        const canopyGeo = new THREE.SphereGeometry(bodyWidth * 0.45, 32, 16);
        canopyGeo.scale(0.8, 0.4, 2.2);
        const canopy = new THREE.Mesh(canopyGeo, mats.smokedGlassMat);
        canopy.position.set(0, 0.35, 0.4);
        group.add(canopy);

        // Trailing fin tips
        const leftWing = new THREE.Mesh(
          new THREE.BoxGeometry(0.1, 0.05, bodyLength * 0.8),
          mats.chromeMat
        );
        leftWing.position.set(bodyWidth * 1.8, 0.05, -0.4);
        leftWing.rotation.y = 0.25;
        group.add(leftWing);

        const rightWing = leftWing.clone();
        rightWing.position.set(-bodyWidth * 1.8, 0.05, -0.4);
        rightWing.rotation.y = -0.25;
        group.add(rightWing);

        // Core Reactor
        coreMesh = this.createCore(coreType, mats.coreMat, 0.55);
        coreMesh.position.set(0, 0.1, -bodyLength * 0.25);
        group.add(coreMesh);
        break;
      }

      case 'speeder': {
        // Sleek Capsule Fuselage
        const capsuleGeo = new THREE.CapsuleGeometry(bodyWidth * 0.45, bodyLength * 0.7, 32, 32);
        capsuleGeo.rotateX(Math.PI / 2);
        primaryMesh = new THREE.Mesh(capsuleGeo, mats.bodyMat);
        group.add(primaryMesh);

        // Lateral fins
        const finGeo = new THREE.BoxGeometry(bodyWidth * 1.6, 0.06, bodyLength * 0.35);
        const fin = new THREE.Mesh(finGeo, mats.bodyMat);
        fin.position.set(0, -0.1, -0.3);
        group.add(fin);

        // Front intake / lens
        const lensGeo = new THREE.CylinderGeometry(bodyWidth * 0.3, bodyWidth * 0.35, 0.2, 32);
        lensGeo.rotateX(Math.PI / 2);
        const lens = new THREE.Mesh(lensGeo, mats.smokedGlassMat);
        lens.position.set(0, 0.05, bodyLength * 0.45);
        group.add(lens);

        // Core
        coreMesh = this.createCore(coreType, mats.coreMat, 0.5);
        coreMesh.position.set(0, 0.2, 0);
        group.add(coreMesh);
        break;
      }

      case 'drone_calmar': {
        // Teardrop dome
        const domeGeo = new THREE.SphereGeometry(bodyWidth * 0.65, 32, 24);
        domeGeo.scale(1.0, 1.3, 1.0);
        primaryMesh = new THREE.Mesh(domeGeo, mats.bodyMat);
        group.add(primaryMesh);

        // Deep obsidian eye
        const eyeGeo = new THREE.SphereGeometry(bodyWidth * 0.35, 32, 16);
        const eye = new THREE.Mesh(eyeGeo, mats.smokedGlassMat);
        eye.position.set(0, 0, bodyWidth * 0.45);
        group.add(eye);

        // Sensor filaments trailing down
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2;
          const filGeo = new THREE.CylinderGeometry(0.02, 0.005, bodyLength * 0.6, 12);
          const fil = new THREE.Mesh(filGeo, mats.chromeMat);
          fil.position.set(Math.cos(angle) * 0.45, -bodyLength * 0.4, Math.sin(angle) * 0.45);
          fil.rotation.x = Math.sin(angle) * 0.15;
          fil.rotation.z = -Math.cos(angle) * 0.15;
          group.add(fil);
        }

        // Central core inside
        coreMesh = this.createCore(coreType, mats.coreMat, 0.4);
        coreMesh.position.set(0, 0.1, 0);
        group.add(coreMesh);
        break;
      }

      case 'weapon_neutralizer': {
        // Organic Calmar Shape
        const barrelGeo = new THREE.CylinderGeometry(bodyWidth * 0.25, bodyWidth * 0.4, bodyLength * 0.8, 32);
        barrelGeo.rotateX(Math.PI / 2);
        primaryMesh = new THREE.Mesh(barrelGeo, mats.bodyMat);
        group.add(primaryMesh);

        // Handle monobloc
        const handleGeo = new THREE.BoxGeometry(bodyWidth * 0.25, 0.8, 0.35);
        const handle = new THREE.Mesh(handleGeo, mats.bodyMat);
        handle.position.set(0, -0.6, -bodyLength * 0.2);
        handle.rotation.x = 0.25;
        group.add(handle);

        // Double Collimator Lens
        const colGeo = new THREE.TorusGeometry(bodyWidth * 0.3, 0.04, 16, 32);
        const collimator = new THREE.Mesh(colGeo, mats.ringMat);
        collimator.position.set(0, 0, bodyLength * 0.42);
        group.add(collimator);

        // Visible Power Core
        coreMesh = this.createCore(coreType, mats.coreMat, 0.35);
        coreMesh.position.set(0, 0.1, 0);
        group.add(coreMesh);
        break;
      }

      case 'scanner_medical': {
        // Outer Torus Ring Frame
        const frameGeo = new THREE.TorusGeometry(ringRadius * 0.8, 0.12, 32, 64);
        primaryMesh = new THREE.Mesh(frameGeo, mats.bodyMat);
        group.add(primaryMesh);

        // Floating central sensor core
        coreMesh = this.createCore('crystalline', mats.coreMat, 0.45);
        group.add(coreMesh);

        // Cross brackets
        const crossGeo = new THREE.CylinderGeometry(0.02, 0.02, ringRadius * 1.5, 16);
        const hBar = new THREE.Mesh(crossGeo, mats.chromeMat);
        hBar.rotation.z = Math.PI / 2;
        group.add(hBar);

        const vBar = new THREE.Mesh(crossGeo, mats.chromeMat);
        group.add(vBar);
        break;
      }

      case 'levitating_seat': {
        // S-Curve Seat Contour
        const curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(0, 1.2, -0.8),
          new THREE.Vector3(0, 0.2, -0.6),
          new THREE.Vector3(0, -0.4, 0.8)
        );
        const tubeGeo = new THREE.TubeGeometry(curve, 32, bodyWidth * 0.45, 16, false);
        tubeGeo.scale(1.2, 1, 1);
        primaryMesh = new THREE.Mesh(tubeGeo, mats.bodyMat);
        group.add(primaryMesh);

        // Floating base disc
        const baseDisc = new THREE.Mesh(
          new THREE.CylinderGeometry(bodyWidth * 0.8, bodyWidth * 0.8, 0.08, 32),
          mats.chromeMat
        );
        baseDisc.position.set(0, -0.8, 0);
        group.add(baseDisc);

        // Base Glow Ring
        const glowRing = new THREE.Mesh(
          new THREE.TorusGeometry(bodyWidth * 0.85, 0.04, 16, 64),
          mats.ringMat
        );
        glowRing.rotation.x = Math.PI / 2;
        glowRing.position.set(0, -0.76, 0);
        group.add(glowRing);

        coreMesh = this.createCore('spherical', mats.coreMat, 0.3);
        coreMesh.position.set(0, -0.2, 0);
        group.add(coreMesh);
        break;
      }

      case 'character_pilot':
      case 'character_scientist':
      case 'character_diplomat':
      case 'character_android': {
        // Humanoid Slender Silhouette
        // Torso / Chest
        const torsoGeo = new THREE.CapsuleGeometry(0.35, 0.9, 16, 32);
        primaryMesh = new THREE.Mesh(torsoGeo, mats.bodyMat);
        primaryMesh.position.set(0, 0.2, 0);
        group.add(primaryMesh);

        // Head / Helmet
        const headGeo = new THREE.SphereGeometry(0.24, 32, 24);
        const head = new THREE.Mesh(headGeo, mats.bodyMat);
        head.position.set(0, 1.05, 0);
        group.add(head);

        // Visor / Lens Face
        const visorGeo = new THREE.SphereGeometry(0.2, 24, 16);
        visorGeo.scale(0.85, 0.55, 0.6);
        const visor = new THREE.Mesh(visorGeo, mats.smokedGlassMat);
        visor.position.set(0, 1.05, 0.16);
        group.add(visor);

        // Slender Legs
        const legLeft = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 1.1, 12, 24), mats.bodyMat);
        legLeft.position.set(-0.22, -0.9, 0);
        group.add(legLeft);

        const legRight = legLeft.clone();
        legRight.position.set(0.22, -0.9, 0);
        group.add(legRight);

        // Slender Arms with Data Lines
        const armLeft = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.9, 12, 24), mats.bodyMat);
        armLeft.position.set(-0.52, 0.1, 0);
        group.add(armLeft);

        const armRight = armLeft.clone();
        armRight.position.set(0.52, 0.1, 0);
        group.add(armRight);

        // Glowing Wrist Band
        const wristBand = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 12, 24), mats.ringMat);
        wristBand.position.set(-0.52, -0.3, 0);
        group.add(wristBand);

        // Core / Chest Pectoral Seal
        coreMesh = this.createCore(coreType, mats.coreMat, 0.18);
        coreMesh.position.set(0, 0.35, 0.32);
        group.add(coreMesh);
        break;
      }

      case 'creature_feline': {
        // Articulated Sleek Feline Body
        const spineGeo = new THREE.CapsuleGeometry(0.35, 1.8, 16, 32);
        spineGeo.rotateZ(Math.PI / 2);
        primaryMesh = new THREE.Mesh(spineGeo, mats.bodyMat);
        group.add(primaryMesh);

        // Feline Head
        const headGeo = new THREE.ConeGeometry(0.35, 0.6, 24);
        headGeo.rotateZ(-Math.PI / 2);
        const head = new THREE.Mesh(headGeo, mats.bodyMat);
        head.position.set(1.2, 0.25, 0);
        group.add(head);

        // Dual Blue Lens Eyes
        const eyeLeft = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), mats.coreMat);
        eyeLeft.position.set(1.35, 0.35, 0.15);
        group.add(eyeLeft);

        const eyeRight = eyeLeft.clone();
        eyeRight.position.set(1.35, 0.35, -0.15);
        group.add(eyeRight);

        // 4 Floating Magnetic Leg Struts
        const legPositions = [
          [0.7, -0.6, 0.35],
          [0.7, -0.6, -0.35],
          [-0.7, -0.6, 0.35],
          [-0.7, -0.6, -0.35]
        ];
        legPositions.forEach(pos => {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.03, 0.8, 16), mats.chromeMat);
          leg.position.set(pos[0], pos[1], pos[2]);
          leg.rotation.z = 0.15;
          group.add(leg);

          // Magnetic floating paw ring
          const pawRing = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 12, 24), mats.ringMat);
          pawRing.rotation.x = Math.PI / 2;
          pawRing.position.set(pos[0], pos[1] - 0.45, pos[2]);
          group.add(pawRing);
        });

        // Dorsal Energy Line
        coreMesh = this.createCore('cylindrical', mats.coreMat, 0.2);
        coreMesh.scale.set(1, 0.3, 4);
        coreMesh.position.set(0, 0.36, 0);
        group.add(coreMesh);
        break;
      }

      case 'creature_manta': {
        // Organic Manta Wing Shape
        const wingShape = new THREE.Shape();
        wingShape.moveTo(0, 2.4);
        wingShape.bezierCurveTo(1.6, 1.8, 3.4, 0.2, 3.6, -0.6);
        wingShape.bezierCurveTo(2.4, -0.8, 1.2, -1.6, 0, -2.2);
        wingShape.bezierCurveTo(-1.2, -1.6, -2.4, -0.8, -3.6, -0.6);
        wingShape.bezierCurveTo(-3.4, 0.2, -1.6, 1.8, 0, 2.4);

        const extrudeSettings = { depth: 0.25, bevelEnabled: true, bevelSegments: 6, steps: 1, bevelSize: 0.1, bevelThickness: 0.1 };
        const wingGeo = new THREE.ExtrudeGeometry(wingShape, extrudeSettings);
        wingGeo.rotateX(Math.PI / 2);
        wingGeo.scale(0.8, 0.8, 0.8);
        primaryMesh = new THREE.Mesh(wingGeo, mats.bodyMat);
        group.add(primaryMesh);

        // Glowing Ventral Core
        coreMesh = this.createCore('spherical', mats.coreMat, 0.65);
        coreMesh.position.set(0, -0.15, 0);
        group.add(coreMesh);
        break;
      }

      case 'creature_avian': {
        // Avian Fuselage + Translucent Wings
        const bodyGeo = new THREE.ConeGeometry(0.35, 1.8, 24);
        bodyGeo.rotateZ(Math.PI / 2);
        primaryMesh = new THREE.Mesh(bodyGeo, mats.bodyMat);
        group.add(primaryMesh);

        // Wing Blades
        const leftWing = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.04, 0.5), mats.chromeMat);
        leftWing.position.set(0, 0.1, 0.85);
        leftWing.rotation.y = 0.2;
        group.add(leftWing);

        const rightWing = leftWing.clone();
        rightWing.position.set(0, 0.1, -0.85);
        rightWing.rotation.y = -0.2;
        group.add(rightWing);

        // Chest Ring
        const chestRing = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.04, 16, 32), mats.ringMat);
        chestRing.position.set(0.3, -0.2, 0);
        group.add(chestRing);

        coreMesh = this.createCore('spherical', mats.coreMat, 0.25);
        coreMesh.position.set(0.3, -0.1, 0);
        group.add(coreMesh);
        break;
      }

      case 'creature_cephalopod': {
        // Abyssal Squid Mantle
        const mantleGeo = new THREE.ConeGeometry(0.7, 2.4, 32);
        mantleGeo.rotateX(-Math.PI / 2);
        primaryMesh = new THREE.Mesh(mantleGeo, mats.bodyMat);
        group.add(primaryMesh);

        // Head Spherical Bulb
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.65, 32, 24), mats.bodyMat);
        bulb.position.set(0, 0, -0.9);
        group.add(bulb);

        // Trailing Tentacles
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2;
          const tentGeo = new THREE.CylinderGeometry(0.04, 0.01, 2.2, 12);
          const tent = new THREE.Mesh(tentGeo, mats.chromeMat);
          tent.position.set(Math.cos(angle) * 0.45, Math.sin(angle) * 0.45, -2.0);
          tent.rotation.x = Math.PI / 2;
          group.add(tent);

          // Glowing tip
          const tip = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), mats.ringMat);
          tip.position.set(Math.cos(angle) * 0.45, Math.sin(angle) * 0.45, -3.1);
          group.add(tip);
        }

        // Ultraviolet Core
        coreMesh = this.createCore('toroidal', mats.coreMat, 0.5);
        coreMesh.position.set(0, 0, 0);
        group.add(coreMesh);
        break;
      }

      case 'arch_monolith_tower': {
        // Soaring Tapered Obelisk
        const towerGeo = new THREE.CylinderGeometry(0.2, 1.2, 6.0, 4);
        towerGeo.rotateY(Math.PI / 4);
        primaryMesh = new THREE.Mesh(towerGeo, mats.bodyMat);
        primaryMesh.position.set(0, 1.0, 0);
        group.add(primaryMesh);

        // Recessed Elliptical Cutout (Smoked glass inner)
        const cutGeo = new THREE.CylinderGeometry(0.1, 0.8, 5.2, 4);
        cutGeo.rotateY(Math.PI / 4);
        const cutMesh = new THREE.Mesh(cutGeo, mats.smokedGlassMat);
        cutMesh.position.set(0, 1.0, 0);
        group.add(cutMesh);

        // Floating base platform
        const baseGeo = new THREE.CylinderGeometry(2.0, 2.4, 0.25, 32);
        const base = new THREE.Mesh(baseGeo, mats.chromeMat);
        base.position.set(0, -2.2, 0);
        group.add(base);

        // Beacon Core on Top
        coreMesh = this.createCore('spherical', mats.coreMat, 0.4);
        coreMesh.position.set(0, 4.1, 0);
        group.add(coreMesh);
        break;
      }

      case 'arch_torus_station': {
        // Large Outer Torus Ring
        const stationGeo = new THREE.TorusGeometry(ringRadius * 1.5, 0.35, 32, 64);
        primaryMesh = new THREE.Mesh(stationGeo, mats.bodyMat);
        group.add(primaryMesh);

        // Inner Floating Glow Ring
        const innerGlow = new THREE.Mesh(
          new THREE.TorusGeometry(ringRadius * 1.0, 0.08, 24, 64),
          mats.ringMat
        );
        group.add(innerGlow);
        rings.push(innerGlow);

        // Central Fusion Hub Orb
        coreMesh = this.createCore('spherical', mats.coreMat, 0.8);
        group.add(coreMesh);

        // 4 Spokes
        for (let i = 0; i < 4; i++) {
          const spokeGeo = new THREE.CylinderGeometry(0.04, 0.04, ringRadius * 2.8, 16);
          const spoke = new THREE.Mesh(spokeGeo, mats.chromeMat);
          spoke.rotation.z = (i / 4) * Math.PI;
          group.add(spoke);
        }
        break;
      }

      case 'arch_biodome': {
        // Parabolic Biodome
        const domeGeo = new THREE.SphereGeometry(ringRadius * 1.3, 32, 24, 0, Math.PI * 2, 0, Math.PI / 2);
        primaryMesh = new THREE.Mesh(domeGeo, mats.smokedGlassMat);
        group.add(primaryMesh);

        // Exterior White Ribs
        for (let i = 0; i < 6; i++) {
          const ribGeo = new THREE.TorusGeometry(ringRadius * 1.3, 0.05, 16, 48, Math.PI);
          ribGeo.rotateY((i / 6) * Math.PI);
          const rib = new THREE.Mesh(ribGeo, mats.bodyMat);
          group.add(rib);
        }

        // Floating base perimeter
        const baseRing = new THREE.Mesh(
          new THREE.TorusGeometry(ringRadius * 1.35, 0.1, 16, 64),
          mats.chromeMat
        );
        baseRing.rotation.x = Math.PI / 2;
        group.add(baseRing);

        // Inner Bioluminescent Tree / Core
        coreMesh = this.createCore('crystalline', mats.coreMat, 0.6);
        coreMesh.position.set(0, 0.4, 0);
        group.add(coreMesh);
        break;
      }

      case 'arch_pylon_conduit':
      default: {
        // Tripod Monocoque Pylon
        const pylonGeo = new THREE.ConeGeometry(0.8, 5.0, 3);
        primaryMesh = new THREE.Mesh(pylonGeo, mats.bodyMat);
        primaryMesh.position.set(0, 0.5, 0);
        group.add(primaryMesh);

        // Plasma Orb at Summit
        coreMesh = this.createCore('spherical', mats.coreMat, 0.6);
        coreMesh.position.set(0, 3.2, 0);
        group.add(coreMesh);

        // Base Ring
        const ringGeo = new THREE.TorusGeometry(1.6, 0.08, 16, 48);
        ringGeo.rotateX(Math.PI / 2);
        const bRing = new THREE.Mesh(ringGeo, mats.ringMat);
        bRing.position.set(0, -1.9, 0);
        group.add(bRing);
        rings.push(bRing);
        break;
      }
    }

    // Add Magnetic Levitation Torus Rings around vehicle/structure
    if (ringCount > 0 && item.sculptArchetype !== 'arch_torus_station') {
      const spacing = bodyLength / (ringCount + 1);
      for (let i = 0; i < ringCount; i++) {
        const ringGeo = new THREE.TorusGeometry(ringRadius, 0.08, 24, 64);
        const ringMesh = new THREE.Mesh(ringGeo, mats.ringMat);
        ringMesh.name = `LevitationRing_${i}`;

        // Orient ring around Z axis or Y axis depending on object orientation
        if (
          item.sculptArchetype === 'speeder' ||
          item.sculptArchetype === 'manta_ship' ||
          item.sculptArchetype === 'creature_manta'
        ) {
          ringMesh.position.set(0, 0, -bodyLength / 2 + spacing * (i + 1));
          ringMesh.rotation.y = 0;
        } else if (item.sculptArchetype === 'arch_monolith_tower') {
          ringMesh.position.set(0, -1.2 + i * 1.8, 0);
          ringMesh.rotation.x = Math.PI / 2;
        } else {
          ringMesh.position.set(0, -0.4 + i * 0.8, 0);
          ringMesh.rotation.x = Math.PI / 2;
        }

        group.add(ringMesh);
        rings.push(ringMesh);

        animatables.push({
          object: ringMesh,
          type: i % 2 === 0 ? 'rotate_z' : 'rotate_x',
          speed: (0.4 + i * 0.2) * (i % 2 === 0 ? 1 : -1)
        });
      }
    }

    // Register Levitation animation on the root group
    if (params.levitationAnimation) {
      animatables.push({
        object: group,
        type: 'float_y',
        speed: 1.5,
        baseY: 0
      });
    }

    // Register Pulse animation on core
    if (params.pulseAnimation && coreMesh) {
      animatables.push({
        object: coreMesh,
        type: 'pulse_core',
        speed: 2.2
      });
    }

    // Apply global scale
    group.scale.set(params.scale || 1, params.scale || 1, params.scale || 1);

    return { group, primaryMesh, coreMesh, rings, animatables };
  }

  /**
   * Helper to build central quantum energy core
   */
  private static createCore(
    coreType: 'spherical' | 'toroidal' | 'crystalline' | 'cylindrical',
    mat: THREE.Material,
    radius: number
  ): THREE.Mesh {
    let geo: THREE.BufferGeometry;
    switch (coreType) {
      case 'toroidal':
        geo = new THREE.TorusGeometry(radius, radius * 0.35, 24, 48);
        break;
      case 'crystalline':
        geo = new THREE.OctahedronGeometry(radius, 0);
        break;
      case 'cylindrical':
        geo = new THREE.CylinderGeometry(radius * 0.7, radius * 0.7, radius * 2.2, 32);
        break;
      case 'spherical':
      default:
        geo = new THREE.SphereGeometry(radius, 32, 24);
        break;
    }
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = 'Beyond2126_EnergyCore';
    return mesh;
  }
}
