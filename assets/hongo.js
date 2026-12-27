/* JK · hongo negro que se come el botón cuando se acerca el cursor. WebGL propio, sin librerías.
   El botón no cambia: esto es una capa encima. Solo con ratón; en el teléfono y con «reducir movimiento» no hace nada. */
(function () {
  if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var M = 200, SEG = 9, BORDE = 820, PIEL = 320, LARGOS = 500, CURSOR = 120, N = BORDE + PIEL + LARGOS + CURSOR;

  var RUIDO = 'float az(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
    'float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1,0)),f.x),mix(az(i+vec2(0,1)),az(i+vec2(1,1)),f.x),f.y);}' +
    'float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ru(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}';
  var VC = 'attribute vec2 a;uniform vec2 W;varying vec2 p;void main(){p=a;gl_Position=vec4(a.x/W.x*2.-1.,1.-a.y/W.y*2.,0.,1.);}';
  var FC = 'precision highp float;varying vec2 p;uniform vec4 B;uniform vec2 P,Q;uniform float R,T,F,K,I;uniform sampler2D X;uniform vec4 Z;' + RUIDO +
    'float ru2(vec2 q){return ru(q)*.68+ru(q*2.1+7.)*.32;}' +
    'float caja(vec2 q){vec2 d=abs(q-B.xy)-B.zw+B.w;return length(max(d,0.))+min(max(d.x,d.y),0.)-B.w;}' +
    'float letra(vec2 q){vec2 u=(q-Z.xy)/Z.zw,k=clamp(u,.004,.996);return texture2D(X,k).r*80.+length((u-k)*Z.zw);}' +
    'float forma(vec2 q){if(K>.5){float l=length(q-B.xy),an=atan(q.y-B.y,q.x-B.x);float x=l-I*23.+(ru2(vec2(cos(an),sin(an))*2.3+T*.25)-.5)*13.*(1.2-I);return max(l-17.4,x);}float b=caja(q)+(ru2(q*.045+vec2(T*.10,-T*.08))-.5)*2.6;float l=letra(q);float ra=1.-abs(ru2(q*.085+vec2(3.,T*.06))*2.-1.),r2=1.-abs(ru2(q*.19+9.)*2.-1.);float am=smoothstep(0.,14.,R);float f=l-R-am*(pow(ra,5.)*15.+pow(r2,6.)*6.-5.)+(ru(q*.4)-.5)*2.*am;' +
    'float h=max(12.-abs(b-f),0.)/12.;return max(b,f)+h*h*3.;}' +
    /* líquido liso: lomo ancho, ondas lentas y un bulto que jala el cursor */
    'float alto(vec2 q){float d=forma(q);float k=clamp(-d/21.,0.,1.);float lomo;if(K>.5){k=clamp(-d/17.,0.,1.);lomo=sqrt(max(1.-(1.-k)*(1.-k),0.))*14.+ru2(q*.17+T*.5)*4.*k;}'+
    'else{float z=1.-clamp(-caja(q)/31.,0.,1.);float fk=clamp(-d/7.,0.,1.);lomo=sqrt(max(1.-z*z,0.))*18.*sqrt(max(1.-(1.-fk)*(1.-fk),0.));}' +
    'vec2 v=normalize(Q-q+.01)*T*.10;float o=ru2(q*.028-v*.6+vec2(0.,T*.05));vec2 e=q-P;float bu=exp(-dot(e,e)/900.)*7.*F;' +
    'return lomo+o*9.*k+bu*k;}' +
    'float caj(vec2 e,vec2 c,vec2 m,float s){vec2 d=abs(e-c)-m;return (1.-smoothstep(-s,s,d.x))*(1.-smoothstep(-s,s,d.y));}' +
    'void main(){float d=forma(p);float a=1.-smoothstep(-.7,.7,d);' +
    'float so=.55*exp(-max(d,0.)/5.)*(1.-a)*smoothstep(2.,20.,R);' +
    /* el aro y el punto del cursor, que el negro va tapando */
    'if(K>.5){float l=length(p-B.xy);float ar=(1.-smoothstep(.5,1.6,abs(l-18.)));float pu=1.-smoothstep(2.3,3.5,l);vec3 te=mix(vec3(.44,.82,.78),vec3(.05,.07,.09),smoothstep(.55,1.,I));' +
    'float ex=max(ar,pu*(1.-a));so=max(so,.16*(1.-smoothstep(16.,18.,l)));if(a<.5||ar>.02){vec3 q=te*ex;float al=max(ex,so*(1.-ex));gl_FragColor=vec4(q,al);if(a<.5)return;}}' +
    'if(a<.003){gl_FragColor=vec4(.10*so,.12*so,.17*so,so);return;}' +
    'float h=alto(p);vec3 n=normalize(vec3(h-alto(p+vec2(1.5,0.)),h-alto(p+vec2(0.,1.5)),1.75));' +
    'vec3 r=reflect(vec3(0.,0.,-1.),n);vec2 e=r.xy;' +
    /* estudio: ventana con marco, tira lateral, lámpara y rebote de mesa */
    'float ve=caj(e,vec2(-.10,-.52),vec2(.44,.20),.07)*(1.-.75*caj(e,vec2(-.02,-.52),vec2(.022,.5),.018));' +
    'float ti=caj(e,vec2(-.80,.02),vec2(.10,.50),.08);float la=exp(-dot(e-vec2(.55,-.42),e-vec2(.55,-.42))*34.);' +
    'float me=caj(e,vec2(.15,.80),vec2(.62,.07),.10);float fr=pow(1.-max(n.z,0.),3.2);' +
    'float br=pow(max(dot(n,normalize(vec3(-.35,-.60,1.7))),0.),260.);' +
    'vec3 c=vec3(.007,.008,.011);' +
    'c+=mix(vec3(.30,.35,.45),vec3(.60,.68,.80),smoothstep(-.30,-.72,e.y))*ve*.62+vec3(.34,.42,.50)*ti*.55+vec3(.80,.88,1.)*la*.55+vec3(.13,.22,.25)*me*.6+vec3(.17,.21,.30)*fr*.8+vec3(1.)*br*.55;' +
    'gl_FragColor=vec4(c*a,max(a,so));}';
  var VP = 'attribute vec2 a;attribute vec4 b;attribute vec2 t;uniform vec2 W;varying vec4 v;varying vec2 g;void main(){v=b;g=t;gl_Position=vec4(a.x/W.x*2.-1.,1.-a.y/W.y*2.,0.,1.);}';
  /* v.x a lo ancho, v.y medio ancho en px, v.z opacidad, v.w posición raíz->punta; g = tangente. Brillo tipo cabello. */
  var FP = 'precision highp float;varying vec4 v;varying vec2 g;void main(){float w=v.y+.7;float e=abs(v.x)*w;float a=(1.-smoothstep(v.y-.45,v.y+.55,e))*v.z*min(1.,v.y*2.2+.35);' +
    'if(a<.004)discard;vec2 t=normalize(g);float x=clamp(v.x*w/max(v.y,.3),-1.,1.);vec3 n=normalize(vec3(-t.y*x,t.x*x,sqrt(max(1.-x*x,.02))));' +
    'vec3 L=normalize(vec3(-.45,-.75,.80));vec3 H=normalize(L+vec3(0.,0.,1.));float th=dot(vec3(t,0.),H);float k=pow(max(1.-th*th,0.),34.);' +
    'float d=max(dot(n,H),0.);float s=pow(d,26.)*.75+k*d*.24;float bo=pow(1.-n.z,2.)*.30;' +
    'vec3 c=vec3(.008,.009,.012)+vec3(.72,.84,.95)*s*(.35+.65*v.w*(1.3-v.w)*2.)+vec3(.16,.30,.36)*bo;gl_FragColor=vec4(c*a,a);}';

  function prog(gl, vs, fs) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (x) { var o = gl.createShader(x[0]); gl.shaderSource(o, x[1]); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); return p;
  }
  var az = Math.random, gauss = function () { return (az() + az() + az() - 1.5) / 1.5; };

  function hongo(b) {
    var cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
    if (!gl) return;
    var pc, pp; try { pc = prog(gl, VC, FC); pp = prog(gl, VP, FP); } catch (e) { if (window.console) console.warn('hongo', e.message); return; }
    var U = {}; ['W', 'B', 'P', 'Q', 'R', 'T', 'F', 'K', 'I', 'X', 'Z'].forEach(function (n) { U[n] = gl.getUniformLocation(pc, n); });
    var uW = gl.getUniformLocation(pp, 'W'), aC = gl.getAttribLocation(pc, 'a'), aA = gl.getAttribLocation(pp, 'a'), aB = gl.getAttribLocation(pp, 'b'), aT = gl.getAttribLocation(pp, 't');
    var bq = gl.createBuffer(), bp = gl.createBuffer(), bi = gl.createBuffer(), bk = gl.createBuffer();
    var vt = new Float32Array(N * (SEG + 1) * 2 * 8), ix = new Uint16Array(N * SEG * 6), i, j, z = 0;
    for (i = 0; i < N; i++) for (j = 0; j < SEG; j++) { var o = (i * (SEG + 1) + j) * 2; ix[z++] = o; ix[z++] = o + 1; ix[z++] = o + 2; ix[z++] = o + 1; ix[z++] = o + 3; ix[z++] = o + 2; }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);

    /* el texto en blanco, encima del hongo, solo aparece donde ya está negro */
    var tx = document.createElement('span'); tx.className = 'hongo-tx'; tx.setAttribute('aria-hidden', 'true');
    cv.className = 'hongo-cv'; cv.setAttribute('aria-hidden', 'true');
    b.parentNode.insertBefore(cv, b.nextSibling); b.parentNode.insertBefore(tx, cv.nextSibling);

    var W, H, cx, cy, ha, hb, esc, per, pts = [], raf = 0, vis = true, cerca = false, R = 0, t0 = 0, RM = 1;
    var tope = 2, lentos = 0, inf = 0, suelta = 0, lupa = document.createElement('i'), raiz = document.documentElement; lupa.className = 'hongo-lupa'; lupa.setAttribute('aria-hidden', 'true'); document.body.appendChild(lupa);
    var m = { x: 0, y: 0 }, s = { x: 0, y: 0 }, P = { x: 0, y: 0 }, qc = 0, jala = 0;
    var hs = [];
    for (i = 0; i < N; i++) {
      var tipo = i < PIEL ? 1 : i < PIEL + BORDE ? 0 : i < PIEL + BORDE + LARGOS ? 2 : 3, r = az();
      hs.push({ tipo: tipo, u: az(), v: az(), w: gauss(), f: az() * 6.28, g: .5 + az(), c: gauss(), ex: 0, ey: 0, vx: 0, vy: 0, on: 0, q: 0,
        l: tipo === 3 ? 4 + 9 * r : tipo === 2 ? .35 + .75 * Math.pow(az(), .55) : tipo === 1 ? 4 + 10 * r * r : 4 + 7 * r + (az() < .16 ? 6 + 13 * az() : 0),
        a: tipo === 2 ? .45 + 1.25 * az() * az() : tipo === 1 ? .32 + .38 * az() : .34 + .55 * az() });
    }
    hs.forEach(function (h, i) {
      h.o = 1; h.fi = (h.tipo === 0 && i >= PIEL + 430) || (h.tipo === 2 && i >= PIEL + BORDE + 95);
      if (!h.fi) return;
      h.a = .13 + .15 * az(); h.o = .30 + .34 * az(); h.w *= h.tipo === 2 ? 1.75 : 1.3; h.c *= 1.6;
      h.l = h.tipo === 2 ? .22 + .86 * az() : h.l * (1.5 + 1.5 * az());
    });
    function contorno(q) {
      q = ((q % per) + per) % per; var r = hb, a = ha - r, c = 0, k = Math.PI * r / 2, e;
      if (q < 2 * a) return [cx - a + q, cy - hb, 0, -1]; q -= 2 * a;
      if (q < k) { e = -Math.PI / 2 + q / r; return [cx + a + Math.cos(e) * r, cy - c + Math.sin(e) * r, Math.cos(e), Math.sin(e)]; } q -= k;
      if (q < 2 * c) return [cx + ha, cy - c + q, 1, 0]; q -= 2 * c;
      if (q < k) { e = q / r; return [cx + a + Math.cos(e) * r, cy + c + Math.sin(e) * r, Math.cos(e), Math.sin(e)]; } q -= k;
      if (q < 2 * a) return [cx + a - q, cy + hb, 0, 1]; q -= 2 * a;
      if (q < k) { e = Math.PI / 2 + q / r; return [cx - a + Math.cos(e) * r, cy + c + Math.sin(e) * r, Math.cos(e), Math.sin(e)]; } q -= k;
      if (q < 2 * c) return [cx - ha, cy + c - q, -1, 0]; q -= 2 * c;
      e = Math.PI + q / r; return [cx - a + Math.cos(e) * r, cy - c + Math.sin(e) * r, Math.cos(e), Math.sin(e)];
    }
    function medir() {
      var bw = b.offsetWidth, bh = b.offsetHeight; if (!bw) return;
      W = bw + 2 * M; H = bh + 2 * M; cx = W / 2; cy = H / 2; ha = bw / 2 + 5; hb = bh / 2 + 5; per = 4 * (ha - hb) + 2 * Math.PI * hb; RM = 74;
      esc = Math.min(tope, window.devicePixelRatio || 1); cv.width = Math.round(W * esc); cv.height = Math.round(H * esc);
      cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.style.left = (b.offsetLeft - M) + 'px'; cv.style.top = (b.offsetTop - M) + 'px';
      tx.textContent = b.textContent; tx.style.left = b.offsetLeft + 'px'; tx.style.top = b.offsetTop + 'px'; tx.style.width = bw + 'px'; tx.style.height = bh + 'px'; tx.style.lineHeight = bh + 'px';
      campo(bw, bh);
      pts = []; for (var q = 0; q < per; q += 4) { var c = contorno(q); pts.push([c[0], c[1], q]); }
      gl.viewport(0, 0, cv.width, cv.height);
      var x0 = cx - ha - 34, x1 = cx + ha + 34, y0 = cy - hb - 34, y1 = cy + hb + 34;
      gl.bindBuffer(gl.ARRAY_BUFFER, bq); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([x0, y0, x1, y0, x0, y1, x1, y1]), gl.STATIC_DRAW); despierta();
    }
    var tex = gl.createTexture(), DT = null, dw = 0, dh = 0, dx0 = 0, dy0 = 0;
    function campo(bw, bh) {
      var pad = 12, c2 = document.createElement('canvas'), k = c2.getContext('2d', { willReadFrequently: true }), cs = getComputedStyle(b); dw = bw + pad * 2; dh = bh + pad * 2; dx0 = M - pad; dy0 = M - pad;
      c2.width = dw; c2.height = dh; k.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; k.textBaseline = 'middle'; k.fillStyle = '#000';
      var tt = b.textContent.trim(); if (cs.textTransform === 'uppercase') tt = tt.toUpperCase();
      var es = parseFloat(cs.letterSpacing) || 0, an = 0, q; for (q = 0; q < tt.length; q++) an += k.measureText(tt[q]).width + es;
      var x = pad + (bw - an) / 2; for (q = 0; q < tt.length; q++) { k.fillText(tt[q], x, pad + bh / 2 + .5); x += k.measureText(tt[q]).width + es; }
      var im = k.getImageData(0, 0, dw, dh).data, pt = [], n = dw * dh, X2, Y2, e; DT = new Float32Array(n);
      for (q = 0; q < n; q++) { DT[q] = im[q * 4 + 3] > 110 ? 0 : 1e6; }
      /* distancia por barridos (chaflán): suficiente para que crezca parejo desde cada letra */
      var D1 = 1, D2 = 1.4142;
      for (Y2 = 0; Y2 < dh; Y2++) for (X2 = 0; X2 < dw; X2++) { q = Y2 * dw + X2; e = DT[q]; if (X2) e = Math.min(e, DT[q - 1] + D1); if (Y2) { e = Math.min(e, DT[q - dw] + D1); if (X2) e = Math.min(e, DT[q - dw - 1] + D2); if (X2 < dw - 1) e = Math.min(e, DT[q - dw + 1] + D2); } DT[q] = e; }
      for (Y2 = dh - 1; Y2 >= 0; Y2--) for (X2 = dw - 1; X2 >= 0; X2--) { q = Y2 * dw + X2; e = DT[q]; if (X2 < dw - 1) e = Math.min(e, DT[q + 1] + D1); if (Y2 < dh - 1) { e = Math.min(e, DT[q + dw] + D1); if (X2 < dw - 1) e = Math.min(e, DT[q + dw + 1] + D2); if (X2) e = Math.min(e, DT[q + dw - 1] + D2); } DT[q] = e; }
      var by = new Uint8Array(n * 4); for (q = 0; q < n; q++) { by[q * 4] = Math.min(255, DT[q] / 80 * 255); by[q * 4 + 3] = 255; }
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, dw, dh, 0, gl.RGBA, gl.UNSIGNED_BYTE, by);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (a) { gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]); });
    }
    function lejos(x, y) { var a = Math.max(0, Math.min(dw - 1, Math.round(x - dx0))), c = Math.max(0, Math.min(dh - 1, Math.round(y - dy0))); return DT[c * dw + a]; }
    function caja2(x, y) { var a = Math.max(0, Math.abs(x - cx) - (ha - hb)); return Math.hypot(a, y - cy) - hb; }
    function pega(x, y) { var k = 1e9, q = 0; for (var i = 0; i < pts.length; i++) { var d = (pts[i][0] - x) * (pts[i][0] - x) + (pts[i][1] - y) * (pts[i][1] - y); if (d < k) { k = d; q = pts[i][2]; } } return q; }

    function pelo(i, x, y, nx, ny, h, t, dt, vida) {
      /* hacia dónde quiere ir la punta */
      var dx = s.x - x, dy = s.y - y, D = Math.hypot(dx, dy) || 1, ux = dx / D, uy = dy / D, px, py, L, on = Math.sin(t * .0019 * h.g + h.f), on2 = Math.sin(t * .0031 * h.g + h.f * 2.3);
      var iman = jala * Math.exp(-Math.max(0, D - 20) / 85);
      if (h.tipo === 3) {
        L = h.l * vida; px = x + (nx - ny * (h.c * .8 + on * .5)) * L; py = y + (ny + nx * (h.c * .8 + on * .5)) * L;
      } else if (h.tipo === 2) {
        L = D * Math.min(1.02, h.l) * vida; var ab = h.w * 15 * Math.min(1, D / 60);
        px = x + ux * L - uy * (ab * .55 + on * 6 * (1.15 - Math.min(1, h.l))) + (h.l > .97 ? h.c * 7 : 0); py = y + uy * L + ux * (ab * .55 + on * 6 * (1.15 - Math.min(1, h.l))) + (h.l > .97 ? h.c * 5 : 0);
      } else {
        L = h.l * vida * (h.tipo ? 1 : .42 + 2.1 * iman); var mz = .25 + .75 * iman, ax = nx * (1 - mz * .6) + ux * mz + -ny * h.w * .55, ay = ny * (1 - mz * .6) + uy * mz + nx * h.w * .55, A = Math.hypot(ax, ay) || 1;
        px = x + ax / A * L - ay / A * on * L * .22; py = y + ay / A * L + ax / A * on * L * .22;
      }
      if (!h.on) { h.ex = x; h.ey = y; h.vx = h.vy = 0; h.on = 1; }
      var ri = h.tipo === 2 ? .10 + .10 * h.v + .12 * inf : h.tipo === 3 ? .34 : .20; h.vx = (h.vx + (px - h.ex) * ri * dt) * .70; h.vy = (h.vy + (py - h.ey) * ri * dt) * .70; h.ex += h.vx * dt; h.ey += h.vy * dt;
      /* curva: sale por la normal, hace barriga y termina en la punta */
      var ex = h.ex, ey = h.ey, l = Math.hypot(ex - x, ey - y), o = i * (SEG + 1) * 16;
      if (l < .8) { for (j = 0; j < (SEG + 1) * 16; j++) vt[o + j] = 0; return; }
      var tx_ = (ex - x) / l, ty_ = (ey - y) / l, ba = h.tipo === 2 ? h.w * 20 + on * 5 : (h.c * .45 + on * .12) * l;
      var k1 = h.tipo === 2 ? Math.min(26, l * .32) : l * .42, x1 = x + nx * k1 - ty_ * ba * .5, y1 = y + ny * k1 + tx_ * ba * .5;
      var x2 = x + tx_ * l * .68 - ty_ * ba * .9 * Math.min(1, l / 40 + (h.tipo === 2 ? 0 : 1)), y2 = y + ty_ * l * .68 + tx_ * ba * .9 * Math.min(1, l / 40 + (h.tipo === 2 ? 0 : 1));
      for (var j = 0; j <= SEG; j++) {
        var p = j / SEG, q = 1 - p, a0 = q * q * q, a1 = 3 * q * q * p, a2 = 3 * q * p * p, a3 = p * p * p;
        var X = a0 * x + a1 * x1 + a2 * x2 + a3 * ex, Y = a0 * y + a1 * y1 + a2 * y2 + a3 * ey;
        var gx = 3 * q * q * (x1 - x) + 6 * q * p * (x2 - x1) + 3 * p * p * (ex - x2), gy = 3 * q * q * (y1 - y) + 6 * q * p * (y2 - y1) + 3 * p * p * (ey - y2), G = Math.hypot(gx, gy) || 1; gx /= G; gy /= G;
        if (h.tipo === 2) { var on3 = Math.sin(p * 9 + h.f + t * .0024) * 1.5 * p * q * 4 * h.g; X += -gy * on3; Y += gx * on3; }
        var w = h.tipo === 2 ? h.a * (1 + inf * (h.fi ? .3 : .9)) * (1 - .62 * p) + inf * .7 * Math.pow(p, 5) + (h.fi ? .5 : 3.6) * Math.pow(q, 7) : h.a * (1 - p * .88) + (h.fi ? .15 : .55) * Math.pow(q, 5), e = w + .7, al = Math.min(1, vida * 2) * h.o * (h.fi ? 1 - .5 * p : 1);
        for (var lado = -1; lado <= 1; lado += 2) { vt[o++] = X - gy * e * lado; vt[o++] = Y + gx * e * lado; vt[o++] = lado; vt[o++] = w; vt[o++] = al; vt[o++] = p; vt[o++] = gx; vt[o++] = gy; }
      }
    }
    function paso(t) {
      raf = 0; if (!vis) return;
      var bruto = t0 ? t - t0 : 16.7, dt = Math.min(2.2, bruto / 16.7); t0 = t;
      /* si la computadora va lenta, se baja la resolución una vez */
      if (bruto > 30 && bruto < 400 && tope > 1 && ++lentos > 40) { tope = 1; medir(); }
      var me = cerca ? 1 : 0; jala += (me - jala) * (me ? .07 : .16) * dt;
      R += (me ? .30 + R * .016 : -(.55 + R * .022)) * dt * (me || jala < .35 ? 1 : 0); R = Math.max(0, Math.min(RM, R));
      /* mientras más rato lo tenga agarrado, más se infecta el cursor y más cuesta sacarlo */
      var agarre = pts.length ? contorno(qc) : [m.x, m.y], tx0 = m.x - agarre[0], ty0 = m.y - agarre[1], TD = Math.hypot(tx0, ty0) || 1, fuera = !(Math.abs(m.x - cx) < ha && Math.abs(m.y - cy) < hb);
      if (suelta > 0) { suelta -= dt / 34; inf = Math.max(0, inf - dt / 26); }
      else if (cerca && jala > .55 && R > RM * .5) inf = Math.min(1, inf + dt / 270);
      else if (!cerca) inf = Math.max(0, inf - dt / 60);
      var limite = 118 + inf * 190, gx0 = m.x, gy0 = m.y;
      if (fuera && inf > .06 && suelta <= 0) {
        if (TD > limite) { suelta = 1; cerca = TD < 118; }          /* se arrancó */
        else { var ce = TD * (1 - .60 * inf * Math.min(1, TD / 60)), te = Math.pow(TD / limite, 4) * 2.6 * inf; gx0 = agarre[0] + tx0 / TD * ce + (az() - .5) * te; gy0 = agarre[1] + ty0 / TD * ce + (az() - .5) * te; }
      }
      if (suelta > 0) { s.vx = ((s.vx || 0) + (m.x - s.x) * .30 * dt) * .66; s.vy = ((s.vy || 0) + (m.y - s.y) * .30 * dt) * .66; s.x += s.vx * dt; s.y += s.vy * dt; }
      else { s.vx = s.vy = 0; var se = inf > .02 ? .85 : .45; s.x += (gx0 - s.x) * Math.min(1, se * dt); s.y += (gy0 - s.y) * Math.min(1, se * dt); }
      var pinta = inf > .012; raiz.classList.toggle('hongo-agarra', pinta);
      lupa.style.opacity = pinta ? Math.min(1, inf * 6) : 0; if (pinta) { var rc = b.parentNode.getBoundingClientRect(); lupa.style.transform = 'translate(' + (rc.left + b.offsetLeft - M + s.x - 18).toFixed(1) + 'px,' + (rc.top + b.offsetTop - M + s.y - 18).toFixed(1) + 'px)'; }
      var q = pega(s.x, s.y), dq = q - qc; dq -= Math.round(dq / per) * per; qc += dq * Math.min(1, .16 * dt);
      var tr = b.style.transform; cv.style.transform = tr; tx.style.transform = tr;
      var dentro = Math.abs(s.x - cx) < ha - 4 && Math.abs(s.y - cy) < hb - 4, sale = Math.max(0, Math.min(1, (R - 30) / 22)) * (dentro ? 0 : 1);
      for (var i = 0; i < N; i++) {
        var h = hs[i], c, x, y, nx, ny, d, vida;
        if (h.tipo === 1) { x = cx + (h.u * 2 - 1) * (ha - 3); y = cy + (h.v * 2 - 1) * (hb - 3); d = lejos(x, y); nx = lejos(x + 3, y) - lejos(x - 3, y) + h.w * .8; ny = lejos(x, y + 3) - lejos(x, y - 3) + h.c * .8; var nn = Math.hypot(nx, ny) || 1; nx /= nn; ny /= nn;
          /* en el frente crecen hacia lo que se están comiendo; detrás quedan cortos */
          var fr = R - d + 3 + h.c * 7; vida = fr < 0 || R < 1 || caja2(x, y) > -3 ? 0 : Math.min(1, fr / 4) * 1.5 * Math.exp(-fr / 9); if (vida < .06) vida = 0; }
        else if (h.tipo === 0) { c = contorno(h.u * per); x = c[0] - c[2] * 3; y = c[1] - c[3] * 3; nx = c[2]; ny = c[3]; d = lejos(x, y); vida = Math.max(0, Math.min(1, (R - d + 2) / 12)); }
        else if (h.tipo === 3) { var an = h.u * 6.2832 + Math.sin(t * .0004 + h.f) * .5, fu = h.v > .42;
          /* unos se retuercen adentro del círculo; otros ya se asoman por el borde */
          var ra = fu ? 16.5 : 13 * h.v * 2.2 * inf; nx = Math.cos(an); ny = Math.sin(an); x = s.x + nx * ra; y = s.y + ny * ra; vida = fu ? Math.max(0, Math.min(1, (inf - .45) / .5)) : Math.min(1, inf * 2.4) * Math.max(0, 1 - Math.max(0, inf - .45) * 2.6); if (vida < .05) vida = 0; }
        else { dq = qc + h.w * Math.min(62, ha * .62); if (!h.on) h.q = dq; d = dq - h.q; d -= Math.round(d / per) * per; h.q += d * Math.min(1, (.05 + .13 * h.v) * dt); c = contorno(h.q); x = c[0] - c[2] * 4; y = c[1] - c[3] * 4; nx = c[2]; ny = c[3]; h.k = (h.k || 0) + (sale * jala * (suelta > 0 ? 0 : 1) - (h.k || 0)) * (suelta > 0 ? .10 + .25 * h.u : .05 + .10 * h.u) * dt; vida = h.k < .01 ? 0 : h.k; }
        pelo(i, x, y, nx, ny, h, t, dt, vida);
      }
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (R > 0) {
        gl.useProgram(pc); gl.bindBuffer(gl.ARRAY_BUFFER, bq); gl.enableVertexAttribArray(aC); gl.vertexAttribPointer(aC, 2, gl.FLOAT, false, 0, 0);
        gl.uniform2f(U.W, W, H); gl.uniform4f(U.B, cx, cy, ha, hb); gl.uniform2f(U.P, P.x, P.y); gl.uniform2f(U.Q, s.x, s.y); gl.uniform1f(U.R, R); gl.uniform1f(U.T, t / 1000 % 600); gl.uniform1f(U.F, jala); gl.uniform1f(U.K, 0); gl.uniform1i(U.X, 0); gl.uniform4f(U.Z, dx0, dy0, dw, dh); gl.uniform1f(U.I, inf);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (pinta) { gl.bindBuffer(gl.ARRAY_BUFFER, bk); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([s.x - 26, s.y - 26, s.x + 26, s.y - 26, s.x - 26, s.y + 26, s.x + 26, s.y + 26]), gl.DYNAMIC_DRAW); gl.vertexAttribPointer(aC, 2, gl.FLOAT, false, 0, 0); gl.uniform1f(U.K, 1); gl.uniform4f(U.B, s.x, s.y, 18, 18); gl.uniform1f(U.R, 60); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
        gl.useProgram(pp); gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferData(gl.ARRAY_BUFFER, vt, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(aA); gl.vertexAttribPointer(aA, 2, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(aB); gl.vertexAttribPointer(aB, 4, gl.FLOAT, false, 32, 8); gl.enableVertexAttribArray(aT); gl.vertexAttribPointer(aT, 2, gl.FLOAT, false, 32, 24);
        gl.uniform2f(uW, W, H); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0);
      }
      tx.style.opacity = Math.max(0, Math.min(1, (R - 9) / 14)).toFixed(3);
      if (!cerca && R <= 0 && inf <= 0) { suelta = 0; t0 = 0; hs.forEach(function (h) { h.on = 0; h.k = 0; }); return; }
      raf = requestAnimationFrame(paso);
    }
    function despierta() { if (!raf && vis) raf = requestAnimationFrame(paso); }
    addEventListener('pointermove', function (e) {
      var r = b.parentNode.getBoundingClientRect(), x = e.clientX - r.left - b.offsetLeft + M, y = e.clientY - r.top - b.offsetTop + M;
      cerca = Math.hypot(Math.max(Math.abs(x - cx) - ha, 0), Math.max(Math.abs(y - cy) - hb, 0)) < (inf > .06 && suelta <= 0 ? 118 + inf * 190 : 118);
      m.x = x; m.y = y; if (!cerca) return;
      if (R <= 0) { s.x = x; s.y = y; qc = pega(x, y); var c = contorno(qc); P.x = c[0]; P.y = c[1]; }
      despierta();
    }, { passive: true });
    /* al hacer clic se suelta: el clic siempre cae donde está el ratón de verdad */
    addEventListener('pointerdown', function () { if (inf > .02) { suelta = 1; s.x = m.x; s.y = m.y; } }, { passive: true });
    document.addEventListener('mouseleave', function () { cerca = false; });
    addEventListener('resize', medir); if (document.fonts && document.fonts.ready) document.fonts.ready.then(medir);
    if (window.MutationObserver) new MutationObserver(medir).observe(b, { childList: true, characterData: true, subtree: true });
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) despierta(); else { inf = 0; cerca = false; raiz.classList.remove('hongo-agarra'); lupa.style.opacity = 0; } }).observe(b);
    cv.addEventListener('webglcontextlost', function () { vis = false; cv.remove(); tx.remove(); lupa.remove(); raiz.classList.remove('hongo-agarra'); });
    medir();
  }
  Array.prototype.forEach.call(document.querySelectorAll('.btn.hongo'), hongo);
})();
