// Draws the sea, the clouds and the Earth as one ball seen from the voyage's camera, so the view
// can climb from the boat to the whole globe without a cut. Above the horizon it is transparent.
// The coastlines are from Natural Earth (public domain): each map holds the distance to the coast.
import { BAY, EARTH, type Camera } from '@/lib/voyage';

const VERTEX = `#version 300 es
void main() {
  gl_Position = vec4(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uSize;
uniform vec2 uCentre;
uniform float uFocal;
uniform float uPitch;
uniform float uFar;
uniform float uTime;
uniform float uNet;
uniform sampler2D uWorld;
uniform sampler2D uHome;
out vec4 color;

const float R = ${EARTH.toFixed(1)};
const float PI = 3.14159265;
const vec2 BAY = radians(vec2(${BAY.lon}, ${BAY.lat}));

uint mixed(uint v) {
  v = v * 747796405u + 2891336453u;
  v = ((v >> ((v >> 28u) + 4u)) ^ v) * 277803737u;
  return (v >> 22u) ^ v;
}
float at(ivec3 p) {
  return float(mixed(uint(p.x) + mixed(uint(p.y) + mixed(uint(p.z)))) >> 8u) / 16777215.0;
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = p - i;
  f = f * f * (3.0 - 2.0 * f);
  ivec3 c = ivec3(ivec2(i), 7);
  return mix(mix(at(c), at(c + ivec3(1, 0, 0)), f.x), mix(at(c + ivec3(0, 1, 0)), at(c + ivec3(1, 1, 0)), f.x), f.y);
}
float noise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = p - i;
  f = f * f * (3.0 - 2.0 * f);
  ivec3 c = ivec3(i);
  vec4 near = vec4(at(c), at(c + ivec3(1, 0, 0)), at(c + ivec3(0, 1, 0)), at(c + ivec3(1, 1, 0)));
  vec4 far = vec4(at(c + ivec3(0, 0, 1)), at(c + ivec3(1, 0, 1)), at(c + ivec3(0, 1, 1)), at(c + ivec3(1, 1, 1)));
  vec4 m = mix(near, far, f.z);
  return mix(mix(m.x, m.y, f.x), mix(m.z, m.w, f.x), f.y);
}
float puffs(vec2 p) {
  return 0.55 * noise(p) + 0.28 * noise(p * 2.1 + 5.0) + 0.17 * noise(p * 4.3 + 11.0);
}
float puffs(vec3 p) {
  return 0.52 * noise(p) + 0.27 * noise(p * 2.1 + 5.0) + 0.14 * noise(p * 4.3 + 11.0) + 0.07 * noise(p * 8.7 + 3.0);
}

// Fair-weather clouds: small rounded heaps, turned at every size so no grid shows through.
float fleece(vec2 p) {
  const mat2 turn = mat2(0.80, 0.60, -0.60, 0.80);
  p += 0.7 * (vec2(noise(p * 0.9 + 31.0), noise(p * 0.9 + 57.0)) - 0.5);
  float sum = 0.0;
  float size = 0.5;
  for (int i = 0; i < 5; i++) {
    sum += size * noise(p);
    p = turn * p * 2.07 + 9.3;
    size *= 0.5;
  }
  return sum / 0.97;
}

// One size of wave. Each size drifts its own way, whoever asks for it.
float swell(vec2 p, float level) {
  float way = mod(level, 2.0) < 0.5 ? 1.0 : -1.0;
  vec2 q = p * vec2(0.75, 1.5) / exp2(level);
  // Bent and turned, so the squares of the noise do not show from above.
  q += 0.42 * vec2(sin(q.y * 1.1 + level), sin(q.x * 0.9 + level * 2.0));
  q = mat2(0.82, 0.57, -0.57, 0.82) * q;
  return noise(q + vec2(uTime * 0.1 * way, level * 3.7));
}

// Kilometres to the coast: above 0 on land, below 0 at sea.
float coast(vec3 world) {
  float lon = atan(world.x, world.z);
  float lat = asin(clamp(world.y, -1.0, 1.0));
  vec2 uv = vec2(lon / (2.0 * PI) + 0.5, 0.5 - lat / PI);
  float far = (textureLod(uWorld, uv, 0.0).r - 0.5) * 390.0;
  vec2 home = (degrees(vec2(lon, lat)) - vec2(110.0, -6.0)) / 28.0;
  vec2 edge = min(home, 1.0 - home);
  float inside = smoothstep(0.0, 0.08, min(edge.x, edge.y));
  if (inside <= 0.0) return far;
  float near = (textureLod(uHome, vec2(home.x, 1.0 - home.y), 0.0).r - 0.5) * 97.0;
  return mix(far, near, inside);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, gl_FragCoord.y) - vec2(uCentre.x, uSize.y - uCentre.y);
  float s = sin(uPitch);
  float c = cos(uPitch);
  // x is east, y is up from the boat, z is north.
  vec3 forward = vec3(0.0, -s, c);
  vec3 ray = normalize(vec3(px.x / uFocal, 0.0, 0.0) + (px.y / uFocal) * vec3(0.0, c, s) + forward);
  vec3 eye = -uFar * forward;
  // Where the ray meets the ball. Written so that it stays exact beside the boat.
  float b = dot(ray, eye) + R * ray.y;
  float k = uFar * uFar + 2.0 * R * eye.y;
  float disc = b * b - k;
  float space = smoothstep(300.0, 3000.0, uFar);
  float cover = b < 0.0 ? smoothstep(0.0, max(fwidth(disc), 1e-9), disc) : 0.0;

  // The thin glow of the air around the globe.
  vec4 sky = vec4(0.0);
  if (cover < 1.0 && space > 0.0 && b < 0.0) {
    float above = sqrt(max(k + R * R - b * b, 0.0)) - R;
    sky = vec4(0.60, 0.77, 0.87, 1.0) * 0.75 * space * exp(-max(above, 0.0) / (R * 0.035));
  }
  if (cover <= 0.0) {
    color = sky;
    return;
  }

  float t = k / (-b + sqrt(max(disc, 0.0)));
  vec3 p = eye + t * ray;
  vec3 n = normalize(vec3(p.x, p.y + R, p.z));
  float facing = clamp(-dot(ray, n), 0.0, 1.0);
  float pixel = t / uFocal;

  // ---- The sea
  vec3 sea = mix(vec3(0.17, 0.35, 0.45), vec3(0.24, 0.46, 0.57), 0.55);
  // Waves keep their size on the screen however high the camera is.
  float size = log2(pixel * 46.0 / max(facing, 0.12));
  float level = floor(size);
  float w1 = swell(p.xz, level);
  float w2 = swell(p.xz, level + 1.0);
  float w3 = swell(p.xz, level + 2.0);
  float wave = mix(0.6 * w1 + 0.4 * w2, 0.6 * w2 + 0.4 * w3, fract(size));
  float calm = (1.0 - smoothstep(60.0, 900.0, uFar)) * smoothstep(0.03, 0.3, facing);
  sea += calm * (0.055 * smoothstep(0.5, 0.56, wave) + 0.06 * smoothstep(0.66, 0.7, wave) - 0.035 * smoothstep(0.42, 0.36, wave));

  // The boat's shadow, and rings that run out from it.
  float beside = 1.0 - smoothstep(0.1, 0.5, uFar);
  if (beside > 0.0) {
    vec2 q = p.xz / vec2(0.0038, 0.0017);
    float d = length(q);
    sea *= 1.0 - 0.32 * beside * smoothstep(1.25, 0.6, d);
    float ring = fract(d * 1.3 - uTime * 0.22);
    float thin = pixel / 0.0017 * 1.3;
    sea += 0.22 * beside * smoothstep(3.6, 1.0, d) * smoothstep(0.95, 1.1, d) * smoothstep(0.05 + thin, 0.0, abs(ring - 0.5) - 0.02);
  }

  // ---- The land
  float slat = sin(BAY.y);
  float clat = cos(BAY.y);
  vec3 up = vec3(clat * sin(BAY.x), slat, clat * cos(BAY.x));
  vec3 east = vec3(cos(BAY.x), 0.0, -sin(BAY.x));
  vec3 north = vec3(-slat * sin(BAY.x), clat, -slat * cos(BAY.x));
  vec3 world = n.x * east + n.y * up + n.z * north;
  vec3 col = sea;
  if (uFar > 2.0) {
    float d = coast(world) + (puffs(p.xz / 5.0) - 0.5) * 4.0 * (1.0 - smoothstep(150.0, 700.0, uFar));
    float shelf = min(40.0, 2.0 + uFar * 0.05);
    col = mix(col, vec3(0.47, 0.69, 0.75), 0.6 * smoothstep(-shelf, 0.0, d));
    float patches = puffs(world * 9.0 + 2.0) * 0.6 + 0.4 * puffs(p.xz / 9.0);
    vec3 land = mix(vec3(0.80, 0.80, 0.62), vec3(0.63, 0.72, 0.52), smoothstep(0.42, 0.56, patches));
    land = mix(land, vec3(0.95, 0.97, 0.97), smoothstep(0.88, 0.94, abs(world.y) + 0.05 * (patches - 0.5)));
    col = mix(col, land, smoothstep(-pixel, pixel, d));
    float shore = 1.0 - smoothstep(0.5, 1.5, abs(d) / (pixel * mix(1.0, 0.8, space)));
    col = mix(col, vec3(0.06, 0.14, 0.18), 0.7 * shore * smoothstep(0.1, 0.4, facing));
  }

  // ---- The clouds: a low layer the camera climbs through, then the weather of the whole globe
  float low = 3.0;
  float rise = eye.y;
  float puff = smoothstep(low * 1.1, low * 2.6, rise) * (1.0 - smoothstep(22.0, 90.0, uFar));
  if (puff > 0.0) {
    vec2 q = (eye + ray * t * (rise - low) / rise).xz + vec2(uTime * 0.05, 0.0);
    float shade = smoothstep(0.58, 0.70, fleece((p.xz + vec2(uTime * 0.05 - 0.7, 0.9)) / 2.2));
    col = mix(col, col * 0.8, shade * puff * 0.6);
    float body = fleece(q / 2.2);
    float lit = fleece((q + vec2(-0.2, 0.2)) / 2.2);
    col = mix(col, mix(vec3(0.83, 0.90, 0.93), vec3(1.0), smoothstep(-0.02, 0.05, body - lit + 0.02)), 0.9 * puff * smoothstep(0.58, 0.66, body));
  }
  float weather = smoothstep(150.0, 1500.0, uFar);
  if (weather > 0.0) {
    vec3 q = world * vec3(3.4, 6.2, 3.4) + vec3(uTime * 0.006, 0.0, 0.0);
    q += 0.8 * (noise(q * 0.8 + 20.0) - 0.5);
    // Clear skies over the Philippines.
    float home = length(n.xz) / 0.3;
    float body = puffs(q) - 0.16 * exp(-home * home);
    col = mix(col, vec3(1.0), 0.8 * weather * smoothstep(0.585, 0.66, body));
  }

  // ---- Light from the upper left, and air toward the edge
  float light = dot(n, normalize(vec3(-0.55, 0.62, 0.56)));
  col *= mix(1.0, 0.62 + 0.46 * smoothstep(-0.35, 0.85, light), space);
  float air = pow(1.0 - facing, mix(7.0, 3.2, space));
  col = mix(col, mix(vec3(0.91, 0.95, 0.965), vec3(0.72, 0.86, 0.93), space), air * mix(0.95, 0.7, space));

  // ---- The net, cast over the world from Iligan. Its mesh is square and grows toward the edge.
  if (uNet > 0.0) {
    float away = acos(clamp(n.y, -1.0, 1.0));
    float reach = uNet * 1.85;
    float round = atan(n.x, n.z) / (2.0 * PI);
    float fine = pixel / R;
    float cords = 32.0;
    float out1 = log(tan(max(away, 1e-4) * 0.5)) * cords / (2.0 * PI);
    float width = fine / max(sin(away), 1e-4) * cords / (2.0 * PI) / max(facing, 0.25);
    vec2 mesh = abs(fract(vec2(round * cords + out1, round * cords - out1) + 0.5) - 0.5) / width;
    float cord = max(1.0 - smoothstep(0.35, 1.35, mesh.x), 1.0 - smoothstep(0.35, 1.35, mesh.y));
    cord *= smoothstep(0.2, 0.06, width) * smoothstep(0.0, fine * 2.0, reach - away);
    float rim = 1.0 - smoothstep(1.0, 2.2, abs(away - reach) / fine * mix(0.6, 1.0, facing));
    float bead = abs(fract(round * cords + 0.5) - 0.5) / (width * max(facing, 0.25));
    float sinker = 1.0 - smoothstep(2.6, 3.8, length(vec2(bead, (away - reach) / fine)));
    float shown = smoothstep(0.0, 0.06, uNet) * smoothstep(0.0, 0.2, facing);
    col = mix(col, vec3(1.0), shown * max(0.5 * cord, max(rim, sinker)));
  }

  color = mix(sky, vec4(col, 1.0), cover);
}`;

const compile = (gl: WebGL2RenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'The Earth shader failed');
  return shader;
};

const picture = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load ${src}`));
    image.src = src;
  });

export type Earth = { draw: (camera: Camera, time: number, net: number) => void; stop: () => void };

export const createEarth = async (canvas: HTMLCanvasElement): Promise<Earth> => {
  const maps = await Promise.all(['/maps/world.webp', '/maps/philippines.webp'].map(picture));
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) throw new Error('No WebGL');
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'The Earth shader failed');
  gl.useProgram(program);
  gl.bindVertexArray(gl.createVertexArray());
  maps.forEach((map, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, map);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, i === 0 ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  });
  const place = (name: string) => gl.getUniformLocation(program, name);
  gl.uniform1i(place('uWorld'), 0);
  gl.uniform1i(place('uHome'), 1);
  const [size, centre, focal, pitch, far, clock, cast] = ['uSize', 'uCentre', 'uFocal', 'uPitch', 'uFar', 'uTime', 'uNet'].map(place);

  // Fewer pixels when the device cannot keep up.
  let detail = 1;
  let slow = 0;
  let last = 0;

  return {
    draw: (camera, time, net) => {
      const gap = time - last;
      last = time;
      slow = gap > 0.026 && gap < 0.2 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 20 && detail > 0.5) {
        detail *= 0.75;
        slow = 0;
      }
      const ratio = Math.min(1.5, window.devicePixelRatio || 1) * detail;
      const width = Math.round(canvas.clientWidth * ratio);
      const height = Math.round(canvas.clientHeight * ratio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.uniform2f(size, width, height);
      gl.uniform2f(centre, camera.x * ratio, camera.y * ratio);
      gl.uniform1f(focal, camera.focal * ratio);
      gl.uniform1f(pitch, camera.pitch);
      gl.uniform1f(far, camera.distance);
      gl.uniform1f(clock, time % 3600);
      gl.uniform1f(cast, net);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    stop: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
};
