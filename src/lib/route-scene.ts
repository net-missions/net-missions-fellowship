// The 3D model behind the route map: ground, streets, houses, and the red line to the church.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import logo from '@/assets/net_logo.png';
import houses from '@/content/houses.json';
import { INK, SHIRT } from '@/lib/ink';
import { distanceTo, divide, EAST, heightAt, NORTH, roads, routeLine, soften, SOUTH, WEST, within, woods, type Spot } from '@/lib/route-map';

export type LabelName = 'start' | 'church' | 'hotel' | 'mission' | 'cityHall' | 'strip' | 'amphitheater' | 'road' | 'avenue';
export type RouteScene = { play: () => void; zoom: (by: number) => void; turn: (by: number) => void; dispose: () => void };

const GROUND = { town: '#cdd2bf', woods: '#9fc299', lot: '#d8c7a4' };
const EARTH = '#1b4055';
const RED = SHIRT;
const WIDTH = { main: 9, street: 6, lane: 5, path: 2.2 };
// The jeepney pulls up at the shed first, and the line sets off as it stops.
const ARRIVING = 2.2;
const SETS_OFF = 2;
const SECONDS = 7;
// The view that takes in the whole route. Angles are measured from standing due north of what you
// look at: below zero is further east, above zero further west. Tilt 0 looks straight down.
const WHOLE = { angle: -0.95, tilt: 0.92 };
// On a tall screen it is seen from behind the church, so the way runs down the screen instead of across it.
const WHOLE_TALL = { angle: -2.7, tilt: 0.84 };
// The tour: where the camera stands at each second, and what it looks at.
type Shot = { at: number; look: 'shed' | 'line' | 'church' | 'whole'; angle: number; tilt: number; distance: number };
const TOUR: Shot[] = [
  { at: 0, look: 'shed', angle: -0.4, tilt: 1.27, distance: 66 },
  { at: 2.4, look: 'shed', angle: -0.1, tilt: 1.2, distance: 52 },
  { at: 3.8, look: 'line', angle: 0.45, tilt: 1.02, distance: 82 },
  { at: 6, look: 'line', angle: 0.1, tilt: 0.98, distance: 82 },
  { at: 8, look: 'line', angle: -0.6, tilt: 1.02, distance: 74 },
  { at: 9.6, look: 'church', angle: -1.5, tilt: 1.2, distance: 52 },
  { at: 12.4, look: 'church', angle: -1.75, tilt: 1.24, distance: 46 },
  { at: 13.6, look: 'whole', ...WHOLE, distance: 0 },
];

// The middle of the church hall, set back from the lane as in the church's drone photo.
const HALL: Spot = [-19, 7.5];

const low = heightAt(0, 0);
const ground = (x: number, y: number) => (heightAt(x, y) - low) * 1.25;
const place = ([x, y]: Spot, up = 0) => new THREE.Vector3(x, ground(x, y) + up, -y);
const ease = (t: number) => t * t * (3 - 2 * t);

// A flat strip along a line, lying on the ground.
const strip = (line: Spot[], width: number, up: number) => {
  const at: number[] = [];
  const index: number[] = [];
  line.forEach(([x, y], i) => {
    const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]];
    const size = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [nx, ny] = [(-(b[1] - a[1]) / size) * (width / 2), ((b[0] - a[0]) / size) * (width / 2)];
    for (const side of [1, -1]) at.push(...place([x + nx * side, y + ny * side], up).toArray());
    if (i) index.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1);
  });
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  shape.setIndex(index);
  shape.computeVertexNormals();
  return shape;
};

const sign = (text: string) => {
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [1024, 256];
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 1024, 256);
  ctx.fillStyle = '#1f6b4a';
  ctx.font = '700 88px "Outfit Variable", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 512, 132, 940);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
};

export const createRouteScene = (
  box: HTMLElement,
  canvas: HTMLCanvasElement,
  labels: Partial<Record<LabelName, HTMLElement | null>>,
  still: boolean,
  onLost: () => void,
): RouteScene => {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 5, 3000);
  const flat = (color: string) => new THREE.MeshLambertMaterial({ color });
  const inkLine = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.6 });

  scene.add(new THREE.HemisphereLight('#ffffff', '#c3d3d6', 2.1));
  const sun = new THREE.DirectionalLight('#fff6e6', 1.9);
  // A morning sun, from the east, so the front of the church is lit as it is before a Sunday service.
  sun.position.set(230, 320, -90);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -420, right: 420, top: 420, bottom: -420, near: 10, far: 900 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.6;
  scene.add(sun);

  const add = (shape: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D = scene, inked = true) => {
    const mesh = new THREE.Mesh(shape, material);
    mesh.castShadow = mesh.receiveShadow = true;
    if (inked) mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(shape, 25), inkLine));
    parent.add(mesh);
    return mesh;
  };

  // The ground, cut out like a slab of cake.
  const [wide, deep] = [EAST - WEST, NORTH - SOUTH];
  const land = new THREE.PlaneGeometry(wide, deep, Math.round(wide / 5), Math.round(deep / 5));
  const spots = land.attributes.position;
  const [town, grove, sand] = [GROUND.town, GROUND.woods, GROUND.lot].map((c) => new THREE.Color(c));
  const shade = new THREE.Color();
  const shades: number[] = [];
  for (let i = 0; i < spots.count; i++) {
    const p: Spot = [spots.getX(i) + (WEST + EAST) / 2, spots.getY(i) + (SOUTH + NORTH) / 2];
    spots.setXYZ(i, ...(place(p).toArray() as [number, number, number]));
    const depth = Math.max(...woods.map((w) => distanceTo(p, [...w, w[0]]) * (within(p, w) ? 1 : -1)));
    shade.copy(town).lerp(grove, THREE.MathUtils.smoothstep(depth, -14, 6));
    shade.lerp(sand, 1 - THREE.MathUtils.smoothstep(Math.hypot(p[0] - HALL[0], p[1] - HALL[1]), 14, 26));
    shades.push(shade.r, shade.g, shade.b);
  }
  land.setAttribute('color', new THREE.Float32BufferAttribute(shades, 3));
  land.computeVertexNormals();
  add(land, new THREE.MeshLambertMaterial({ vertexColors: true }), scene, false).castShadow = false;

  const FLOOR = -16;
  const rim = divide([[WEST, SOUTH], [EAST, SOUTH], [EAST, NORTH], [WEST, NORTH], [WEST, SOUTH]], 5);
  const side = new THREE.BufferGeometry();
  side.setAttribute('position', new THREE.Float32BufferAttribute(rim.flatMap((p) => [...place(p).toArray(), p[0], FLOOR, -p[1]]), 3));
  side.setIndex(rim.slice(1).flatMap((_, i) => [2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3]));
  side.computeVertexNormals();
  add(side, new THREE.MeshLambertMaterial({ color: EARTH, side: THREE.DoubleSide }), scene, false).castShadow = false;

  // Streets, each with a soft edge under it.
  const paint = (color: string, order: number) => {
    const material = new THREE.MeshLambertMaterial({ color, polygonOffset: true, polygonOffsetFactor: -order, polygonOffsetUnits: -order * 4 });
    return { material, order };
  };
  const edge = paint('#93a6ad', 1);
  const road = paint('#ffffff', 2);
  const onStreet = (shape: THREE.BufferGeometry, { material, order }: ReturnType<typeof paint>) => {
    const mesh = add(shape, material, scene, false);
    mesh.castShadow = false;
    mesh.renderOrder = order;
  };
  const cap = ([x, y]: Spot, size: number, up: number) => {
    const disc = new THREE.CircleGeometry(size / 2, 20).rotateX(-Math.PI / 2);
    return disc.translate(...(place([x, y], up).toArray() as [number, number, number]));
  };
  for (const { kind, points } of roads) {
    const line = divide(soften(points, 5), 4);
    for (const [extra, coat, up] of [[1.6, edge, 0.15], [0, road, 0.3]] as const) {
      if (kind === 'path' && extra) continue;
      onStreet(strip(line, WIDTH[kind] + extra, up), coat);
      for (const end of [line[0], line[line.length - 1]]) {
        const [x, y] = end;
        if (x > WEST + 3 && x < EAST - 3 && y > SOUTH + 3 && y < NORTH - 3) onStreet(cap(end, WIDTH[kind] + extra, up), coat);
      }
    }
  }

  // Every house on Microsoft's building map. It has outlines but no heights, so those are a guess
  // from the size, and the roofs take their colours from the church's drone photo of the area.
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const outlines = houses.outlines.map((flatList) => flatList.reduce<Spot[]>((all, n, i) => (i % 2 ? all : [...all, [n, flatList[i + 1]]]), []));
  const landmark = Object.values(houses.named);
  const roofs = ['#b5573a', '#a8674c', '#c9d1d4', '#dfe4e5', '#f4f3ee', '#b9c4c8', '#c47a5c', '#ffffff', '#bfc9c4', '#7f9fb8'];
  const walls = ['#f3ede0', '#e6e2d8', '#dcdcd6', '#f7f4ec', '#e9dcc4'];
  const solids: THREE.BufferGeometry[] = [];
  const edges: THREE.BufferGeometry[] = [];
  const build = (shape: THREE.BufferGeometry, color: string) => {
    const plain = shape.index ? shape.toNonIndexed() : shape;
    plain.deleteAttribute('uv');
    const { r, g, b } = new THREE.Color(color);
    plain.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: plain.attributes.position.count }, () => [r, g, b]).flat(), 3));
    solids.push(plain);
    edges.push(new THREE.EdgesGeometry(plain, 25));
  };
  outlines.forEach((points, i) => {
    const size = Math.abs(THREE.ShapeUtils.area(points.map(([x, y]) => new THREE.Vector2(x, y))));
    const base = Math.min(...points.map(([x, y]) => ground(x, y)));
    const top = Math.max(...points.map(([x, y]) => ground(x, y)));
    const special = landmark.includes(i) && i !== houses.named.corner;
    // Low beside the route, so the way stays in view.
    const beside = distanceTo(points[0], routeLine) < 26;
    const tall = i === houses.named.hotel || i === houses.named.cityHall ? 14 : beside ? 3.4 : size < 45 ? 2.8 : size > 500 ? 7 : 3.4 + random() * 3;
    const wall = special ? '#f0d9a8' : walls[Math.floor(random() * walls.length)];
    const roof = i === houses.named.corner ? '#a8806a' : special ? '#e3c27f' : roofs[Math.floor(random() * roofs.length)];
    const prism = (line: Spot[], depth: number, up: number) =>
      new THREE.ExtrudeGeometry(new THREE.Shape(line.map(([x, y]) => new THREE.Vector2(x, y))), { depth, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, up, 0);
    build(prism(points, tall + top - base, base), wall);
    const eaves = top + tall;
    if (points.length !== 4 || special || size > 700) {
      build(prism(points, 0.7, eaves), roof);
      return;
    }
    // A four-cornered house gets a pitched roof along its longer side, a little wider than its walls.
    const [a, b, c, d] = Math.hypot(points[1][0] - points[0][0], points[1][1] - points[0][1]) > Math.hypot(points[2][0] - points[1][0], points[2][1] - points[1][1]) ? points : [points[1], points[2], points[3], points[0]];
    const middle: Spot = [(a[0] + b[0] + c[0] + d[0]) / 4, (a[1] + b[1] + c[1] + d[1]) / 4];
    const wider = ([x, y]: Spot): Spot => {
      const far = Math.hypot(x - middle[0], y - middle[1]);
      return [middle[0] + ((x - middle[0]) * (far + 0.8)) / far, middle[1] + ((y - middle[1]) * (far + 0.8)) / far];
    };
    const [A, B, C, D] = [a, b, c, d].map(wider);
    const pitch = Math.min(3, Math.hypot(b[0] - c[0], b[1] - c[1]) * 0.24);
    const at = ([x, y]: Spot, up: number) => [x, eaves + up, -y];
    const [E, F] = [at([(A[0] + D[0]) / 2, (A[1] + D[1]) / 2], pitch), at([(B[0] + C[0]) / 2, (B[1] + C[1]) / 2], pitch)];
    const [p, q, s, t] = [at(A, 0), at(B, 0), at(C, 0), at(D, 0)];
    // Outlines run either way round, so the slopes are wound to face up whichever it is.
    const faces = [p, q, F, p, F, E, s, t, E, s, E, F, q, s, F, t, p, E, p, t, s, p, s, q];
    if (THREE.ShapeUtils.area([A, B, C, D].map(([x, y]) => new THREE.Vector2(x, y))) < 0) {
      for (let k = 0; k < faces.length; k += 3) [faces[k + 1], faces[k + 2]] = [faces[k + 2], faces[k + 1]];
    }
    const hat = new THREE.BufferGeometry();
    hat.setAttribute('position', new THREE.Float32BufferAttribute(faces.flat(), 3));
    hat.computeVertexNormals();
    build(hat, roof);
  });
  add(mergeGeometries(solids), new THREE.MeshLambertMaterial({ vertexColors: true }), scene, false);
  scene.add(new THREE.LineSegments(mergeGeometries(edges), new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.34 })));
  [...solids, ...edges].forEach((g) => g.dispose());

  // Trees where the map shows woods: mostly coconut palms, as in the drone photo.
  const trees: { at: Spot; size: number }[] = [];
  const palms: { at: Spot; size: number }[] = [];
  for (const wood of woods) {
    const [xs, ys] = [wood.map((p) => p[0]), wood.map((p) => p[1])];
    const [x0, x1] = [Math.max(WEST + 5, Math.min(...xs)), Math.min(EAST - 5, Math.max(...xs))];
    const [y0, y1] = [Math.max(SOUTH + 5, Math.min(...ys)), Math.min(NORTH - 5, Math.max(...ys))];
    for (let x = x0; x < x1; x += 11) {
      for (let y = y0; y < y1; y += 11) {
        const at: Spot = [x + random() * 8, y + random() * 8];
        const clear =
          within(at, wood) &&
          Math.hypot(at[0] - HALL[0], at[1] - HALL[1]) > 24 &&
          roads.every((r) => distanceTo(at, r.points) > 7) &&
          outlines.every((o) => Math.hypot(at[0] - o[0][0], at[1] - o[0][1]) > 40 || (!within(at, o) && distanceTo(at, [...o, o[0]]) > 4));
        if (clear) (random() < 0.62 ? palms : trees).push({ at, size: 3.2 + random() * 1.8 });
      }
    }
  }
  // The big trees around the lot, and the tall ones behind the block wall at the corner.
  for (const at of [[-25, 30], [-36, 24], [-42, 10]] as Spot[]) trees.push({ at, size: 5 });
  for (const at of [[-29, -13], [-36, -6], [-20, -17]] as Spot[]) palms.push({ at, size: 4.6 });
  for (const at of [[-88, 163], [-97, 167], [-107, 166]] as Spot[]) trees.push({ at, size: 5 });

  const move = new THREE.Object3D();
  const tone = new THREE.Color();
  const plant = (shape: THREE.BufferGeometry, material: THREE.Material, spots: typeof trees, tall: (size: number) => [up: number, width: number, height: number]) => {
    const mesh = new THREE.InstancedMesh(shape, material, spots.length);
    spots.forEach(({ at, size }, i) => {
      const [up, width, height] = tall(size);
      move.position.copy(place(at, up));
      move.scale.set(width, height, width);
      move.rotation.y = i * 2.4;
      move.updateMatrix();
      mesh.setMatrixAt(i, move.matrix);
      mesh.setColorAt(i, tone.setScalar(0.84 + ((i * 37) % 10) / 45));
    });
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
  };
  const bark = flat('#93765a');
  // A broad tree: a few leafy clumps, so it still looks like one up close.
  const clumps = mergeGeometries(
    [[0, 0.2, 0, 0.78], [0.5, -0.12, 0.2, 0.55], [-0.45, -0.05, 0.3, 0.56], [0.05, -0.15, -0.52, 0.56], [0.2, 0.55, 0.12, 0.5]].map(([x, y, z, size]) =>
      new THREE.IcosahedronGeometry(size, 1).translate(x, y, z),
    ),
  );
  plant(clumps, flat('#6fa377'), trees, (s) => [s * 1.4, s, s * 1.12]);
  plant(new THREE.CylinderGeometry(0.13, 0.18, 1, 6), bark, trees, (s) => [s * 0.35, s, s]);
  // One palm, a unit wide: a leaning trunk and a crown of drooping fronds.
  const lean = (up: number) => 0.32 * up * up;
  const trunk = new THREE.CylinderGeometry(0.05, 0.09, 1, 6, 5).translate(0, 0.5, 0);
  const stem = trunk.attributes.position;
  for (let i = 0; i < stem.count; i++) stem.setX(i, stem.getX(i) + lean(stem.getY(i)));
  trunk.computeVertexNormals();
  const fronds: number[] = [];
  for (let n = 0; n < 9; n++) {
    const turn = (n / 9) * Math.PI * 2;
    const spine = [[0, 0, 0.05], [0.42, 0.1, 0.17], [0.8, 0, 0.13], [1.06, -0.2, 0.01]].map(([out, up, half]) => {
      const [c, s] = [Math.cos(turn), Math.sin(turn)];
      const y = 1 + up * (n % 2 ? 1 : 0.4);
      return [[c * out - s * half + lean(1), y, s * out + c * half], [c * out + s * half + lean(1), y, s * out - c * half]];
    });
    for (let k = 1; k < spine.length; k++) fronds.push(...[spine[k - 1][0], spine[k][0], spine[k - 1][1], spine[k - 1][1], spine[k][0], spine[k][1]].flat());
  }
  const crown = new THREE.BufferGeometry();
  crown.setAttribute('position', new THREE.Float32BufferAttribute(fronds, 3));
  crown.computeVertexNormals();
  const tallPalm = (s: number): [number, number, number] => [0, s * 1.25, s * 2.7];
  plant(trunk, bark, palms, tallPalm);
  plant(crown, new THREE.MeshLambertMaterial({ color: '#7fa653', side: THREE.DoubleSide }), palms, tallPalm);

  // The corner as it looks on Street View, drawn larger than life so it can be recognised.
  const corner = (at: Spot) => {
    const group = new THREE.Group();
    group.position.copy(place(at));
    // Lines things up with Tino Badelles Extension; the front (+z turned round) looks at the road.
    group.rotation.y = -0.18;
    scene.add(group);
    return (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material) =>
      add(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), m, group);
  };
  const gable = (w: number, h: number, d: number, y: number) => {
    const end = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, h)]);
    return new THREE.ExtrudeGeometry(end, { depth: w, bevelEnabled: false }).translate(0, y, -w / 2).rotateY(Math.PI / 2);
  };
  const green = flat('#1f6b4a');
  const rust = flat('#b5573a');
  const block = flat('#a9a69c');

  const shed = corner([-77, 171]);
  for (const [x, z] of [[-3.6, -2.4], [3.6, -2.4], [-3.6, 2.4], [3.6, 2.4]]) shed(0.7, 5, 0.7, x, 0, z, green);
  const bench = shed(7, 1.6, 1, 0, 0, 2, green);
  add(gable(9.5, 3.2, 7.5, 5), rust, bench.parent!);

  const fence = corner([-98, 174]);
  const stretch = fence(29, 7, 1.2, 0, 0, 0, block);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(22, 5.5), new THREE.MeshLambertMaterial({ map: sign('PUROK GREEN VALLEY') }));
  board.rotation.y = Math.PI;
  board.position.set(1.5, 3.5, -0.75);
  stretch.parent!.add(board);

  const gates = corner([-39, 169.6]);
  gates(8, 3.2, 0.5, -5, 0, 0, green);
  gates(8, 3.2, 0.5, 4.6, 0, 0, green);
  // Power poles and their wires, along the far side of the road.
  const poleAt: Spot[] = [[-132, 197.5], [-96, 191.2], [-62, 185.4], [-26, 178.5]];
  for (const at of poleAt) corner(at)(0.6, 11, 0.6, 0, 0, 0, block);
  for (const [k, up] of [[0, 10.4], [1, 9.4]] as const) {
    const wire = poleAt.slice(1).flatMap((b, i) => {
      const a = poleAt[i];
      return Array.from({ length: 9 }, (_, n) => {
        const t = n / 8;
        return place([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], up - Math.sin(t * Math.PI) * (1.2 + k * 0.4));
      });
    });
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(wire), inkLine));
  }

  // A jeepney that stops at the waiting shed, on the right-hand side of the road.
  const jeep = new THREE.Group();
  const chrome = flat('#dfe6e9');
  const paintwork = flat(RED);
  const glass = flat('#2d4c5e');
  const yellow = flat('#f2b632');
  const tyre = flat('#22292e');
  const part = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material, inked = true) =>
    add(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), m, jeep, inked);
  part(6.4, 1.3, 2.7, -0.9, 0.7, 0, chrome);
  part(6.44, 0.42, 2.76, -0.9, 1.1, 0, paintwork, false);
  part(5.9, 1.05, 2.4, -0.9, 2, 0, glass, false);
  for (const x of [-4, -2.4, -0.8, 0.8, 2.15]) for (const z of [-1.27, 1.27]) part(0.2, 1.05, 0.14, x, 2, z, chrome, false);
  part(6.7, 0.34, 2.9, -0.95, 3.05, 0, paintwork);
  part(1.9, 1, 2, 3.2, 0.7, 0, paintwork);
  part(0.2, 0.8, 1.7, 4.2, 0.75, 0, chrome);
  part(0.3, 0.3, 2.5, 4.35, 0.5, 0, chrome, false);
  part(0.3, 0.62, 2.1, 2.2, 3.39, 0, yellow);
  for (const z of [-0.75, 0.75]) part(0.12, 0.34, 0.34, 4.34, 1.1, z, yellow, false);
  for (const x of [-2.9, 3.1]) {
    for (const z of [-1.2, 1.2]) add(new THREE.CylinderGeometry(0.72, 0.72, 0.5, 18).rotateX(Math.PI / 2).translate(x, 0.72, z), tyre, jeep, false);
  }
  jeep.scale.setScalar(1.65);
  jeep.rotation.y = -0.174;
  scene.add(jeep);
  const drive = (k: number) => {
    // Along the road's middle, then a lane's half to the right of it.
    const x = -215 + (215 - 83) * k;
    jeep.position.copy(place([x, 178.3 - (x + 60.1) * 0.1757 - 2.3], 0.3));
    renderer.shadowMap.needsUpdate = true;
  };

  // The church as it stands now, from the church's own photo: a long front of brown wood slats on a
  // white base, facing the lane. Sizes are in meters, and the whole is drawn half as big again.
  const hall = new THREE.Group();
  hall.position.copy(place(HALL));
  hall.rotation.y = 1.18;
  hall.scale.setScalar(1.5);
  scene.add(hall);
  const FRONT = 5;
  const piece = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material, inked = true) =>
    add(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), m, hall, inked);
  const plaster = flat('#f3f1ec');
  const pane = flat('#1d2a33');
  const frames = flat('#8f979c');
  piece(15.1, 0.65, 10.1, 0, 0, 0, plaster);
  const slats = document.createElement('canvas');
  [slats.width, slats.height] = [512, 8];
  const grain = slats.getContext('2d')!;
  for (let x = 0; x < 512; x += 8) {
    grain.fillStyle = ['#8a4a2b', '#7f4226', '#94512f', '#86472a'][(x / 8) % 4];
    grain.fillRect(x, 0, 8, 8);
    grain.fillStyle = '#5f2f1a';
    grain.fillRect(x, 0, 2, 8);
  }
  const wood = new THREE.CanvasTexture(slats);
  wood.colorSpace = THREE.SRGBColorSpace;
  wood.anisotropy = 8;
  piece(15, 2.6, 10, 0, 0.65, 0, new THREE.MeshLambertMaterial({ map: wood }));
  // The door on the left and the three windows, with the air conditioner at the right.
  piece(2.2, 2.4, 0.12, -4.7, 0, FRONT + 0.03, frames, false);
  piece(1.9, 2.25, 0.14, -4.7, 0, FRONT + 0.06, pane, false);
  for (const [x, w] of [[-1.5, 1.25], [1, 1.15], [4.1, 1.6]]) piece(w, 1.15, 0.12, x, 0.88, FRONT + 0.03, pane);
  piece(0.85, 0.6, 0.4, 5.75, 2.2, FRONT + 0.2, plaster);
  // The low metal roof behind its pale board, reaching out over the front.
  piece(16, 0.45, 0.16, 0, 3.15, FRONT + 0.9, flat('#d5d8d8'));
  add(gable(16, 1.1, 11.9, 3.35), flat('#c3cbcf'), hall);
  // Pots of bougainvillea along the wall.
  const petals = flat('#c9307c');
  const leaves = flat('#5f8f58');
  const clay = flat('#a4512f');
  for (const x of [-2.6, -0.3, 2.4, 5]) {
    add(new THREE.CylinderGeometry(0.24, 0.17, 0.42, 10).translate(x, 0.21, FRONT + 0.9), clay, hall, false);
    add(new THREE.IcosahedronGeometry(0.42, 0).translate(x, 0.75, FRONT + 0.9), leaves, hall, false);
    for (const [a, b] of [[-0.25, 1], [0.24, 1.08], [0, 0.8]]) add(new THREE.IcosahedronGeometry(0.24, 0).translate(x + a, b, FRONT + 1.05), petals, hall, false);
  }
  // The banner over the windows. Its service times are too small to read here, so they are left out.
  const cloth = document.createElement('canvas');
  [cloth.width, cloth.height] = [1024, 400];
  const ink = cloth.getContext('2d')!;
  ink.fillStyle = '#f6f7f8';
  ink.fillRect(0, 0, 1024, 400);
  ink.fillStyle = '#1c2a44';
  ink.fillRect(0, 285, 1024, 115);
  ink.font = '800 84px "Outfit Variable", sans-serif';
  ink.fillText('NET MISSIONS', 275, 135, 720);
  ink.fillText('FELLOWSHIP CHURCH', 275, 225, 720);
  const banner = new THREE.CanvasTexture(cloth);
  banner.colorSpace = THREE.SRGBColorSpace;
  banner.anisotropy = 8;
  const hung = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 1.21), new THREE.MeshBasicMaterial({ map: banner }));
  hung.position.set(-0.4, 2.72, FRONT + 0.99);
  hall.add(hung);
  const mark = new Image();
  mark.onload = () => {
    ink.drawImage(mark, 45, 40, 205, 205);
    banner.needsUpdate = true;
    if (frame !== -1) wake();
  };
  mark.src = logo;

  // The way to the church: a pale full line, and the red one that travels along it.
  const lit = (color: string, order: number) =>
    new THREE.MeshBasicMaterial({ color, polygonOffset: true, polygonOffsetFactor: -order, polygonOffsetUnits: -order * 4 });
  const guide = new THREE.Mesh(strip(routeLine, 3.6, 0.5), lit('#f0b9b5', 4));
  const way = new THREE.Mesh(strip(routeLine, 3.8, 0.7), lit(RED, 6));
  guide.renderOrder = 4;
  way.renderOrder = 6;
  const from = new THREE.Mesh(cap(routeLine[0], 9, 0.9), lit('#ffffff', 8));
  const fromDot = new THREE.Mesh(cap(routeLine[0], 5.6, 1), lit(RED, 10));
  from.renderOrder = 8;
  fromDot.renderOrder = 10;
  const walker = new THREE.Mesh(new THREE.SphereGeometry(3, 24, 16), flat(RED));
  walker.castShadow = false;
  // Where a house stands in front of the way, it still shows through, faintly.
  const through = new THREE.Mesh(way.geometry, new THREE.MeshBasicMaterial({ color: RED, transparent: true, opacity: 0.4, depthTest: false }));
  through.renderOrder = 20;
  scene.add(guide, way, through, from, fromDot, walker);

  // The church's pin.
  const pin = new THREE.Group();
  const outline = [[0, 0], [1.6, 4], [4.4, 9.5], [6, 14], [5.6, 17], [4, 19.4], [1.8, 20.6], [0, 20.9]];
  const body = new THREE.SplineCurve(outline.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(36);
  body.forEach((p) => (p.x = Math.max(0, p.x)));
  const drop = new THREE.Mesh(new THREE.LatheGeometry(body, 36), new THREE.MeshLambertMaterial({ color: RED, side: THREE.DoubleSide }));
  drop.castShadow = true;
  const eye = new THREE.Mesh(new THREE.SphereGeometry(2.7, 24, 16), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
  pin.add(drop, eye);
  // It floats over the church, clear of the roof.
  pin.position.copy(place(HALL, 9));
  scene.add(pin);

  const tags: Record<LabelName, THREE.Vector3> = {
    start: place([-104, 170], 17),
    church: place(HALL, 32),
    hotel: place([60, 242], 16),
    mission: place([-144, 258], 9),
    cityHall: place([352, 233], 16),
    strip: place([109, 287], 9),
    amphitheater: place([327, 131], 5),
    road: place([-205, 204], 1),
    avenue: place([58, 300], 1),
  };

  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enablePan: false, enableDamping: true, minPolarAngle: 0.15, maxPolarAngle: 1.36, minDistance: 40, maxDistance: 1100 });
  const middle = place([-34, 88]);
  const church = place(HALL, 6.5);
  const shedAt = place([-80, 173], 3);
  controls.target.copy(middle);
  // A finger moving up or down scrolls the page; sideways turns the map.
  canvas.style.touchAction = 'pan-y';
  // So does the wheel: only a pinch on a trackpad (or Ctrl and the wheel) zooms.
  const onWheel = (e: WheelEvent) => {
    if (!e.ctrlKey) e.stopPropagation();
  };
  box.addEventListener('wheel', onWheel, { capture: true });

  let touched = false;
  let playing = false;
  let begun = 0;
  let parked = 0;
  let toured = false;
  let frame = 0;
  let last = 0;
  // Where the buttons are taking the view.
  let goal: { angle: number; distance: number; look: THREE.Vector3 } | null = null;

  const stand = (angle: number, tilt: number, distance: number) => {
    camera.position.setFromSphericalCoords(distance, tilt, angle).add(controls.target);
    camera.lookAt(controls.target);
    camera.updateMatrixWorld();
  };
  // Three measures angles from +z, which is south here, so due north is half a turn round.
  const whole = () => (camera.aspect < 1 ? WHOLE_TALL : WHOLE);

  // The nearest distance at which the whole route and its labels are in view, however the box is shaped.
  const wanted = [...routeLine.filter((_, i) => i % 6 === 0).map((p) => place(p)), tags.start, tags.church, place([-112, 176], 7)];
  const fit = () => {
    // Room for the labels at the top and the buttons at the bottom.
    const [w, h] = [box.clientWidth, box.clientHeight];
    const looking = controls.target.clone();
    controls.target.copy(middle);
    let [near, far] = [110, 1100];
    for (let i = 0; i < 14; i++) {
      const d = (near + far) / 2;
      stand(Math.PI + whole().angle, whole().tilt, d);
      const fits = wanted.every((p) => {
        const v = p.clone().project(camera);
        return Math.abs(v.x) < 1 - 40 / w && v.y < 1 - 120 / h && v.y > 136 / h - 1;
      });
      if (fits) far = d;
      else near = d;
    }
    controls.target.copy(looking);
    return far;
  };
  let distance = 400;
  const showWhole = () => {
    controls.target.copy(middle);
    stand(Math.PI + whole().angle, whole().tilt, distance);
  };

  const draw = (k: number) => {
    const i = k * (routeLine.length - 1);
    way.geometry.setDrawRange(0, Math.round(i) * 6);
    const a = routeLine[Math.floor(i)];
    const b = routeLine[Math.min(routeLine.length - 1, Math.floor(i) + 1)];
    const part = i - Math.floor(i);
    walker.position.copy(place([a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part], 2.6));
    walker.visible = k > 0 && k < 1;
  };

  // Where the tour wants the camera at a given second.
  const ahead = new THREE.Vector3();
  const lookAt = (look: Shot['look']) =>
    look === 'line' ? ahead.copy(walker.position) : look === 'shed' ? shedAt : look === 'church' ? church : middle;
  // A narrow box needs the camera further back to hold the same scene.
  const reach = (shot: Shot) => (shot.look === 'whole' ? distance : shot.distance * Math.max(1, 1.3 / camera.aspect));
  const posed = (shot: Shot) => (shot.look === 'whole' ? { ...shot, ...whole() } : shot);
  const plan = (t: number) => {
    const next = Math.max(1, TOUR.findIndex((shot) => shot.at > t));
    const over = t >= TOUR[TOUR.length - 1].at;
    const [a, b] = (over ? [TOUR[TOUR.length - 1], TOUR[TOUR.length - 1]] : [TOUR[next - 1], TOUR[next]]).map(posed);
    const k = over ? 1 : (t - a.at) / (b.at - a.at);
    return {
      look: lookAt(a.look).clone().lerp(lookAt(b.look), k),
      angle: Math.PI + THREE.MathUtils.lerp(a.angle, b.angle, k),
      tilt: THREE.MathUtils.lerp(a.tilt, b.tilt, k),
      distance: THREE.MathUtils.lerp(reach(a), reach(b), k),
    };
  };
  // The camera glides after the plan, so it never jerks where one shot turns into the next.
  let lens = plan(0);
  const film = (t: number, since: number) => {
    const want = plan(t);
    const k = 1 - Math.exp(-since * 3);
    lens.look.lerp(want.look, k);
    lens.angle += (want.angle - lens.angle) * k;
    lens.tilt += (want.tilt - lens.tilt) * k;
    lens.distance += (want.distance - lens.distance) * k;
    controls.target.copy(lens.look);
    stand(lens.angle, lens.tilt, lens.distance);
    return t >= TOUR[TOUR.length - 1].at && Math.abs(want.distance - lens.distance) < 0.6 && Math.abs(want.angle - lens.angle) < 0.01 && lens.look.distanceTo(want.look) < 0.3;
  };

  const point = new THREE.Vector3();
  const shedTop = place([-77, 171], 10);
  const startTag = tags.start.clone();
  const show = () => {
    // The pin keeps about the same size on screen however close you are, and its white eye faces you.
    const size = THREE.MathUtils.clamp(camera.position.distanceTo(pin.position) / 260, 0.2, 1.1);
    pin.scale.setScalar(size);
    tags.church.copy(pin.position).y += 22.5 * size;
    // From close by, the start's label sits right over the shed; from afar it moves clear of the route.
    tags.start.lerpVectors(shedTop, startTag, THREE.MathUtils.smoothstep(camera.position.distanceTo(shedTop), 90, 230));
    walker.scale.setScalar(THREE.MathUtils.clamp(camera.position.distanceTo(walker.position) / 200, 0.5, 1));
    eye.position.copy(camera.position).sub(pin.position).setY(0).setLength(4.1).setY(15);
    renderer.render(scene, camera);
    const [w, h] = [box.clientWidth, box.clientHeight];
    // In order of importance: a label that would cover an earlier one is left out.
    // The buttons and the credit count as labels already there.
    const shown = [
      { x: w - 126, y: h - 8, half: 122, tall: 52 },
      { x: w - 150, y: 28, half: 150, tall: 24 },
    ];
    for (const name of Object.keys(tags) as LabelName[]) {
      const tag = labels[name];
      if (!tag) continue;
      point.copy(tags[name]).project(camera);
      const [x, y] = [((point.x + 1) / 2) * w, ((1 - point.y) / 2) * h];
      const half = tag.offsetWidth / 2;
      // Near a side, the label slides in so it is never cut off.
      const inside = Math.min(w - half - 8, Math.max(half + 8, x));
      const tall = tag.offsetHeight;
      const covers = shown.some((o) => Math.abs(o.x - inside) < o.half + half + 4 && y - tall < o.y + 4 && y > o.y - o.tall - 4);
      // The two ends of the route always show.
      const main = name === 'start' || name === 'church';
      const seen = half > 0 && point.z < 1 && x > 0 && x < w && y > tall + 4 && y < h - 4 && (main || !covers);
      if (seen) shown.push({ x: inside, y, half, tall });
      tag.style.visibility = seen ? 'visible' : 'hidden';
      tag.style.transform = `translate(${inside}px, ${y}px) translate(-50%, -100%)`;
    }
  };

  const tick = (now: number) => {
    frame = 0;
    const passed = (now - last) / 1000;
    const since = Math.min(0.05, passed);
    last = now;
    if (playing) {
      const gone = (now - begun) / 1000;
      const here = Math.min(1, gone / ARRIVING);
      if (parked < 1) drive((parked = 1 - (1 - here) ** 3));
      const t = Math.min(1, Math.max(0, (gone - SETS_OFF) / SECONDS));
      draw(ease(t));
      const settled = touched || film(gone, passed);
      if (t === 1 && settled) {
        playing = false;
        toured = true;
      }
    }
    if (goal) {
      const offset = camera.position.clone().sub(controls.target);
      const s = new THREE.Spherical().setFromVector3(offset);
      const k = 1 - Math.exp(-since * 9);
      const left = Math.atan2(Math.sin(goal.angle - s.theta), Math.cos(goal.angle - s.theta));
      controls.target.lerp(goal.look, k);
      stand(s.theta + left * k, s.phi, s.radius + (goal.distance - s.radius) * k);
      if (Math.abs(left) < 0.002 && Math.abs(goal.distance - s.radius) < 0.5 && controls.target.distanceTo(goal.look) < 0.3) goal = null;
    }
    const gliding = controls.update();
    show();
    if (playing || goal || gliding) wake();
  };
  const wake = () => {
    if (!frame) {
      frame = requestAnimationFrame((now) => {
        if (!playing && now - last > 200) last = now - 16;
        tick(now);
      });
    }
  };

  const onStart = () => {
    touched = true;
    goal = null;
    wake();
  };
  controls.addEventListener('start', onStart);
  controls.addEventListener('change', wake);

  const steer = (angle: number, times: number) => {
    touched = true;
    const s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    const now = goal ?? { angle: s.theta, distance: s.radius, look: controls.target.clone() };
    // Zooming in heads for the church, and zooming out comes back to the whole route.
    const look = times === 1 ? now.look : now.look.clone().lerp(times < 1 ? church : middle, 0.5);
    goal = { look, angle: now.angle + angle, distance: THREE.MathUtils.clamp(now.distance * times, controls.minDistance, controls.maxDistance) };
    if (still) {
      controls.target.copy(goal.look);
      stand(goal.angle, s.phi, goal.distance);
      goal = null;
    }
    wake();
  };

  const resize = () => {
    const [w, h] = [box.clientWidth, box.clientHeight];
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!touched) {
      distance = fit();
      if (still || toured) showWhole();
      else if (!playing) film(0, 1e3);
    }
    wake();
  };
  const watcher = new ResizeObserver(resize);
  watcher.observe(box);
  canvas.addEventListener('webglcontextlost', onLost);

  draw(still ? 1 : 0);
  drive(still ? 1 : 0);
  resize();

  return {
    play: () => {
      touched = false;
      goal = null;
      distance = fit();
      if (still) {
        draw(1);
        showWhole();
      } else {
        begun = last = performance.now();
        parked = 0;
        toured = false;
        draw(0);
        lens = plan(0);
        playing = true;
      }
      wake();
    },
    zoom: (times) => steer(0, times),
    turn: (angle) => steer(angle, 1),
    dispose: () => {
      cancelAnimationFrame(frame);
      frame = -1;
      watcher.disconnect();
      controls.removeEventListener('change', wake);
      controls.dispose();
      box.removeEventListener('wheel', onWheel, { capture: true });
      canvas.removeEventListener('webglcontextlost', onLost);
      scene.traverse((o) => {
        const { geometry, material } = o as THREE.Mesh;
        geometry?.dispose();
        for (const m of [material].flat()) {
          (m as THREE.MeshLambertMaterial | undefined)?.map?.dispose();
          m?.dispose();
        }
      });
      renderer.dispose();
    },
  };
};
