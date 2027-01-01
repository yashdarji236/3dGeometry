import * as THREE from 'three';

// Full-screen animated backgrounds. Each STYLE returns a color for point p at time t.
const HEAD = `
uniform float t, zoom, angle, detail, scrub;
uniform vec2 offset, res;
uniform vec3 bg, a, b;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1)), f.x), f.y);
}
float fbm(vec2 p){ float v = 0.0, s = 0.5; for (int i = 0; i < 5; i++) { v += s * noise(p); p *= 2.03; s *= 0.5; } return v; }
`;

// Distort the light field as the visitor passes the title. Each shader
// resolves back to a flat surface at the end of the chapter.
const bends={
  aurora:'p.y+=.14*sin(4.*p.x+scrub*7.);',
  ink:'p.x+=.21*sin(3.*p.y+2.*scrub);',
  beams:'p*=1.+.56*length(p);',
  contour:'p.y+=.13*sin(9.*p.x)+.12*cos(9.*p.y);',
  nebula:'float w=exp(-2.*length(p))*2.;p=mat2(cos(w),sin(w),-sin(w),cos(w))*p;',
  ripple:'p*=1.+.17*cos(34.*length(p)-scrub*13.);',
  neon:'p.y+=.13*cos(7.*p.x-5.*scrub);',
  orbs:'p*=1.+.8*dot(p,p);',
  horizon:'p.y*=1.+1.5*abs(p.x);'
};

const MAIN = (name)=>`
void main(){
  vec2 p = (gl_FragCoord.xy - 0.5 * res) / res.y;
  p = (p - offset) / zoom;
  float c = cos(angle), s = sin(angle);
  p = mat2(c, -s, s, c) * p;
  vec2 base=p;
  ${bends[name]}
  float k=sin(scrub*3.141593);
  gl_FragColor = vec4(style(mix(base,p,k)), 1.0);
}`;

const STYLES = {
  aurora: `vec3 col = bg;
    for (float i = 0.0; i < 4.0; i++) {
      float x = p.x * detail + fbm(vec2(p.y * 1.5, t * 0.15 + i)) * 1.6 + i * 1.7;
      float band = pow(noise(vec2(x * 1.8, t * 0.2 + i)), 4.0);
      col += mix(a, b, i / 3.0) * band * smoothstep(-0.45, 0.1, p.y + fbm(vec2(p.x * 3.0, i)) * 0.3) * (1.0 - smoothstep(0.0, 0.6, p.y)) * 2.2;
    } return col;`,
  ink: `vec2 q = vec2(fbm(p * detail + t * 0.08), fbm(p * detail + 5.2 - t * 0.06));
    float f = fbm(p * detail + 2.5 * q);
    return bg + a * pow(f, 3.0) * 2.6 + b * pow(q.x, 4.0) * 1.8;`,
  beams: `vec2 d = p - vec2(0.45, 0.75); float an = atan(d.x, -d.y), r = length(d);
    float k = pow(noise(vec2(an * 9.0 * detail + t * 0.3, t * 0.1)), 3.0) + 0.5 * pow(noise(vec2(an * 23.0 * detail - t * 0.5, 4.0)), 4.0);
    return bg + mix(a, b, noise(vec2(an * 4.0, t * 0.15))) * k * exp(-r * 1.1) * 2.6;`,
  contour: `float h = fbm(p * detail * 1.6 + vec2(t * 0.07, -t * 0.04));
    float line = 1.0 - smoothstep(0.0, 0.12, abs(fract(h * 14.0) - 0.5));
    return bg + mix(a, b, smoothstep(0.3, 0.7, h)) * line * smoothstep(0.15, 0.75, h) * 1.3;`,
  nebula: `float f = fbm(p * detail * 2.0 + fbm(p * 3.0 - t * 0.05));
    float star = step(0.9975, hash(floor((p + t * 0.006) * 260.0)));
    return bg + mix(a, b, fbm(p * 1.4 + t * 0.03)) * pow(f, 3.5) * 3.0 * exp(-length(p - vec2(0.3, 0.1)) * 1.2) + star * 0.8;`,
  ripple: `vec2 d = p - vec2(0.4, 0.05); float r = length(d);
    float w = sin(r * 34.0 * detail - t * 2.0 + fbm(d * 3.0) * 4.0);
    return bg + mix(a, b, smoothstep(0.1, 0.8, r)) * pow(max(w, 0.0), 6.0) * exp(-r * 1.8) * 1.6;`,
  neon: `vec3 col = bg;
    for (float i = 0.0; i < 5.0; i++) {
      float y = p.y - sin(p.x * (1.6 + i * 0.35) * detail + t * (0.35 + i * 0.07) + i) * (0.12 + i * 0.025);
      col += mix(a, b, i / 4.0) * (0.006 / (abs(y) + 0.008) + exp(-abs(y) * 16.0) * 0.18);
    } return col;`,
  orbs: `vec3 col = bg;
    for (float i = 0.0; i < 6.0; i++) {
      vec2 c = vec2(sin(t * 0.21 + i * 2.4) * 0.7 + 0.2, cos(t * 0.17 + i * 1.7) * 0.35);
      col += mix(a, b, mod(i, 2.0)) * exp(-pow(length(p - c) * (5.0 * detail), 2.0)) * 0.65;
    } return col + (hash(p * 900.0) - 0.5) * 0.025;`,
  horizon: `vec3 col = bg + a * exp(-abs(p.y) * 9.0) * 0.9 + b * exp(-length(p * vec2(1.0, 4.0)) * 3.0);
    if (p.y < 0.0) {
      float z = 0.16 / -p.y;
      vec2 g = abs(fract(vec2(p.x * z * 6.0 * detail, z * 3.0 * detail + t * 0.5)) - 0.5);
      col += a * smoothstep(0.47, 0.5, max(g.x, g.y)) * smoothstep(0.0, 0.25, -p.y);
    } return col;`,
};

export default function flow(name) {
  return ({ world, v }) => {
    const uniforms = {
      scrub:{value:0}, t: { value: 0 }, zoom: { value: 1 }, angle: { value: 0 }, detail: { value: v.detail },
      offset: { value: new THREE.Vector2() }, res: { value: new THREE.Vector2(1, 1) },
      bg: { value: new THREE.Color(v.background) }, a: { value: new THREE.Color(v.primary) }, b: { value: new THREE.Color(v.accent) },
    };
    const material = new THREE.ShaderMaterial({
      uniforms,
      depthWrite: false,
      vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `${HEAD}vec3 style(vec2 p){ ${STYLES[name]} }${MAIN(name)}`,
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    plane.frustumCulled = false;
    plane.onBeforeRender = (renderer) => {
      const target = renderer.getRenderTarget();
      if (target) uniforms.res.value.set(target.width, target.height);
      else renderer.getDrawingBufferSize(uniforms.res.value);
    };
    world.add(plane);
    return {
      update(time, live, travel = 0) {
        uniforms.scrub.value = travel;
        uniforms.t.value = time + 8 + travel * 4;
        uniforms.zoom.value = live.scale * (1 + travel * 0.35);
        uniforms.angle.value = (live.angle * Math.PI) / 180;
        uniforms.offset.value.set(live.posX * 0.1, live.posY * 0.1);
      },
    };
  };
}

export const FLOW_SCENES = Object.keys(STYLES);
