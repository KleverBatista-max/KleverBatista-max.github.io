/* JK · líneas de luz de fondo en la portada (WebGL sin librerías). Efecto «shader lines», con los colores del sitio.
   Se detiene fuera de pantalla o con la pestaña oculta. Con «reducir movimiento» no se dibuja. */
(function () {
  var sec = document.getElementById('inicio');
  if (!sec || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;
  var FS = 'precision highp float;uniform vec2 r,o;uniform float t;' +
    'float az(float x){return fract(sin(x)*1e4);}' +
    'void main(){vec2 u=(gl_FragCoord.xy-o)*2./min(r.x,r.y);u.x=floor(u.x*64.)/64.;u.y=floor(u.y*128.)/128.;' +
    'float k=t*.06+az(u.x)*.4,l=length(u);vec3 c=vec3(0.);' +
    'for(int j=0;j<3;j++){float s=0.;for(int i=0;i<5;i++){float f=float(i);s+=.0008*f*f/max(abs(fract(k-.01*float(j)+f*.01)-l),.0012);}if(j==0)c.x=s;else if(j==1)c.y=s;else c.z=s;}' +
    /* los tres canales del original, llevados a turquesa, blanco y azul noche */
    'c=min(c,vec3(1.6));vec3 z=c.x*vec3(.10,.46,.52)+c.y*vec3(.44,.82,.78)*.62+c.z*vec3(.62,.70,.95)*.34;float a=clamp(max(z.r,max(z.g,z.b)),0.,1.);gl_FragColor=vec4(z,a);}';
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }
  var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { if (window.console) console.warn('lineas', gl.getProgramInfoLog(p)); return; }
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  var ur = gl.getUniformLocation(p, 'r'), ut = gl.getUniformLocation(p, 't'), uo = gl.getUniformLocation(p, 'o'), jk = document.querySelector('.seal-jk') || sec, raf = 0, ve = true, T = 1, u = 0;
  cv.className = 'lineas-cv'; cv.setAttribute('aria-hidden', 'true'); sec.insertBefore(cv, sec.firstChild);
  function medir() { var e = Math.min(1.25, window.devicePixelRatio || 1); cv.width = Math.max(1, Math.round(sec.clientWidth * e)); cv.height = Math.max(1, Math.round(sec.clientHeight * e)); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(ur, cv.width, cv.height); }
  function paso(n) { raf = 0; if (!ve || document.hidden) { u = 0; return; } T += Math.min(50, n - (u || n)) * .0022; u = n; /* las líneas nacen del centro del JK, aunque se mueva */
    var q = jk.getBoundingClientRect(), v = cv.getBoundingClientRect(), k = cv.width / (v.width || 1); gl.uniform2f(uo, (q.left + q.width / 2 - v.left) * k, cv.height - (q.top + q.height / 2 - v.top) * k); gl.uniform1f(ut, T); gl.drawArrays(gl.TRIANGLES, 0, 3); raf = requestAnimationFrame(paso); }
  function sigue() { if (!raf && ve && !document.hidden) raf = requestAnimationFrame(paso); }
  medir(); addEventListener('resize', medir); if (window.ResizeObserver) new ResizeObserver(medir).observe(sec);
  document.addEventListener('visibilitychange', sigue);
  if (window.IntersectionObserver) new IntersectionObserver(function (es) { ve = es[0].isIntersecting; sigue(); }).observe(sec);
  sigue();
})();
