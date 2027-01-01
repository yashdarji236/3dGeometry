import { useEffect, useRef } from 'react';

// A tube swept along a closed curve. The cross-section, twist and finish
// are independent so each commission can have its own silhouette.
const vertex = `#version 300 es
precision highp float;
uniform float time,travel,ratio;
uniform vec2 cursor;
uniform vec4 shape;
uniform vec3 section;
out vec3 normal,position;
out vec2 uv;
const float tau=6.2831853;
mat2 spin(float t){return mat2(cos(t),sin(t),-sin(t),cos(t));}
vec3 path(float t){
 float w=shape.x*t+time*.3;
 float r=1.+shape.y*cos(w);
 return vec3(r*cos(t*shape.z),r*sin(t*shape.z),shape.w*sin(w));
}
vec3 surface(float u,float v){
 vec3 c=path(u);
 vec3 tangent=normalize(path(u+.002)-path(u-.002));
 vec3 side=normalize(cross(tangent,vec3(.045,.01,1.)));
 vec3 up=cross(side,tangent);
 float spinAngle=section.z*u+time*.45+travel*3.;
 float k=section.y;
 vec2 oval=vec2(cos(v),sin(v));
 if(k<0.)oval=sign(oval)*pow(abs(oval),vec2(.46));
 oval=spin(spinAngle)*(oval*vec2(1.,abs(k)));
 vec3 p=c+section.x*(side*oval.x+up*oval.y);
 p.yz=spin(.48+.38*sin(time*.6)+cursor.y+travel*1.6)*p.yz;
 p.xz=spin(-.32+time*.24+cursor.x-travel*.8)*p.xz;
 p.xy=spin(-.46+time*.16+travel*1.7)*p.xy;
 return p;
}
void main(){
 int i=gl_VertexID/6;
 int j=gl_VertexID%6;
 uv=vec2(float(i/44)+float(j==1||j==3||j==4),float(i%44)+float(j==2||j==4||j==5))/vec2(200.,44.);
 float u=tau*uv.x, v=tau*uv.y;
 position=surface(u,v);
 normal=normalize(cross(surface(u+.003,v)-position,surface(u,v+.003)-position));
 float depth=1.-position.z*.098;
 gl_Position=vec4(position.xy*vec2(min(1.,1./ratio),min(1.,ratio))*(.539+travel*.12),-position.z*.14,depth);
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 normal,position;
in vec2 uv;
uniform float time,travel,ribs;
uniform vec3 paint,edge;
out vec4 pixel;
void main(){
 vec3 n=normalize(normal);
 vec3 eye=normalize(vec3(0.,0.,10.)-position);
 if(dot(n,eye)<0.)n=-n;
 float f=uv.x*ribs+uv.y*2.;
 float a=sin(f*6.2831853);
 float aa=1.-smoothstep(.15,.6,fwidth(f));
 vec3 d=normalize(dFdx(position)*dFdx(f)+dFdy(position)*dFdy(f));
 n=normalize(n+aa*a*d*.24);
 vec3 r=reflect(-eye,n);
 float fresnel=pow(1.-abs(dot(n,eye)),2.);
 float exposure=smoothstep(-.78,1.05,dot(n,vec3(-.48,.79,.36)));
 float soft=smoothstep(-.55,1.2,r.x*.45+r.y*.86);
 float strip=pow(max(0.,1.-abs(r.y+.32*r.x-.5)),14.);
 float rim=pow(max(0.,1.-abs(r.x+.4*r.z-.8)),25.);
 float foil=smoothstep(.16,.92,sin(uv.y*6.283+uv.x*12.566+time*.35));
 vec3 ink=mix(paint,edge,foil*.78);
 vec3 color=ink*(.16+exposure*.87+.3*soft)*(.9+.15*position.z);
 color+=mix(ink,vec3(1.),.65)*(.85*strip+.65*rim+.4*fresnel);
 color*=1.-.38*aa*pow(.5-.5*cos(f*6.2831853),4.);
 color+=.025*(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.54)-.5);
 pixel=vec4(color,1.);
}`;

// lobes, depth, turns, lift, radius, aspect, twist, flutes
const forms = {
  silk: [3, 0.15, 1, 0.54, 0.62, 0.53, 2, 156],
  clover: [3, 0.37, 2, 0.46, 0.297, 1, 1, 180],
  pleat: [4, 0.26, 1, 0.28, 0.5, -0.28, 3, 82],
  vortex: [5, 0.17, 2, 0.38, 0.26, 0.7, 4, 0],
  bloom: [7, 0.33, 1, 0.25, 0.39, 0.48, 7, 66],
  shell: [2, 0.16, 1, 0.49, 0.74, 0.24, 1, 112],
  pulse: [12, 0.054, 1, 0.31, 0.42, 0.55, 2, 208],
  coil: [9, 0.29, 2, 0.33, 0.152, 1, 2, 110],
  prism: [3, 0.17, 1, 0.24, 0.51, -0.79, 1, 0],
  knot: [2, 0.48, 3, 0.39, 0.19, 0.83, 3, 104],
  wave: [6, 0.1, 1, 0.6, 0.36, -0.36, 3, 30],
  band: [2, 0.07, 1, 0.19, 0.71, -0.12, 1, 50],
};
function rgb(hex) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
}

export default function Sculpture({ form, paint, edge, speed = 1, paused = false }) {
  const canvas = useRef(null);
  const transport = useRef(null);
  useEffect(() => {
    const el = canvas.current,
      gl = el.getContext('webgl2', { alpha: true, antialias: true });
    if (!gl) return;
    const program = gl.createProgram();
    function compile(type, text) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    compile(gl.VERTEX_SHADER, vertex);
    compile(gl.FRAGMENT_SHADER, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    const at = (name) => gl.getUniformLocation(program, name);
    const t = at('time'),
      move = at('cursor'),
      travel = at('travel');
    const surface = el.closest('.edition,.auth,[data-template-scroll]') || window;
    const region = el.parentElement;
    let frame = 0,
      visible = true,
      x = 0,
      y = 0,
      ax = 0,
      ay = 0,
      time = 0,
      last = 0,
      playing = false,
      pace = 0,
      distance = 0;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const queue = () => {
      if (visible && !frame) frame = requestAnimationFrame(draw);
    };
    function draw(now) {
      frame = 0;
      const run = playing && !reduce.matches;
      if (run) time += Math.min(50, now - last) * 0.00064 * pace;
      last = now;
      if (run) {
        ax += (x - ax) * 0.09;
        ay += (y - ay) * 0.09;
      }
      gl.uniform1f(t, time);
      gl.uniform2f(move, reduce.matches ? 0 : ax, reduce.matches ? 0 : ay);
      const top = surface === window ? window.scrollY : surface.scrollTop;
      if (run) distance = Math.min(1, top / Math.max(1, el.clientHeight));
      gl.uniform1f(travel, reduce.matches ? 0 : distance);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 200 * 44 * 6);
      if (run) queue();
    }
    transport.current = (form, paint, edge, speed, paused) => {
      const params = forms[form] || forms.silk;
      gl.uniform4fv(at('shape'), params.slice(0, 4));
      gl.uniform3fv(at('section'), params.slice(4, 7));
      gl.uniform1f(at('ribs'), params[7]);
      gl.uniform3fv(at('paint'), rgb(paint));
      gl.uniform3fv(at('edge'), rgb(edge));
      pace = speed;
      playing = !!pace && !paused;
      queue();
    };
    function point(e) {
      const b = el.getBoundingClientRect();
      x = ((e.clientX - b.left) / b.width - 0.5) * 0.82;
      y = ((e.clientY - b.top) / b.height - 0.5) * 0.68;
    }
    const resize = new ResizeObserver(() => {
      const dpr = Math.min(1.5, devicePixelRatio, 1152 / Math.max(1, el.clientWidth, el.clientHeight));
      el.width = Math.max(1, Math.round(el.clientWidth * dpr));
      el.height = Math.max(1, Math.round(el.clientHeight * dpr));
      gl.viewport(0, 0, el.width, el.height);
      gl.uniform1f(at('ratio'), el.width / el.height);
      queue();
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) queue();
    });
    observer.observe(el);
    resize.observe(el);
    reduce.addEventListener('change', queue);
    region.addEventListener('pointermove', point);
    el.classList.add('cast');
    return () => {
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      region.removeEventListener('pointermove', point);
      reduce.removeEventListener('change', queue);
      transport.current = null;
      el.classList.remove('cast');
      gl.deleteProgram(program);
    };
  }, []);
  useEffect(() => transport.current?.(form, paint, edge, speed, paused), [form, paint, edge, speed, paused]);
  return (
    <canvas
      className="sculpture"
      ref={canvas}
      aria-hidden="true"
      style={{ '--metal': paint, '--edge': edge }}
    />
  );
}
