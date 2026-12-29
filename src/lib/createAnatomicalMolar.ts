import * as THREE from 'three';

export interface AnatomicalMolarAssets {
  group: THREE.Group;
  dispose: () => void;
}

/**
 * Generates subtle procedural enamel color & roughness maps using HTML5 Canvas
 * (perikymata horizontal micro-striations + organic mineralization variance).
 */
function createEnamelTextures(maxAnisotropy: number): {
  colorMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;

  // Color / Albedo Map (SRGB)
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  // Vertical gradient: warm dentin-tinted cervical third -> natural ivory mid -> translucent-ivory cusp tips
  const grad = cCtx.createLinearGradient(0, size, 0, 0);
  grad.addColorStop(0.0, '#DFD2B7');
  grad.addColorStop(0.18, '#E8DEC8');
  grad.addColorStop(0.45, '#F2ECE0');
  grad.addColorStop(0.78, '#F6F3EA');
  grad.addColorStop(1.0, '#EFECE2');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, size, size);

  // Subtle horizontal perikymata enamel growth lines
  for (let y = 0; y < size; y += 3) {
    const wave = Math.sin(y * 0.21) * 0.5 + 0.5;
    cCtx.fillStyle =
      wave > 0.5 ? `rgba(255, 253, 246, ${0.035 * wave})` : `rgba(186, 170, 138, ${0.03 * (1 - wave)})`;
    cCtx.fillRect(0, y, size, 2);
  }

  // Faint organic mineral mottling
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 4 + rand() * 18;
    const warm = rand() > 0.45;
    cCtx.fillStyle = warm ? 'rgba(235, 224, 198, 0.04)' : 'rgba(255, 255, 250, 0.045)';
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.ClampToEdgeWrapping;
  colorMap.anisotropy = maxAnisotropy;

  // Roughness Map (linear): glossy mid/cusp enamel, slightly rougher cervical neck
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const rGrad = rCtx.createLinearGradient(0, size, 0, 0);
  rGrad.addColorStop(0.0, 'rgb(112,112,112)'); // ~0.44 near CEJ
  rGrad.addColorStop(0.22, 'rgb(58,58,58)'); // ~0.23 lower body
  rGrad.addColorStop(0.65, 'rgb(40,40,40)'); // ~0.16 polished crown bulge
  rGrad.addColorStop(1.0, 'rgb(64,64,64)'); // ~0.25 occlusal table
  rCtx.fillStyle = rGrad;
  rCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    const v = 140 + Math.floor(Math.sin(y * 0.4) * 18);
    rCtx.fillStyle = `rgba(${v},${v},${v},0.06)`;
    rCtx.fillRect(0, y, size, 1);
  }

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;
  roughnessMap.anisotropy = maxAnisotropy;

  return { colorMap, roughnessMap };
}

/**
 * Generates warm matte cementum texture for the root trunk & roots.
 */
function createCementumTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0.0, '#D4C3A2');
  grad.addColorStop(0.55, '#CBB68F');
  grad.addColorStop(1.0, '#BFA67B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle longitudinal fibrous striations
  for (let x = 0; x < size; x += 2) {
    const a = 0.03 + (Math.sin(x * 0.55) * 0.5 + 0.5) * 0.035;
    ctx.fillStyle = `rgba(120, 96, 62, ${a.toFixed(3)})`;
    ctx.fillRect(x, 0, 1, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Soft radial contact shadow canvas texture beneath the floating tooth.
 */
function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  g.addColorStop(0.0, 'rgba(0, 0, 0, 0.55)');
  g.addColorStop(0.45, 'rgba(0, 0, 0, 0.22)');
  g.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

/**
 * Averages vertex normals across the u = 0 / u = uSegs wraparound seam so
 * glossy enamel & root surfaces show zero vertical specular crease.
 */
function smoothWraparoundNormals(geo: THREE.BufferGeometry, uSegs: number, vSegs: number): void {
  geo.computeVertexNormals();
  const nAttr = geo.getAttribute('normal') as THREE.BufferAttribute;
  const rowLen = uSegs + 1;
  const nA = new THREE.Vector3();
  const nB = new THREE.Vector3();
  for (let iv = 0; iv <= vSegs; iv++) {
    const i0 = iv * rowLen;
    const i1 = i0 + uSegs;
    nA.fromBufferAttribute(nAttr, i0);
    nB.fromBufferAttribute(nAttr, i1);
    nA.add(nB).normalize();
    nAttr.setXYZ(i0, nA.x, nA.y, nA.z);
    nAttr.setXYZ(i1, nA.x, nA.y, nA.z);
  }
  nAttr.needsUpdate = true;
}

/**
 * Builds a realistic sculpted molar crown using a parametric closed surface:
 * - Rounded squarish-oval cross section (mesiodistally wider)
 * - Scalloped cervical constriction (CEJ) with tucked underside lip
 * - Buccal / lingual height-of-contour bulge
 * - 4 anatomical cusps + central fossa & developmental grooves
 * - Seamless rim continuity and averaged wraparound normals
 */
function buildCrownGeometry(): THREE.BufferGeometry {
  const uSegs = 88; // radial
  const vSegs = 58; // cervical lip -> lateral wall -> occlusal rim -> central fossa

  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const colorTmp = new THREE.Color();
  const cCervical = new THREE.Color('#D8C8A7');
  const cMid = new THREE.Color('#F5F0E4');
  const cCusp = new THREE.Color('#FBF9F4');
  const cFissure = new THREE.Color('#CCBA97');

  const cusps = [
    { angle: Math.PI * 0.25, h: 0.24, r: 0.56, spread: 0.39 }, // mesiobuccal
    { angle: Math.PI * 0.77, h: 0.22, r: 0.55, spread: 0.38 }, // distobuccal
    { angle: Math.PI * 1.24, h: 0.21, r: 0.54, spread: 0.37 }, // distolingual
    { angle: Math.PI * 1.76, h: 0.26, r: 0.57, spread: 0.4 }, // mesiolingual (slightly taller)
  ];

  // Helper returning exact occlusal height + fissure depth at (px, pz, s)
  const evalOcclusal = (px: number, pz: number, s: number) => {
    let oy = 0.58 - 0.21 * Math.sin(s * Math.PI * 0.5);
    for (const c of cusps) {
      const cx = Math.cos(c.angle) * c.r * (1.07 + 0.04 * Math.cos(c.angle - 0.3));
      const cz = Math.sin(c.angle) * c.r * (0.94 - 0.03 * Math.sin(c.angle * 2));
      const dx = px - cx;
      const dz = pz - cz;
      const dist2 = dx * dx + dz * dz;
      oy += c.h * Math.exp(-dist2 / (c.spread * c.spread));
    }
    const centralSulcus = Math.exp(-(pz * pz) / 0.0085) * Math.exp(-(px * px) / 0.42);
    const crossSulcus = Math.exp(-(px * px) / 0.0075) * Math.exp(-(pz * pz) / 0.34);
    const pit = Math.exp(-(px * px + pz * pz) / 0.032);
    const grooveDepth = Math.min(1, centralSulcus * 0.72 + crossSulcus * 0.58 + pit * 0.38);
    oy -= grooveDepth * 0.14;
    return { oy, grooveDepth };
  };

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs;

    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      const theta = u * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      // Squarish-oval superellipse profile (molar cross-section)
      const p = 2.6;
      const se = Math.pow(Math.pow(Math.abs(cosT), p) + Math.pow(Math.abs(sinT), p), -1 / p);
      // Slight buccal/lingual asymmetry (realistic mandibular molar)
      const asymX = 1.07 + 0.04 * Math.cos(theta - 0.3);
      const asymZ = 0.94 - 0.03 * Math.sin(theta * 2);

      // Exact rim target height so lateral wall meets occlusal surface seamlessly
      const rimX = cosT * se * 0.91 * asymX;
      const rimZ = sinT * se * 0.91 * asymZ;
      const rimSample = evalOcclusal(rimX, rimZ, 0);

      let radiusScale: number;
      let y: number;
      let grooveDepth = 0;

      // Subtle scalloped CEJ line at bottom of crown
      const cejWave = 0.062 * Math.cos(theta * 2);

      if (v < 0.05) {
        // Short inward cervical collar cap so orbiting underneath shows no hollow edge
        const ct = v / 0.05;
        radiusScale = 0.58 + (0.73 - 0.58) * ct;
        y = -0.34 + cejWave;
      } else if (v <= 0.62) {
        // Lateral wall: cervical neck -> height-of-contour bulge -> occlusal marginal rim
        const t = (v - 0.05) / 0.57;
        const neck = 0.73;
        const bulge = 1.035;
        const rim = 0.91;
        const sideCurve =
          neck +
          (bulge - neck) * Math.sin(Math.pow(t, 0.78) * Math.PI * 0.62) +
          (rim - bulge) * Math.pow(Math.max(0, t - 0.42) / 0.58, 1.85);
        radiusScale = sideCurve;

        // Vertical developmental grooves running subtly down buccal & lingual faces
        const facialGroove = Math.pow(Math.max(0, Math.cos(theta * 2 + Math.PI)), 10);
        radiusScale -= 0.052 * facialGroove * Math.pow(t, 1.2);

        // Gentle lobe contours corresponding to the 4 cusps
        let lobe = 0;
        for (const c of cusps) {
          const d = Math.cos(theta - c.angle);
          lobe += Math.pow(Math.max(0, d), 6) * 0.04;
        }
        radiusScale += lobe * Math.sin(t * Math.PI * 0.96);

        // Smooth vertical interpolation directly into exact rimSample.oy at t = 1
        const bottomY = -0.34 + cejWave;
        const smoothBlend = Math.pow(t, 1.15);
        y = bottomY + (rimSample.oy - bottomY) * (0.86 * t + 0.14 * smoothBlend);
      } else {
        // Occlusal surface: rim (v=0.62) inward to central fossa (v=1.0)
        const s = (v - 0.62) / 0.38; // 0 = rim, 1 = center
        radiusScale = 0.91 * (1 - s);

        const px = cosT * se * radiusScale * asymX;
        const pz = sinT * se * radiusScale * asymZ;
        const occ = evalOcclusal(px, pz, s);
        y = occ.oy;
        grooveDepth = occ.grooveDepth;
      }

      const x = cosT * se * radiusScale * asymX;
      const z = sinT * se * radiusScale * asymZ;

      positions.push(x, y, z);
      uvs.push(u * 2, Math.min(1, v / 0.75));

      // Subtle anatomical vertex color tinting
      if (v <= 0.62) {
        const t = Math.max(0, (v - 0.05) / 0.57);
        if (t < 0.35) {
          colorTmp.copy(cCervical).lerp(cMid, t / 0.35);
        } else {
          colorTmp.copy(cMid).lerp(cCusp, (t - 0.35) / 0.65);
        }
        if (t > 0.92) {
          colorTmp.lerp(cFissure, rimSample.grooveDepth * 0.55 * ((t - 0.92) / 0.08));
        }
      } else {
        colorTmp.copy(cCusp).lerp(cFissure, grooveDepth * 0.85);
      }
      colors.push(colorTmp.r, colorTmp.g, colorTmp.b);
    }
  }

  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * (uSegs + 1) + iu;
      const b = a + 1;
      const c = a + (uSegs + 1);
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  smoothWraparoundNormals(geo, uSegs, vSegs);
  return geo;
}

/**
 * Builds one anatomically curved, buccolingually flattened molar root along a spline.
 */
function buildCurvedRootGeometry(
  curve: THREE.CatmullRomCurve3,
  radiusXStart: number,
  radiusZStart: number,
  tSegs = 40,
  rSegs = 28
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(tSegs, false);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= tSegs; i++) {
    const t = i / tSegs;
    const p = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];

    // Natural smooth organic root taper rounded cleanly at the apical tip
    const taper = Math.pow(1 - t, 0.56);
    const tipCap = t > 0.9 ? Math.cos(((t - 0.9) / 0.1) * Math.PI * 0.48) : 1;
    const rx = Math.max(0.008, radiusXStart * taper * tipCap);
    const rz = Math.max(0.008, radiusZStart * taper * tipCap);

    for (let j = 0; j <= rSegs; j++) {
      const u = j / rSegs;
      const ang = u * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);

      // Subtle developmental longitudinal depression along mesial/distal flat side
      const groove = 1 - 0.08 * Math.pow(Math.abs(ca), 4) * Math.sin(t * Math.PI);

      const lx = ca * rx * groove;
      const lz = sa * rz;

      const vx = p.x + N.x * lx + B.x * lz;
      const vy = p.y + N.y * lx + B.y * lz;
      const vz = p.z + N.z * lx + B.z * lz;

      positions.push(vx, vy, vz);
      uvs.push(u, t);
    }
  }

  for (let i = 0; i < tSegs; i++) {
    for (let j = 0; j < rSegs; j++) {
      const a = i * (rSegs + 1) + j;
      const b = a + 1;
      const c = a + (rSegs + 1);
      const d = c + 1;
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  smoothWraparoundNormals(geo, rSegs, tSegs);
  return geo;
}

/**
 * Builds the root trunk collar seamlessly joining the crown's CEJ to the furcation saddle.
 */
function buildRootTrunkGeometry(): THREE.BufferGeometry {
  const uSegs = 64;
  const vSegs = 20;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= vSegs; iv++) {
    const t = iv / vSegs; // 0 = top inside crown CEJ, 1 = furcation base
    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      const theta = u * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      const p = 2.5;
      const se = Math.pow(Math.pow(Math.abs(cosT), p) + Math.pow(Math.abs(sinT), p), -1 / p);
      const asymX = 1.03;
      const asymZ = 0.91;

      const scale = 0.72 * (1 - t * 0.14);
      // Slight furcation pinch along buccal/lingual center
      const pinch = 1 - 0.18 * Math.pow(Math.abs(sinT), 3) * t;
      const cejWave = 0.055 * Math.cos(theta * 2) * (1 - t);

      const x = cosT * se * scale * asymX;
      const z = sinT * se * scale * asymZ * pinch;
      const y = -0.25 + cejWave - t * 0.56;

      positions.push(x, y, z);
      uvs.push(u * 2, t);
    }
  }

  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * (uSegs + 1) + iu;
      const b = a + 1;
      const c = a + (uSegs + 1);
      const d = c + 1;
      // t increases downward (-Y), so (a, b, c) / (b, d, c) produces outward normals
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  smoothWraparoundNormals(geo, uSegs, vSegs);
  return geo;
}

/**
 * Assembles the complete multi-part anatomical human molar tooth (`THREE.Group`).
 */
export function createAnatomicalMolar(maxAnisotropy: number, isSoftwareGl: boolean): AnatomicalMolarAssets {
  const group = new THREE.Group();
  group.name = 'AnatomicalMolar';

  const { colorMap, roughnessMap } = createEnamelTextures(maxAnisotropy);
  const cementumMap = createCementumTexture(maxAnisotropy);
  const shadowMap = createContactShadowTexture();

  // 1. Living Enamel PBR Material (glossy ivory-white with warm subsurface feel)
  const enamelMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    vertexColors: true,
    map: colorMap,
    roughnessMap,
    roughness: 0.9, // multiplied by roughnessMap (~0.16–0.42 effective)
    metalness: 0.0,
    clearcoat: isSoftwareGl ? 0.55 : 0.92,
    clearcoatRoughness: 0.14,
    reflectivity: 0.72,
    sheen: 0.28,
    sheenColor: new THREE.Color('#FFF5DF'),
    sheenRoughness: 0.55,
    envMapIntensity: 1.12,
  });

  // 2. Cementum / Root Material (matte warmer ivory-ochre, >=0.30 rougher than enamel)
  const cementumMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6d8bc,
    map: cementumMap,
    roughness: 0.62,
    metalness: 0.0,
    clearcoat: 0.08,
    clearcoatRoughness: 0.55,
    envMapIntensity: 0.55,
  });

  // 3. Subtle dark micro apical foramen accent material
  const apexMat = new THREE.MeshStandardMaterial({
    color: 0x5c4730,
    roughness: 0.9,
    metalness: 0.0,
  });

  // Part A: Sculpted Enamel Crown
  const crownGeo = buildCrownGeometry();
  const crownMesh = new THREE.Mesh(crownGeo, enamelMat);
  crownMesh.castShadow = !isSoftwareGl;
  crownMesh.receiveShadow = !isSoftwareGl;
  crownMesh.name = 'MolarCrown';
  group.add(crownMesh);

  // Part B: Root Trunk Collar (CEJ)
  const trunkGeo = buildRootTrunkGeometry();
  const trunkMesh = new THREE.Mesh(trunkGeo, cementumMat);
  trunkMesh.castShadow = !isSoftwareGl;
  trunkMesh.receiveShadow = !isSoftwareGl;
  trunkMesh.name = 'RootTrunk';
  group.add(trunkMesh);

  // Part C: Curved Mesial Root (slightly longer, graceful distal curve)
  const mesialCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.32, -0.58, 0.02),
    new THREE.Vector3(-0.42, -1.04, 0.04),
    new THREE.Vector3(-0.40, -1.52, -0.02),
    new THREE.Vector3(-0.22, -1.96, -0.09),
  ]);
  const mesialGeo = buildCurvedRootGeometry(mesialCurve, 0.25, 0.44);
  const mesialRoot = new THREE.Mesh(mesialGeo, cementumMat);
  mesialRoot.castShadow = !isSoftwareGl;
  mesialRoot.receiveShadow = !isSoftwareGl;
  mesialRoot.name = 'MesialRoot';
  group.add(mesialRoot);

  // Part D: Curved Distal Root (slightly straighter, graceful sweep)
  const distalCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.32, -0.58, -0.02),
    new THREE.Vector3(0.45, -1.02, -0.03),
    new THREE.Vector3(0.50, -1.46, 0.01),
    new THREE.Vector3(0.40, -1.86, 0.04),
  ]);
  const distalGeo = buildCurvedRootGeometry(distalCurve, 0.24, 0.41);
  const distalRoot = new THREE.Mesh(distalGeo, cementumMat);
  distalRoot.castShadow = !isSoftwareGl;
  distalRoot.receiveShadow = !isSoftwareGl;
  distalRoot.name = 'DistalRoot';
  group.add(distalRoot);

  // Part E: Furcation Saddle Bridge (fills inner root arch smoothly)
  const bridgeGeo = new THREE.SphereGeometry(0.42, 24, 18);
  bridgeGeo.scale(0.95, 0.56, 0.88);
  const bridgeMesh = new THREE.Mesh(bridgeGeo, cementumMat);
  bridgeMesh.position.set(0, -0.68, 0);
  bridgeMesh.name = 'FurcationSaddle';
  group.add(bridgeMesh);

  // Part F: Subtle Apical Foramen tips
  const apexGeo = new THREE.SphereGeometry(0.032, 12, 10);
  const mesialApex = new THREE.Mesh(apexGeo, apexMat);
  mesialApex.position.set(-0.22, -1.96, -0.09);
  const distalApex = new THREE.Mesh(apexGeo, apexMat);
  distalApex.position.set(0.40, -1.86, 0.04);
  group.add(mesialApex, distalApex);

  // Center vertically around geometric midpoint for balanced 360° orbit inspection
  const box = new THREE.Box3().setFromObject(group);
  const center = new THREE.Vector3();
  box.getCenter(center);
  group.position.sub(center);

  // Wrap in pivot group so hovering bob & initial entrance tilt cleanly around origin
  const rootGroup = new THREE.Group();
  rootGroup.name = 'MolarPivot';
  rootGroup.add(group);

  // Subtle Contact Shadow disc placed beneath the tooth
  const shadowGeo = new THREE.PlaneGeometry(2.6, 2.6);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowMap,
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -1.78;
  shadowPlane.name = 'ContactShadow';
  rootGroup.add(shadowPlane);

  const dispose = () => {
    crownGeo.dispose();
    trunkGeo.dispose();
    mesialGeo.dispose();
    distalGeo.dispose();
    bridgeGeo.dispose();
    apexGeo.dispose();
    shadowGeo.dispose();
    enamelMat.dispose();
    cementumMat.dispose();
    apexMat.dispose();
    shadowMat.dispose();
    colorMap.dispose();
    roughnessMap.dispose();
    cementumMap.dispose();
    shadowMap.dispose();
  };

  return { group: rootGroup, dispose };
}
