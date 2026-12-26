document.documentElement.classList.add('js');

// Mobile menu
const burger = document.querySelector('.burger');
const links = document.getElementById('links');
const setMenu = (open) => { links.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
burger.addEventListener('click', () => setMenu(!links.classList.contains('open')));
links.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

// Monthly or yearly prices
const bills = document.querySelectorAll('[data-bill]');
bills.forEach((button) => button.addEventListener('click', () => {
  bills.forEach((b) => b.setAttribute('aria-pressed', b === button));
  document.querySelectorAll('[data-month]').forEach((el) => { el.textContent = el.dataset[button.dataset.bill]; });
}));

// Fade sections in as they appear
const watcher = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); watcher.unobserve(e.target); }
}), { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach((el) => watcher.observe(el));

// Animated light streams behind the headline (plain WebGL, no libraries)
const canvas = document.getElementById('light');
const gl = canvas.getContext('webgl');
if (gl) {
  const shader = (type, source) => { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); return s; };
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }'));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `
    precision highp float; uniform vec2 res; uniform float t;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
      return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+1.), f.x), f.y); }
    void main(){
      vec2 p = (gl_FragCoord.xy - .5*res) / res.y;
      p = mat2(.83, .56, -.56, .83) * p;
      vec3 col = vec3(.02, .024, .04);
      for (int k = 0; k < 7; k++) {
        float i = float(k);
        float y = p.y + (i-3.)*.15 + .2*noise(vec2(p.x*1.3 - t*.18 + i*4., i));
        float glow = pow(noise(vec2(p.x*1.8 - t*.3 + i, y*7.)), 3.);
        vec3 tint = mod(i, 3.) < 1. ? vec3(1., .5, .18) : vec3(.12, .55, 1.);
        col += tint * glow * (exp(-abs(y)*15.)*2.2 + .012/(abs(y)+.008));
      }
      gl_FragColor = vec4(col, 1.);
    }`));
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const res = gl.getUniformLocation(program, 'res');
  const time = gl.getUniformLocation(program, 't');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true;
  const draw = (ms) => {
    // Half resolution is plenty for soft light and saves battery.
    const w = Math.round(canvas.clientWidth * 0.6), h = Math.round(canvas.clientHeight * 0.6);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    gl.uniform2f(res, w, h);
    gl.uniform1f(time, ms / 1000 + 6);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (visible && !still) requestAnimationFrame(draw);
  };
  new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was) requestAnimationFrame(draw); }).observe(canvas);
  requestAnimationFrame(draw);
}
