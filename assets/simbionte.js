/* JK · simbionte: el botón se deja comer por algo vivo. Sin librerías.
   La forma sale de una simulación de Physarum polycephalum (el moho que busca comida): miles de células siguen el rastro de
   las otras y buscan el cursor; de ahí nacen solas las venas. Primero sale un solo filamento, toca el cursor y luego se puebla.
   La simulación da un relieve y WebGL lo pinta como piel negra mojada (luz, reflejos, sombra propia y sombra sobre la página).
   Solo con ratón. El cursor del sistema no se toca. Con «reducir movimiento» no hace nada. */
(function () {
  if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var M = 190, C = 1.25, N = 2450, PIEL = 1300;

  var VS = 'attribute vec2 a;uniform vec2 W;varying vec2 p;void main(){p=a;gl_Position=vec4(a.x/W.x*2.-1.,1.-a.y/W.y*2.,0.,1.);}';
  var FS = 'precision highp float;varying vec2 p;uniform sampler2D X;uniform vec2 W,G;uniform float T,E;' +
    'float az(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
    'float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1,0)),f.x),mix(az(i+vec2(0,1)),az(i+vec2(1,1)),f.x),f.y);}' +
    'float t1(vec2 q){return texture2D(X,q/W).r*E;}' +
    /* muestreo bicúbico: el relieve sale liso, sin cuadritos */
    'float al(vec2 q){vec2 c=q/W*G-.5,f=fract(c);c=floor(c);vec2 f2=f*f,f3=f2*f;vec2 w0=(1.-3.*f+3.*f2-f3)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3;' +
    'vec2 g0=w0+w1,g1=w2+w3,h0=(c-.5+w1/g0)/G+0.,h1=(c+1.5+w3/g1)/G;return E*(g0.y*(g0.x*texture2D(X,vec2(h0.x,h0.y)).r+g1.x*texture2D(X,vec2(h1.x,h0.y)).r)+g1.y*(g0.x*texture2D(X,vec2(h0.x,h1.y)).r+g1.x*texture2D(X,vec2(h1.x,h1.y)).r));}' +
    'float caj(vec2 e,vec2 c,vec2 m,float s){vec2 d=abs(e-c)-m;return (1.-smoothstep(-s,s,d.x))*(1.-smoothstep(-s,s,d.y));}' +
    'float ggx(float nh,float r){float a=r*r,a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(3.1416*d*d);}' +
    'void main(){float h=al(p);float a=smoothstep(.55,1.35,h);' +
    /* sombra arrojada: se camina hacia la luz por el relieve */
    'vec2 l2=normalize(vec2(-.52,-.85));float so=0.;for(int i=1;i<=9;i++){float s=float(i)*2.3;so=max(so,(t1(p+l2*s)-h-s*.42)/(2.2+s*.22));}so=clamp(so,0.,1.);' +
    'float oc=0.;for(int i=0;i<8;i++){float g=float(i)*.7854+.3;vec2 o=vec2(cos(g),sin(g));oc+=smoothstep(.5,6.,t1(p+o*4.5))+.7*smoothstep(.5,6.,t1(p+o*10.));}oc/=13.6;' +
    'float fondo=clamp(so*.62+oc*.55,0.,.86)*(1.-a);' +
    'if(a<.004){if(fondo<.004)discard;gl_FragColor=vec4(vec3(.004,.007,.010)*fondo,fondo);return;}' +
    'float e=.9;vec2 gr=vec2(al(p+vec2(e,0.))-al(p-vec2(e,0.)),al(p+vec2(0.,e))-al(p-vec2(0.,e)))/(2.*e);' +
    /* piel: poros, pliegues finos y película mojada que se mueve */
    'vec2 q=p*.62+gr*1.4;float b0=ru(q)+.5*ru(q*2.3+4.),b1=ru(q+vec2(.35,0.))+.5*ru(q*2.3+4.+vec2(.8,0.)),b2=ru(q+vec2(0.,.35))+.5*ru(q*2.3+4.+vec2(0.,.8));' +
    'vec2 mi=vec2(b1-b0,b2-b0)*.42;vec2 ag=vec2(ru(p*.11+vec2(T*.35,0.))-.5,ru(p*.11+vec2(7.,-T*.3))-.5)*.34;' +
    'vec3 n=normalize(vec3(-gr*.95-mi-ag,1.));vec3 nl=normalize(vec3(-gr*.95-ag*.7-mi*.25,1.));' +
    'vec3 V=vec3(0.,0.,1.),L1=normalize(vec3(-.52,-.85,.95)),L2=normalize(vec3(.85,.15,.55)),L3=normalize(vec3(-.1,.95,.35));' +
    'float som=1.-so*.8,cav=1.-clamp(oc*.95-h*.05,0.,.55);' +
    'float s1=ggx(max(dot(nl,normalize(L1+V)),0.),.26)*max(dot(nl,L1),0.)*som;float s2=ggx(max(dot(n,normalize(L2+V)),0.),.40)*max(dot(n,L2),0.);float s3=ggx(max(dot(n,normalize(L3+V)),0.),.46)*max(dot(n,L3),0.);' +
    'vec3 r=reflect(-V,nl);vec2 u=r.xy;float fr=.04+.96*pow(1.-max(nl.z,0.),5.);' +
    'float ve=caj(u,vec2(-.18,-.60),vec2(.40,.17),.06)*(1.-.8*caj(u,vec2(-.12,-.60),vec2(.02,.5),.015));float ti=caj(u,vec2(-.82,.0),vec2(.09,.5),.08);float me=caj(u,vec2(.2,.80),vec2(.6,.08),.12);' +
    /* luz que se cuela por lo delgado: borde vino y verde petróleo */
    'float fi=exp(-h*.42);vec3 sub=mix(vec3(.050,.010,.022),vec3(.010,.050,.052),ru(p*.045+3.))*fi*1.5*(.45+.55*max(dot(n,L1),0.));' +
    'vec3 c=vec3(.0055,.0058,.0075)*(.6+.8*b0)+sub;' +
    'c+=vec3(1.,.97,.92)*min(s1,9.)*.13+vec3(.35,.66,.76)*min(s2,3.)*.032+vec3(.30,.27,.44)*min(s3,3.)*.050;' +
    'c+=(vec3(.62,.72,.84)*ve*.42*som+vec3(.34,.46,.55)*ti*.34+vec3(.12,.24,.26)*me*.4)*(.55+fr)+vec3(.30,.50,.58)*pow(1.-max(nl.z,0.),2.2)*.34;' +
    'c*=cav;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14)*1.25;c+=(az(p+T)-.5)*.012;' +
    'float al2=max(a,fondo);gl_FragColor=vec4(clamp(c,0.,1.)*a,al2);}';

  var VP = 'attribute vec2 a;attribute vec4 b;attribute vec2 t;uniform vec2 W;varying vec4 v;varying vec2 g;void main(){v=b;g=t;gl_Position=vec4(a.x/W.x*2.-1.,1.-a.y/W.y*2.,0.,1.);}';
  /* v.x a lo ancho, v.y medio ancho en px, v.z opacidad, v.w posición raíz->punta; g = tangente. Brillo tipo cabello. */
  var FP = 'precision highp float;varying vec4 v;varying vec2 g;void main(){float w=v.y+.7;float e=abs(v.x)*w;float a=(1.-smoothstep(v.y-.45,v.y+.55,e))*v.z*min(1.,v.y*2.2+.35);' +
    'if(a<.004)discard;vec2 t=normalize(g);float x=clamp(v.x*w/max(v.y,.3),-1.,1.);vec3 n=normalize(vec3(-t.y*x,t.x*x,sqrt(max(1.-x*x,.02))));' +
    'vec3 L=normalize(vec3(-.45,-.75,.80));vec3 H=normalize(L+vec3(0.,0.,1.));float th=dot(vec3(t,0.),H);float k=pow(max(1.-th*th,0.),34.);' +
    'float d=max(dot(n,H),0.);float s=pow(d,26.)*.75+k*d*.24;float bo=pow(1.-n.z,2.)*.30;' +
    'vec3 c=vec3(.008,.009,.012)+vec3(.80,.92,1.)*1.7*s*(.35+.65*v.w*(1.3-v.w)*2.)+vec3(.16,.30,.36)*bo;gl_FragColor=vec4(c*a,a);}';


  var az = Math.random;

  function simbionte(b) {
    var cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl || !gl.getExtension('OES_texture_float')) return;
    var lineal = !!gl.getExtension('OES_texture_float_linear'), U = {};
    function programa(vs, fs) {
      var q = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (x) { var o = gl.createShader(x[0]); gl.shaderSource(o, x[1]); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && window.console) console.warn('simbionte', gl.getShaderInfoLog(o)); gl.attachShader(q, o); });
      gl.linkProgram(q); return gl.getProgramParameter(q, gl.LINK_STATUS) ? q : null;
    }
    var pr = programa(VS, FS); if (!pr) return;
    gl.useProgram(pr); ['X', 'W', 'G', 'T', 'E'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    var bq = gl.createBuffer(), la = gl.getAttribLocation(pr, 'a'); gl.bindBuffer(gl.ARRAY_BUFFER, bq); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (a) { gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]); });
    gl.clearColor(0, 0, 0, 0); gl.disable(gl.BLEND);

    var tx = document.createElement('span'); tx.className = 'simb-tx'; tx.setAttribute('aria-hidden', 'true');
    cv.className = 'simb-cv'; cv.setAttribute('aria-hidden', 'true');
    b.parentNode.insertBefore(cv, b.nextSibling); b.parentNode.insertBefore(tx, cv.nextSibling);

    var W, H, bw, bh, cx, cy, ha, hb, gw, gh, tope = 2, lentos = 0, raf = 0, vis = true, cerca = false, listo = false;
    var A, B2, HT, HB, thr, fue, letras, m = { x: 0, y: 0 }, s = { x: 0, y: 0 };
    var R = 0, pob = 0, fase = 0, guia = null, t0 = 0, acum = 0, tick = 0;   // fase: 0 dormido, 1 sale el filamento, 2 se puebla, 3 se recoge
    var X = new Float32Array(N), Y = new Float32Array(N), D = new Float32Array(N), V = new Float32Array(N), viva = new Uint8Array(N), carril = new Float32Array(N), perx = 0, pery = 0;
    /* cada grupo de células tiene su camino: por eso salen varias ramas y no una sola pata */
    for (var ci = 0; ci < N; ci++) { var gc = ci % 9; carril[ci] = (gc - 4) / 4 * (.86 + .14 * az()) * (gc % 2 ? 1 : .82); }


    /* ---- pelos finos: brotan de las venas y del borde, hacia afuera, y se inclinan hacia el cursor ---- */
    var SEG = 7, NP = 1720, BO = 760, LG = 260, vt = new Float32Array(NP * (SEG + 1) * 16), ix = new Uint16Array(NP * SEG * 6), hs = [], zz = 0, pp = programa(VP, FP), bp = gl.createBuffer(), bi = gl.createBuffer();
    var uW2 = gl.getUniformLocation(pp, 'W'), pA = gl.getAttribLocation(pp, 'a'), pB = gl.getAttribLocation(pp, 'b'), pT = gl.getAttribLocation(pp, 't');
    (function () {
      for (var i = 0; i < NP; i++) {
        var fino = az() < .72; hs.push({ bo: i < BO, lg: i >= NP - LG, k: (az() + az() - 1), al: .30 + .78 * Math.pow(az(), .6), u: az(), w: (az() + az() + az() - 1.5) / 1.5, c: (az() + az() - 1), f: az() * 6.283, g: .5 + az(), v: 0, on: 0, x: 0, y: 0, nx: 0, ny: 0, ex: 0, ey: 0, vx: 0, vy: 0,
          l: (fino ? 8 + 22 * az() * az() + 6 * az() : 5 + 9 * az()), a: fino ? .16 + .18 * az() : .32 + .42 * az(), o: fino ? .46 + .40 * az() : .95 });
        for (var j = 0; j < SEG; j++) { var o = (i * (SEG + 1) + j) * 2; ix[zz++] = o; ix[zz++] = o + 1; ix[zz++] = o + 2; ix[zz++] = o + 1; ix[zz++] = o + 3; ix[zz++] = o + 2; }
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    })();
    function peina(t) {
      for (var i = 0; i < NP; i++) {
        var h = hs[i], q, gx, gy, k, meta = 0, o = i * (SEG + 1) * 16, j;
        if (h.bo) { /* borde del botón, cuando ya está cubierto */
          if (!h.fijo) { var an = h.u * 6.283, dx = Math.cos(an), dy = Math.sin(an), re = ha - hb, L0 = 4 * re + 6.283 * hb, z = h.u * L0; h.fijo = 1;
            if (z < 2 * re) { h.x = cx - re + z; h.y = cy - hb; h.nx = 0; h.ny = -1; } else if ((z -= 2 * re) < 2 * re) { h.x = cx + re - z; h.y = cy + hb; h.nx = 0; h.ny = 1; }
            else { z = (z - 2 * re) / hb; dx = Math.sin(z); dy = -Math.cos(z); h.x = cx + (dx > 0 ? re : -re) + dx * hb; h.y = cy + dy * hb; h.nx = dx; h.ny = dy; }
            h.x -= h.nx * 3; h.y -= h.ny * 3; }
          q = (h.y / C | 0) * gw + (h.x / C | 0); meta = Math.max(0, Math.min(1, (R - thr[q]) / 12));
        } else if (h.lg) { /* hebra larga: sale del borde que mira al cursor y lo busca */
          var an2 = Math.atan2(s.y - cy, (s.x - cx) * hb / ha) + h.k * 1.15, d2 = Math.cos(an2), d3 = Math.sin(an2), qx = cx + (d2 > 0 ? 1 : -1) * Math.min(ha - hb, Math.abs(d2) * ha) + d2 * (hb - 4), qy = cy + d3 * (hb - 4);
          if (!h.on) { h.x = h.ex = qx; h.y = h.ey = qy; h.on = 1; } h.x += (qx - h.x) * (.05 + .06 * h.u); h.y += (qy - h.y) * (.05 + .06 * h.u); h.nx = d2; h.ny = d3;
          meta = fase === 2 && pastilla(s.x, s.y) > 6 ? Math.max(0, Math.min(1, (pob - .10 - .5 * h.u) * 5)) : 0;
        } else if (pob > .03) { /* sobre una vena viva: si la vena muere, el pelo se encoge y busca otra */
          q = (h.y / C | 0) * gw + (h.x / C | 0);
          if (h.v < .04 && (!h.on || A[q] < .3)) { var r = PIEL + (az() * (N - PIEL) | 0); if (viva[r]) { h.x = X[r]; h.y = Y[r]; q = (h.y / C | 0) * gw + (h.x / C | 0); if (A[q] > .32) { gx = A[q + 2] - A[q - 2]; gy = A[q + 2 * gw] - A[q - 2 * gw]; k = Math.hypot(gx, gy) || 1; h.nx = -gx / k; h.ny = -gy / k; h.on = 1; h.ex = h.x; h.ey = h.y; h.vx = h.vy = 0; } else h.on = 0; } }
          meta = h.on && A[q] > .3 ? Math.min(1, pob * 3) : 0;
        }
        h.v += (meta - h.v) * (meta > h.v ? .06 : .13);
        if (h.v < .04) { for (j = 0; j < (SEG + 1) * 16; j++) vt[o + j] = 0; h.ex = h.x; h.ey = h.y; continue; }
        var ax = s.x - h.x, ay = s.y - h.y, D0 = Math.hypot(ax, ay) || 1, im = (fase === 3 ? 0 : Math.exp(-D0 / 70)), on = Math.sin(t * .0016 * h.g + h.f), L = h.l * h.v * (h.bo ? .62 + 1.7 * im : .85 + .7 * im);
        var tx1 = h.nx + ax / D0 * im * .9 - h.ny * (h.w * .55 + on * .16), ty1 = h.ny + ay / D0 * im * .9 + h.nx * (h.w * .55 + on * .16); k = Math.hypot(tx1, ty1) || 1;
        if (h.lg) { L = D0 * h.al * h.v; var ar = h.k * 16 + on * 5 * (1.2 - Math.min(1, h.al)), fu = h.al > .96 ? 9 : 0; tx1 = ax / D0 * L - ay / D0 * (ar + h.c * fu); ty1 = ay / D0 * L + ax / D0 * (ar + h.c * fu); k = L = 1; }
        h.vx = (h.vx + (h.x + tx1 / k * L - h.ex) * .16) * .72; h.vy = (h.vy + (h.y + ty1 / k * L - h.ey) * .16) * .72; h.ex += h.vx; h.ey += h.vy;
        var ex = h.ex, ey = h.ey, l = Math.hypot(ex - h.x, ey - h.y) || 1, ux = (ex - h.x) / l, uy = (ey - h.y) / l, ba = h.lg ? h.c * 16 + on * 4 : (h.c * .5 + on * .1) * l;
        var l4 = h.lg ? Math.min(24, l * .35) : l * .4, x1 = h.x + h.nx * l4, y1 = h.y + h.ny * l4, x2 = h.x + ux * l * .7 - uy * ba, y2 = h.y + uy * l * .7 + ux * ba;
        for (j = 0; j <= SEG; j++) {
          var p = j / SEG, c = 1 - p, a0 = c * c * c, a1 = 3 * c * c * p, a2 = 3 * c * p * p, a3 = p * p * p, x = a0 * h.x + a1 * x1 + a2 * x2 + a3 * ex, y = a0 * h.y + a1 * y1 + a2 * y2 + a3 * ey;
          gx = 3 * c * c * (x1 - h.x) + 6 * c * p * (x2 - x1) + 3 * p * p * (ex - x2); gy = 3 * c * c * (y1 - h.y) + 6 * c * p * (y2 - y1) + 3 * p * p * (ey - y2); k = Math.hypot(gx, gy) || 1; gx /= k; gy /= k;
          var w = h.a * (1 - p * .8) + (h.o > .9 ? 1.3 : .35) * Math.pow(c, 5), e = w + .7;
          for (var lado = -1; lado <= 1; lado += 2) { vt[o++] = x - gy * e * lado; vt[o++] = y + gx * e * lado; vt[o++] = lado; vt[o++] = w; vt[o++] = h.o * Math.min(1, h.v * 1.6) * (1 - .45 * p); vt[o++] = p; vt[o++] = gx; vt[o++] = gy; }
        }
      }
    }
    function dibujaPelos() {
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(pp); gl.uniform2f(uW2, W, H);
      gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferData(gl.ARRAY_BUFFER, vt, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(pA); gl.vertexAttribPointer(pA, 2, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(pB); gl.vertexAttribPointer(pB, 4, gl.FLOAT, false, 32, 8); gl.enableVertexAttribArray(pT); gl.vertexAttribPointer(pT, 2, gl.FLOAT, false, 32, 24);
      gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0);
      gl.disableVertexAttribArray(pA); gl.disableVertexAttribArray(pB); gl.disableVertexAttribArray(pT); gl.disable(gl.BLEND);
      gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, bq); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
    }

    function ruido(x, y) { var i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); function h(a, c) { var v = Math.sin(a * 127.1 + c * 311.7) * 43758.5453; return v - Math.floor(v); } return (h(i, j) * (1 - f) + h(i + 1, j) * f) * (1 - g) + (h(i, j + 1) * (1 - f) + h(i + 1, j + 1) * f) * g; }
    function pastilla(x, y) { var a = Math.max(0, Math.abs(x - cx) - (ha - hb)); return Math.hypot(a, y - cy) - hb; }

    function medir() {
      bw = b.offsetWidth; bh = b.offsetHeight; if (!bw) return;
      W = bw + 2 * M; H = bh + 2 * M; cx = W / 2; cy = H / 2; ha = bw / 2 + 4; hb = bh / 2 + 4;
      gw = Math.ceil(W / C); gh = Math.ceil(H / C); var n = gw * gh, i, x, y;
      A = new Float32Array(n); B2 = new Float32Array(n); HT = new Float32Array(n); HB = new Float32Array(n); thr = new Float32Array(n); fue = new Float32Array(n); letras = [];
      /* las letras: de ahí nace todo */
      var c2 = document.createElement('canvas'), k = c2.getContext('2d', { willReadFrequently: true }), cs = getComputedStyle(b); c2.width = gw; c2.height = gh; k.scale(1 / C, 1 / C);
      k.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; k.textBaseline = 'middle'; k.fillStyle = '#000';
      var tt = b.textContent.trim(); if (cs.textTransform === 'uppercase') tt = tt.toUpperCase();
      var es = parseFloat(cs.letterSpacing) || 0, an = 0; for (i = 0; i < tt.length; i++) an += k.measureText(tt[i]).width + es;
      x = cx - an / 2; for (i = 0; i < tt.length; i++) { k.fillText(tt[i], x, cy + .5); x += k.measureText(tt[i]).width + es; }
      var im = k.getImageData(0, 0, gw, gh).data, q, e;
      for (q = 0; q < n; q++) { if (im[q * 4 + 3] > 90) { thr[q] = 0; letras.push(q); } else thr[q] = 1e6; }
      var d1 = C, d2 = C * 1.4142;
      for (y = 0; y < gh; y++) for (x = 0; x < gw; x++) { q = y * gw + x; e = thr[q]; if (x) e = Math.min(e, thr[q - 1] + d1); if (y) { e = Math.min(e, thr[q - gw] + d1); if (x) e = Math.min(e, thr[q - gw - 1] + d2); if (x < gw - 1) e = Math.min(e, thr[q - gw + 1] + d2); } thr[q] = e; }
      for (y = gh - 1; y >= 0; y--) for (x = gw - 1; x >= 0; x--) { q = y * gw + x; e = thr[q]; if (x < gw - 1) e = Math.min(e, thr[q + 1] + d1); if (y < gh - 1) { e = Math.min(e, thr[q + gw] + d1); if (x < gw - 1) e = Math.min(e, thr[q + gw + 1] + d2); if (x) e = Math.min(e, thr[q + gw - 1] + d2); } thr[q] = e; }
      for (y = 0; y < gh; y++) for (x = 0; x < gw; x++) {
        q = y * gw + x; var px = x * C, py = y * C, o = pastilla(px, py); fue[q] = o;
        /* avanza en ramas: por unas crestas llega mucho antes */
        var c1 = 1 - Math.abs(ruido(px * .075, py * .075) * 2 - 1), c3 = 1 - Math.abs(ruido(px * .17 + 9, py * .17) * 2 - 1);
        thr[q] = Math.max(0, thr[q] - Math.pow(c1, 4) * 15 - Math.pow(c3, 5) * 7);
        var z = o > 0 ? 0 : Math.min(1, -o / (hb * .92)); HB[q] = Math.sqrt(1 - (1 - z) * (1 - z)) * 13 + (o < 0 ? (ruido(px * .06, py * .06) - .5) * 3 : 0);
      }
      esc = Math.min(tope, window.devicePixelRatio || 1); cv.width = Math.round(W * esc); cv.height = Math.round(H * esc);
      cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.style.left = (b.offsetLeft - M) + 'px'; cv.style.top = (b.offsetTop - M) + 'px';
      tx.textContent = b.textContent; tx.style.left = b.offsetLeft + 'px'; tx.style.top = b.offsetTop + 'px'; tx.style.width = bw + 'px'; tx.style.height = bh + 'px'; tx.style.lineHeight = bh + 'px';
      gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.W, W, H); gl.uniform2f(U.G, gw, gh); gl.uniform1f(U.E, lineal ? 1 : 20); gl.uniform1i(U.X, 0);
      hs.forEach(function (h) { h.fijo = 0; h.v = 0; h.on = 0; });
      listo = true; if (fase) duerme();
    }
    var esc = 1, by = null;
    function duerme() { fase = 0; R = 0; pob = 0; guia = null; A.fill(0); viva.fill(0); hs.forEach(function (h) { h.v = 0; h.on = 0; }); tx.style.opacity = 0; gl.clear(gl.COLOR_BUFFER_BIT); t0 = 0; }

    function nace(i) {
      var x, y;
      if (i < PIEL || az() < .25) { var q = letras[(az() * letras.length) | 0]; x = (q % gw) * C; y = ((q / gw) | 0) * C; D[i] = az() * 6.283; }
      else if (guia && guia.p.length > 4 && Math.abs(carril[i]) < .3 && az() < .6) { var g = guia.p[(az() * guia.p.length) | 0]; x = g[0] + (az() - .5) * 4; y = g[1] + (az() - .5) * 4; D[i] = Math.atan2(s.y - y, s.x - x) + (az() - .5) * 1.8; }
      else { /* del borde que mira al cursor, repartido */
        var an = Math.atan2(s.y - cy, (s.x - cx) * hb / ha) + carril[i] * 1.25 * (s.y > cy ? -1 : 1) * (perx * (s.y > cy ? -1 : 1) >= 0 ? 1 : -1) + (az() - .5) * .22, dx = Math.cos(an), dy = Math.sin(an); x = cx + (dx > 0 ? 1 : -1) * Math.min(ha - hb, Math.abs(dx) * ha) + dx * (hb - 4); y = cy + dy * (hb - 4); D[i] = Math.atan2(s.y - y, s.x - x) + (az() - .5) * 2; }
      X[i] = x; Y[i] = y; V[i] = 90 + az() * 320; viva[i] = 1;
    }
    function gota(x, y, v, r) { var gx = x / C | 0, gy = y / C | 0; for (var j = -r; j <= r; j++) for (var i = -r; i <= r; i++) { var q = (gy + j) * gw + gx + i; if (gx + i > 1 && gx + i < gw - 2 && gy + j > 1 && gy + j < gh - 2) A[q] = Math.min(5, A[q] + v * Math.exp(-(i * i + j * j) * .7)); } }

    function mira(x, y, piel, ca) {
      var gx = x / C | 0, gy = y / C | 0; if (gx < 3 || gy < 3 || gx > gw - 4 || gy > gh - 4) return -9;
      var q = gy * gw + gx, v = A[q]; if (v > 1.15) v = 1.15 - (v - 1.15) * .85;    // de lo muy lleno se apartan: por eso hay varias venas
      if (piel) return v - (fue[q] > 7 ? (fue[q] - 7) * .3 : 0) - (thr[q] > R + 5 ? 2.5 : 0);
      if (fase === 3) return v * .5 - Math.max(0, fue[q]) * .12;
      var dd = Math.hypot(x - s.x, y - s.y), k = ca * Math.min(62, Math.max(0, dd - 14) * .85); return v - Math.abs(Math.hypot(x - s.x - perx * k, y - s.y - pery * k) - 11) * .052;
    }
    function simula() {
      tick++; var i, q, x, y;
      s.x += (m.x - s.x) * .30; s.y += (m.y - s.y) * .30;
      /* perpendicular al camino botón -> cursor */
      var ox = s.x - Math.max(cx - ha + hb, Math.min(cx + ha - hb, s.x)) * .6 - cx * .4, oy = s.y - cy, od = Math.hypot(ox, oy) || 1; perx += (-oy / od - perx) * .08; pery += (ox / od - pery) * .08;
      if (cerca && (fase === 0 || fase === 3 && pob < .25)) { fase = 1; guia = null; }
      if (!cerca && (fase === 1 || fase === 2)) fase = 3;
      if (cerca && fase === 3) fase = 2;
      if (fase === 1) {
        if (!guia) { var me = 1e9, bq2 = letras[0]; for (i = 0; i < letras.length; i += 2) { x = (letras[i] % gw) * C - s.x; y = (letras[i] / gw | 0) * C - s.y; if (x * x + y * y < me) { me = x * x + y * y; bq2 = letras[i]; } } guia = { x: (bq2 % gw) * C, y: (bq2 / gw | 0) * C, a: Math.atan2(s.y - cy, s.x - cx) + .9 * (az() < .5 ? -1 : 1), p: [], f: az() * 6 }; }
        /* un solo filamento, tanteando, hasta tocar el cursor */
        for (i = 0; i < 2; i++) {
          var dg = Math.hypot(s.x - guia.x, s.y - guia.y), qa = Math.atan2(s.y - guia.y, s.x - guia.x) + Math.sin(tick * .11 + guia.f) * .75 * Math.min(1, dg / 45), da = Math.atan2(Math.sin(qa - guia.a), Math.cos(qa - guia.a));
          guia.a += da * .13; guia.x += Math.cos(guia.a) * .95; guia.y += Math.sin(guia.a) * .95; if (!(tick & 1)) guia.p.push([guia.x, guia.y]);
          if (dg < 11 || guia.p.length > 260) { fase = 2; break; }
        }
        gota(guia.x, guia.y, .75, 1);
      }
      if (guia && fase < 3 && pob < .5) for (i = tick % 2; i < guia.p.length; i += 2) { var gr = i / guia.p.length; gota(guia.p[i][0], guia.p[i][1], .085 * (1.15 - gr * .5) * (1 - pob * 1.6), 1); }
      if (fase === 2) { pob = Math.min(1, pob + .0011 + pob * .011); if (pob > .035) R = Math.min(70, R + .10 + R * .017); }
      if (fase === 3) { pob = Math.max(0, pob - .011 - pob * .012); if (pob < .5) R = Math.max(0, R - .45 - R * .022); }
      /* células */
      var nr = Math.floor((N - PIEL) * pob), np = R > 6 ? Math.floor(PIEL * Math.min(1, R / 46)) : 0, sa = .62, sd = 9.5, gi = .48;
      for (i = 0; i < N; i++) {
        var piel = i < PIEL, tope2 = piel ? np : PIEL + nr;
        if (i >= tope2) { viva[i] = 0; continue; }
        if (!viva[i]) { if (fase === 3) continue; nace(i); }
        x = X[i]; y = Y[i]; var a = D[i], v0 = mira(x + Math.cos(a) * sd, y + Math.sin(a) * sd, piel, carril[i]), v1 = mira(x + Math.cos(a - sa) * sd, y + Math.sin(a - sa) * sd, piel, carril[i]), v2 = mira(x + Math.cos(a + sa) * sd, y + Math.sin(a + sa) * sd, piel, carril[i]);
        if (v0 >= v1 && v0 >= v2) a += (az() - .5) * .16; else if (v0 < v1 && v0 < v2) a += az() < .5 ? -gi : gi; else a += v1 > v2 ? -gi : gi;
        D[i] = a; x += Math.cos(a) * 1.25; y += Math.sin(a) * 1.25; X[i] = x; Y[i] = y;
        q = (y / C | 0) * gw + (x / C | 0); if (x < 5 || y < 5 || x > W - 6 || y > H - 6) { viva[i] = 0; continue; }
        A[q] = Math.min(5, A[q] + (piel ? .20 : .24));
        if (--V[i] < 0 || (!piel && Math.hypot(x - s.x, y - s.y) < 17 && az() < .16)) { if (fase === 3) viva[i] = 0; else nace(i); }
      }
      /* difunde y se borra: lo que nadie recorre desaparece */
      var dec = fase === 3 ? .87 : .90, yy, f, w = gw;
      for (yy = 1; yy < gh - 1; yy++) { f = yy * w; for (x = 1; x < w - 1; x++) { q = f + x; B2[q] = (A[q] * 6.2 + (A[q - 1] + A[q + 1] + A[q - w] + A[q + w]) * .50 + (A[q - w - 1] + A[q - w + 1] + A[q + w - 1] + A[q + w + 1]) * .20) / 9 * dec; } }
      var z = A; A = B2; B2 = z;
    }
    function relieve() {
      var n = gw * gh, q, v, h, t = tick * .085, f = R > 0;
      for (q = 0; q < n; q++) {
        v = A[q]; h = 0;
        if (v > .13) { v -= .13; h = 11 * v / (v + .75); if (fue[q] > 0) h *= 1 + .15 * Math.sin(fue[q] * .11 - t); }     // el pulso que bombea por las venas
        if (f && fue[q] < 1) { var c = (R - thr[q]) / 7; if (c > 0) { c = c > 1 ? 1 : c * (2 - c); v = HB[q] * c; h = Math.sqrt(v * v + h * h * (.16 + .84 * (1 - c))); } }
        HT[q] = h;
      }
      if (lineal) gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gw, gh, 0, gl.LUMINANCE, gl.FLOAT, HT);
      else { if (!by || by.length !== n) by = new Uint8Array(n); for (q = 0; q < n; q++) by[q] = Math.min(255, HT[q] * 12.75); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gw, gh, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, by); }
    }
    function pinta(t) {
      var x0 = cx - ha - 34, x1 = cx + ha + 34, y0 = cy - hb - 34, y1 = cy + hb + 38, k = 46;
      x0 = Math.max(0, Math.min(x0, s.x - k)); x1 = Math.min(W, Math.max(x1, s.x + k)); y0 = Math.max(0, Math.min(y0, s.y - k)); y1 = Math.min(H, Math.max(y1, s.y + k));
      if (fase === 3) { x0 = y0 = 0; x1 = W; y1 = H; }
      gl.clear(gl.COLOR_BUFFER_BIT); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([x0, y0, x1, y0, x0, y1, x1, y1]), gl.DYNAMIC_DRAW);
      gl.uniform1f(U.T, t / 1000 % 500); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); dibujaPelos();
      tx.style.opacity = Math.max(0, Math.min(1, (R - 11) / 16)).toFixed(3); var tr = b.style.transform; cv.style.transform = tr; tx.style.transform = tr;
    }
    function paso(t) {
      raf = 0; if (!vis || !listo) return;
      var bruto = t0 ? t - t0 : 16.7; t0 = t; acum = Math.min(40, acum + bruto);
      if (bruto > 34 && bruto < 400 && tope > 1 && ++lentos > 45) { tope = 1; medir(); }
      var hizo = 0; while (acum >= 15.5 && hizo < 2) { simula(); acum -= 16.7; hizo++; }
      if (hizo) { relieve(); peina(t); } pinta(t);
      if (fase === 3 && pob <= 0 && R <= 0) { var q, r = 0; for (q = 0; q < A.length; q += 7) if (A[q] > .05) { r = 1; break; } if (!r) { duerme(); return; } }
      raf = requestAnimationFrame(paso);
    }
    function despierta() { if (!raf && vis) raf = requestAnimationFrame(paso); }
    addEventListener('pointermove', function (e) {
      if (!listo) return;
      var r = b.parentNode.getBoundingClientRect(), x = e.clientX - r.left - b.offsetLeft + M, y = e.clientY - r.top - b.offsetTop + M;
      var lejos = pastilla(x, y); cerca = lejos < (fase === 2 ? 150 : 115); if (!cerca && !fase) return;
      if (cerca) { m.x = x; m.y = y; } if (!fase) { s.x = x; s.y = y; } despierta();
    }, { passive: true });
    document.addEventListener('mouseleave', function () { cerca = false; });
    addEventListener('resize', medir); medir(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(medir);
    if (window.MutationObserver) new MutationObserver(medir).observe(b, { childList: true, characterData: true, subtree: true });
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) { if (fase) despierta(); } else { cerca = false; if (fase) duerme(); } }).observe(b);
    cv.addEventListener('webglcontextlost', function () { vis = false; cv.remove(); tx.remove(); });
  }
  Array.prototype.forEach.call(document.querySelectorAll('.btn.simbionte'), simbionte);
})();
