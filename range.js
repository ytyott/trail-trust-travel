/*! Delaunator, ISC License, Copyright (c) 2026, Mapbox. Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies. */
!function(t,s){"object"==typeof exports&&"undefined"!=typeof module?module.exports=s():"function"==typeof define&&define.amd?define(s):(t="undefined"!=typeof globalThis?globalThis:t||self).Delaunator=s()}(this,function(){"use strict";const t=11102230246251565e-32,s=134217729,i=(3+8*t)*t;function e(t,s,i,e,n){let h,r,l,o,a=s[0],f=e[0],c=0,u=0;f>a==f>-a?(h=a,a=s[++c]):(h=f,f=e[++u]);let _=0;if(c<t&&u<i)for(f>a==f>-a?(r=a+h,l=h-(r-a),a=s[++c]):(r=f+h,l=h-(r-f),f=e[++u]),h=r,0!==l&&(n[_++]=l);c<t&&u<i;)f>a==f>-a?(r=h+a,o=r-h,l=h-(r-o)+(a-o),a=s[++c]):(r=h+f,o=r-h,l=h-(r-o)+(f-o),f=e[++u]),h=r,0!==l&&(n[_++]=l);for(;c<t;)r=h+a,o=r-h,l=h-(r-o)+(a-o),a=s[++c],h=r,0!==l&&(n[_++]=l);for(;u<i;)r=h+f,o=r-h,l=h-(r-o)+(f-o),f=e[++u],h=r,0!==l&&(n[_++]=l);return 0===h&&0!==_||(n[_++]=h),_}function n(t){return new Float64Array(t)}const h=n(4),r=n(8),l=n(12),o=n(16),a=n(4);function f(t,n,f,c,u,_){const d=(n-_)*(f-u),g=(t-u)*(c-_),y=d-g,w=Math.abs(d+g);return Math.abs(y)>=33306690738754716e-32*w?y:-function(t,n,f,c,u,_,d){let g,y,w,b,A,k,x,M,S,p,T,z,U,m,K,L,v,F;const I=t-u,P=f-u,E=n-_,H=c-_;m=I*H,k=s*I,x=k-(k-I),M=I-x,k=s*H,S=k-(k-H),p=H-S,K=M*p-(m-x*S-M*S-x*p),L=E*P,k=s*E,x=k-(k-E),M=E-x,k=s*P,S=k-(k-P),p=P-S,v=M*p-(L-x*S-M*S-x*p),T=K-v,A=K-T,h[0]=K-(T+A)+(A-v),z=m+T,A=z-m,U=m-(z-A)+(T-A),T=U-L,A=U-T,h[1]=U-(T+A)+(A-L),F=z+T,A=F-z,h[2]=z-(F-A)+(T-A),h[3]=F;let N=function(t,s){let i=s[0];for(let e=1;e<t;e++)i+=s[e];return i}(4,h),j=22204460492503146e-32*d;if(N>=j||-N>=j)return N;if(A=t-I,g=t-(I+A)+(A-u),A=f-P,w=f-(P+A)+(A-u),A=n-E,y=n-(E+A)+(A-_),A=c-H,b=c-(H+A)+(A-_),0===g&&0===y&&0===w&&0===b)return N;if(j=11093356479670487e-47*d+i*Math.abs(N),N+=I*b+H*g-(E*w+P*y),N>=j||-N>=j)return N;m=g*H,k=s*g,x=k-(k-g),M=g-x,k=s*H,S=k-(k-H),p=H-S,K=M*p-(m-x*S-M*S-x*p),L=y*P,k=s*y,x=k-(k-y),M=y-x,k=s*P,S=k-(k-P),p=P-S,v=M*p-(L-x*S-M*S-x*p),T=K-v,A=K-T,a[0]=K-(T+A)+(A-v),z=m+T,A=z-m,U=m-(z-A)+(T-A),T=U-L,A=U-T,a[1]=U-(T+A)+(A-L),F=z+T,A=F-z,a[2]=z-(F-A)+(T-A),a[3]=F;const q=e(4,h,4,a,r);m=I*b,k=s*I,x=k-(k-I),M=I-x,k=s*b,S=k-(k-b),p=b-S,K=M*p-(m-x*S-M*S-x*p),L=E*w,k=s*E,x=k-(k-E),M=E-x,k=s*w,S=k-(k-w),p=w-S,v=M*p-(L-x*S-M*S-x*p),T=K-v,A=K-T,a[0]=K-(T+A)+(A-v),z=m+T,A=z-m,U=m-(z-A)+(T-A),T=U-L,A=U-T,a[1]=U-(T+A)+(A-L),F=z+T,A=F-z,a[2]=z-(F-A)+(T-A),a[3]=F;const D=e(q,r,4,a,l);m=g*b,k=s*g,x=k-(k-g),M=g-x,k=s*b,S=k-(k-b),p=b-S,K=M*p-(m-x*S-M*S-x*p),L=y*w,k=s*y,x=k-(k-y),M=y-x,k=s*w,S=k-(k-w),p=w-S,v=M*p-(L-x*S-M*S-x*p),T=K-v,A=K-T,a[0]=K-(T+A)+(A-v),z=m+T,A=z-m,U=m-(z-A)+(T-A),T=U-L,A=U-T,a[1]=U-(T+A)+(A-L),F=z+T,A=F-z,a[2]=z-(F-A)+(T-A),a[3]=F;const B=e(D,l,4,a,o);return o[B-1]}(t,n,f,c,u,_,w)}const c=Math.pow(2,-52),u=new Uint32Array(512);class _{static from(t,s=A,i=k){const e=t.length,n=new Float64Array(2*e);for(let h=0;h<e;h++){const e=t[h];n[2*h]=s(e),n[2*h+1]=i(e)}return new _(n)}constructor(t){const s=t.length>>1;if(s>0&&"number"!=typeof t[0])throw new Error("Expected coords to contain numbers.");this.coords=t;const i=Math.max(2*s-5,0);this._triangles=new Uint32Array(3*i),this._halfedges=new Int32Array(3*i),this._hashSize=Math.ceil(Math.sqrt(s)),this._hullPrev=new Uint32Array(s),this._hullNext=new Uint32Array(s),this._hullTri=new Uint32Array(s),this._hullHash=new Int32Array(this._hashSize),this._ids=new Uint32Array(s),this._dists=new Float64Array(s),this.trianglesLen=0,this._cx=0,this._cy=0,this._hullStart=0,this.hull=this._triangles,this.triangles=this._triangles,this.halfedges=this._halfedges,this.update()}update(){const{coords:t,_hullPrev:s,_hullNext:i,_hullTri:e,_hullHash:n}=this,h=t.length>>1;let r=1/0,l=1/0,o=-1/0,a=-1/0;for(let s=0;s<h;s++){const i=t[2*s],e=t[2*s+1];i<r&&(r=i),e<l&&(l=e),i>o&&(o=i),e>a&&(a=e),this._ids[s]=s}const u=(r+o)/2,_=(l+a)/2;let g=0,b=0,A=0;for(let s=0,i=1/0;s<h;s++){const e=d(u,_,t[2*s],t[2*s+1]);e<i&&(g=s,i=e)}const k=t[2*g],x=t[2*g+1];for(let s=0,i=1/0;s<h;s++){if(s===g)continue;const e=d(k,x,t[2*s],t[2*s+1]);e<i&&e>0&&(b=s,i=e)}let M=t[2*b],S=t[2*b+1],p=1/0;for(let s=0;s<h;s++){if(s===g||s===b)continue;const i=y(k,x,M,S,t[2*s],t[2*s+1]);i<p&&(A=s,p=i)}let T=t[2*A],z=t[2*A+1];if(p===1/0){for(let s=0;s<h;s++)this._dists[s]=t[2*s]-t[0]||t[2*s+1]-t[1];w(this._ids,this._dists,0,h-1);const s=new Uint32Array(h);let i=0;for(let t=0,e=-1/0;t<h;t++){const n=this._ids[t],h=this._dists[n];h>e&&(s[i++]=n,e=h)}return this.hull=s.subarray(0,i),this.triangles=new Uint32Array(0),void(this.halfedges=new Int32Array(0))}if(f(k,x,M,S,T,z)<0){const t=b,s=M,i=S;b=A,M=T,S=z,A=t,T=s,z=i}const U=function(t,s,i,e,n,h){const r=i-t,l=e-s,o=n-t,a=h-s,f=r*r+l*l,c=o*o+a*a,u=.5/(r*a-l*o);return{x:t+(a*f-l*c)*u,y:s+(r*c-o*f)*u}}(k,x,M,S,T,z);this._cx=U.x,this._cy=U.y;for(let s=0;s<h;s++)this._dists[s]=d(t[2*s],t[2*s+1],U.x,U.y);w(this._ids,this._dists,0,h-1),this._hullStart=g;let m=3;i[g]=s[A]=b,i[b]=s[g]=A,i[A]=s[b]=g,e[g]=0,e[b]=1,e[A]=2,n.fill(-1),n[this._hashKey(k,x)]=g,n[this._hashKey(M,S)]=b,n[this._hashKey(T,z)]=A,this.trianglesLen=0,this._addTriangle(g,b,A,-1,-1,-1);for(let h=0,r=0,l=0;h<this._ids.length;h++){const o=this._ids[h],a=t[2*o],u=t[2*o+1];if(h>0&&Math.abs(a-r)<=c&&Math.abs(u-l)<=c)continue;if(r=a,l=u,o===g||o===b||o===A)continue;let _=0;for(let t=0,s=this._hashKey(a,u);t<this._hashSize&&(_=n[(s+t)%this._hashSize],-1===_||_===i[_]);t++);_=s[_];let d,y=_;for(;d=i[y],f(a,u,t[2*y],t[2*y+1],t[2*d],t[2*d+1])>=0;)if(y=d,y===_){y=-1;break}if(-1===y)continue;let w=this._addTriangle(y,o,i[y],-1,-1,e[y]);e[o]=this._legalize(w+2),e[y]=w,m++;let k=i[y];for(;d=i[k],f(a,u,t[2*k],t[2*k+1],t[2*d],t[2*d+1])<0;)w=this._addTriangle(k,o,d,e[o],-1,e[k]),e[o]=this._legalize(w+2),i[k]=k,m--,k=d;if(y===_)for(;d=s[y],f(a,u,t[2*d],t[2*d+1],t[2*y],t[2*y+1])<0;)w=this._addTriangle(d,o,y,-1,e[y],e[d]),this._legalize(w+2),e[d]=w,i[y]=y,m--,y=d;this._hullStart=s[o]=y,i[y]=s[k]=o,i[o]=k,n[this._hashKey(a,u)]=o,n[this._hashKey(t[2*y],t[2*y+1])]=y}this.hull=new Uint32Array(m);for(let t=0,s=this._hullStart;t<m;t++)this.hull[t]=s,s=i[s];this.triangles=this._triangles.subarray(0,this.trianglesLen),this.halfedges=this._halfedges.subarray(0,this.trianglesLen)}_hashKey(t,s){return Math.floor(function(t,s){const i=t/(Math.abs(t)+Math.abs(s));return(s>0?3-i:1+i)/4}(t-this._cx,s-this._cy)*this._hashSize)%this._hashSize}_legalize(t){const{_triangles:s,_halfedges:i,coords:e}=this;let n=0,h=0;for(;;){const r=i[t],l=t-t%3;if(h=l+(t+2)%3,-1===r){if(0===n)break;t=u[--n];continue}const o=r-r%3,a=l+(t+1)%3,f=o+(r+2)%3,c=s[h],_=s[t],d=s[a],y=s[f];if(g(e[2*c],e[2*c+1],e[2*_],e[2*_+1],e[2*d],e[2*d+1],e[2*y],e[2*y+1])){s[t]=y,s[r]=c;const e=i[f];if(-1===e){let s=this._hullStart;do{if(this._hullTri[s]===f){this._hullTri[s]=t;break}s=this._hullPrev[s]}while(s!==this._hullStart)}this._link(t,e),this._link(r,i[h]),this._link(h,f);const l=o+(r+1)%3;n<u.length&&(u[n++]=l)}else{if(0===n)break;t=u[--n]}}return h}_link(t,s){this._halfedges[t]=s,-1!==s&&(this._halfedges[s]=t)}_addTriangle(t,s,i,e,n,h){const r=this.trianglesLen;return this._triangles[r]=t,this._triangles[r+1]=s,this._triangles[r+2]=i,this._link(r,e),this._link(r+1,n),this._link(r+2,h),this.trianglesLen+=3,r}}function d(t,s,i,e){const n=t-i,h=s-e;return n*n+h*h}function g(t,s,i,e,n,h,r,l){const o=t-r,a=s-l,f=i-r,c=e-l,u=n-r,_=h-l,d=f*f+c*c,g=u*u+_*_;return o*(c*g-d*_)-a*(f*g-d*u)+(o*o+a*a)*(f*_-c*u)<0}function y(t,s,i,e,n,h){const r=i-t,l=e-s,o=n-t,a=h-s,f=r*r+l*l,c=o*o+a*a,u=.5/(r*a-l*o),_=(a*f-l*c)*u,d=(r*c-o*f)*u;return _*_+d*d}function w(t,s,i,e){if(e-i<=20)for(let n=i+1;n<=e;n++){const e=t[n],h=s[e];let r=n-1;for(;r>=i&&s[t[r]]>h;)t[r+1]=t[r--];t[r+1]=e}else{let n=i+1,h=e;b(t,i+e>>1,n),s[t[i]]>s[t[e]]&&b(t,i,e),s[t[n]]>s[t[e]]&&b(t,n,e),s[t[i]]>s[t[n]]&&b(t,i,n);const r=t[n],l=s[r];for(;;){do{n++}while(s[t[n]]<l);do{h--}while(s[t[h]]>l);if(h<n)break;b(t,n,h)}t[i+1]=t[h],t[h]=r,e-n+1>=h-i?(w(t,s,n,e),w(t,s,i,h-1)):(w(t,s,i,h-1),w(t,s,n,e))}}function b(t,s,i){const e=t[s];t[s]=t[i],t[i]=e}function A(t){return t[0]}function k(t){return t[1]}return _});
/* The mountains from Phewa Lake. At rest you see a picture of each view. While you swipe from one mountain to the next, a light 3D
   landscape carries the camera across, and the red marker moves along with it. A click on a name opens the file of that mountain.
   Without WebGL, on very slow machines, or with "reduce motion" on, the pictures simply change. */
(function () {
'use strict';
var S = .0336, LX = 2847, LY = 2343, D2R = Math.PI / 180;

/* ---------- away from the page: unpack the heights and join them into triangles ---------- */
function unpack(buf) {
  var n = new DataView(buf).getUint32(0, true), a = new Uint8Array(buf, 4), c = [], o = 0, i, k;
  for (k = 0; k < 3; k++) { var r = new Int32Array(n), v = 0; for (i = 0; i < n; i++) { var e = a[o + i] | a[o + n + i] << 8; v += e & 1 ? -(e + 1) / 2 : e / 2; r[i] = v; } o += 2 * n; c.push(r); }
  var xy = new Float64Array(n * 2), P = new Float32Array(n * 4), top = new Float32Array(260 * 116);      // top: highest ground in each 0.8 km square, to keep the camera above it
  for (i = 0; i < n; i++) {
    xy[2 * i] = c[0][i]; xy[2 * i + 1] = c[1][i]; var x = P[4 * i] = (c[0][i] - LX) * S, y = P[4 * i + 1] = c[2][i] * .002, z = P[4 * i + 2] = (c[1][i] - LY) * S; P[4 * i + 3] = Math.exp(-y / 1.35);
    var q = ((z + 79) / .8 | 0) * 260 + ((x + 96) / .8 | 0); if (y > top[q]) top[q] = y;
  }
  return { P: P, T: new Delaunator(xy).triangles, G: top };
}
function heights(url) {
  return fetch(url).then(function (r) { if (!r.ok) throw new Error('heights'); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }).then(unpack);
}
if (typeof document === 'undefined') {
  self.onmessage = function (e) { heights(e.data).then(function (d) { self.postMessage(d, [d.P.buffer, d.T.buffer, d.G.buffer]); }, function (x) { self.postMessage({ error: String(x) }); }); };
  return;
}
var ME = document.currentScript && document.currentScript.src;
function heightsAway(url) {
  return new Promise(function (ok, no) {
    var w; try { w = new Worker(ME); } catch (e) { return heights(url).then(ok, no); }
    w.onmessage = function (e) { w.terminate(); e.data.error ? heights(url).then(ok, no) : ok(e.data); };
    w.onerror = function (e) { e.preventDefault(); w.terminate(); heights(url).then(ok, no); };
    w.postMessage(new URL(url, location.href).href);
  });
}

/* ---------- the 3D landscape: one mesh, one picture that already holds snow, rock, sun and shadow ---------- */
var COMMON = `uniform vec3 eye;const vec3 sun=vec3(.616,.559,.555);
vec3 skyc(vec3 d){float h=max(d.y,0.);vec3 c=mix(vec3(.66,.78,.89),vec3(.27,.47,.76),smoothstep(0.,.17,h));c=mix(c,vec3(.075,.20,.47),smoothstep(.08,.60,h));
float s=max(dot(d,sun),0.);return c+vec3(1.,.86,.66)*(pow(s,6.)*.10+pow(s,64.)*.18);}
vec3 tone(vec3 c){c*=1.02;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));return mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.10);}`;
var VS = `#version 300 es
precision highp float;layout(location=0) in vec4 p;uniform mat4 M;out vec4 w;out vec2 u;
void main(){w=p;u=(p.xz/.0336+vec2(2847.,2343.)-vec2(640.,560.))/vec2(4704.,2128.);gl_Position=M*vec4(p.xyz,1.);}`;
var FS = `#version 300 es
precision highp float;in vec4 w;in vec2 u;out vec4 o;uniform sampler2D land,noise;uniform float thin;` + COMMON + `
void main(){vec3 c=texture(land,clamp(u,.001,.999)).rgb;c*=c*2.6;vec3 v=w.xyz-eye;float d=length(v);v/=d;
float n=texture(noise,vec2(w.x-w.z,w.y*.8+w.z*.3)*1.3).r+texture(noise,vec2(w.x*.7+w.z,w.y*1.1)*.47).r-1.;c*=1.+n*.8;
vec2 q=abs(u-.5)-.5;float k=smoothstep(-.004,.006,max(q.x,q.y));if(k>0.)c=mix(c,mix(vec3(.24,.21,.17),vec3(1.25,1.22,1.25),smoothstep(4.9,5.7,w.y+n*.9))*(1.+n*.6),k);
if(abs(w.y-.794)<.0013&&w.x>-1.6&&w.x<2.4&&w.z>-1.7&&w.z<2.3){vec3 r=reflect(v,normalize(vec3(n*.05,1.,n*.04)));r.y=abs(r.y);float f=.04+.96*pow(1.-max(-v.y,0.),4.);c=mix(vec3(.010,.038,.045),skyc(r),clamp(f*1.5+.16,0.,1.));}
// haze: thicker in the valleys, blue in the distance. No exp() here: some phone chips get its sign wrong
float dy=w.y-eye.y,ay=abs(dy)<.05?thin:1.35*(thin-w.w)/dy,od=clamp(d*(.0052+.036*ay),0.,12.);
vec3 y=od*vec3(.155,.25,.405),t=1./(1.+y*(1.+y*(.5+y*.1667)));t*=t;t*=t;
o=vec4(tone(c*t+mix(vec3(.26,.42,.68),vec3(.62,.74,.86),smoothstep(0.,2.0,od))*(1.-t)),1.);}`;
var SV = `#version 300 es
out vec2 s;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;s=p;gl_Position=vec4(p,.99999,1.);}`;
var SF = `#version 300 es
precision highp float;in vec2 s;out vec4 o;uniform mat3 B;uniform vec2 f;uniform sampler2D noise;` + COMMON + `
void main(){vec3 d=normalize(B*vec3(s*f,-1.));vec3 c=skyc(d);float h=max(d.y,.03);vec2 q=d.xz/(h+.12);
float a=texture(noise,q*vec2(.030,.10)+.3).a*.6+texture(noise,q*vec2(.12,.31)).a*.28+texture(noise,q*vec2(.5,1.1)).a*.12;
c=mix(c,vec3(.92,.95,1.),smoothstep(.52,.80,a)*.40*smoothstep(.03,.22,d.y));o=vec4(tone(c),1.);}`;

/* A repeating patch of rough ground: height in red, its slope in green and blue, a second pattern in alpha */
function roughness(n) {
  var seed = 23, i, x, y; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function layer(gain, ridge) {
    var h = new Float32Array(n * n);
    for (var c = 4, amp = 1; c <= n / 4; c *= 2, amp *= gain) {
      var gx = new Float32Array(c * c), gy = new Float32Array(c * c), k = c / n, fu = new Float32Array(n);
      for (i = 0; i < c * c; i++) { var q = rnd() * 6.2832; gx[i] = Math.cos(q); gy[i] = Math.sin(q); }
      for (x = 0; x < n; x++) { var f = (x + .5) * k; f -= f | 0; fu[x] = f * f * f * (f * (f * 6 - 15) + 10); }
      for (y = 0; y < n; y++) {
        var py = (y + .5) * k, iy = py | 0, fy = py - iy, r0 = iy * c, r1 = (iy + 1) % c * c, v = fu[y];
        for (x = 0; x < n; x++) {
          var px = (x + .5) * k, ix = px | 0, fx = px - ix, jx = (ix + 1) % c, u = fu[x];
          var A = gx[r0 + ix] * fx + gy[r0 + ix] * fy, B = gx[r0 + jx] * (fx - 1) + gy[r0 + jx] * fy, C = gx[r1 + ix] * fx + gy[r1 + ix] * (fy - 1), D = gx[r1 + jx] * (fx - 1) + gy[r1 + jx] * (fy - 1);
          var t = A + (B - A) * u; t += (C + (D - C) * u - t) * v; h[y * n + x] += amp * (ridge ? .42 - Math.abs(t) * 1.7 : t * 1.6);
        }
      }
    }
    var m = 0, d = 0; for (i = 0; i < h.length; i++) m += h[i]; m /= h.length; for (i = 0; i < h.length; i++) { h[i] -= m; d += h[i] * h[i]; } d = Math.sqrt(d / h.length); for (i = 0; i < h.length; i++) h[i] /= d; return h;
  }
  var h = layer(.56, true), g = layer(.5, false), out = new Uint8Array(n * n * 4), cl = function (v) { return v < 0 ? 0 : v > 255 ? 255 : v; };
  for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
    i = y * n + x; var dx = h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n], dy = h[(y + 1) % n * n + x] - h[(y + n - 1) % n * n + x];
    out[i * 4] = cl(128 + h[i] * 46); out[i * 4 + 1] = cl(128 - dx * 105); out[i * 4 + 2] = cl(128 - dy * 105); out[i * 4 + 3] = cl(128 + g[i] * 46);
  }
  return out;
}

function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function camera(eye, at, fov, asp) {
  var n = .25, f = 220, t = Math.tan(fov / 2), b = norm(sub(eye, at)), r = norm(cross([0, 1, 0], b)), u = cross(b, r);
  var V = [r[0], u[0], b[0], 0, r[1], u[1], b[1], 0, r[2], u[2], b[2], 0, -dot(r, eye), -dot(u, eye), -dot(b, eye), 1];
  var x = 1 / (t * asp), y = 1 / t, z = (f + n) / (n - f), w = 2 * f * n / (n - f), M = new Float32Array(16);
  for (var i = 0; i < 4; i++) { M[i * 4] = V[i * 4] * x; M[i * 4 + 1] = V[i * 4 + 1] * y; M[i * 4 + 2] = V[i * 4 + 2] * z + V[i * 4 + 3] * w; M[i * 4 + 3] = -V[i * 4 + 2]; }
  return { M: M, B: new Float32Array(r.concat(u, b)), f: [t * asp, t] };
}
function makeView(canvas, base) {
  var gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return Promise.reject(new Error('no WebGL'));
  function prog(v, f) {
    var p = gl.createProgram(), u = {};
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); gl.attachShader(p, o); });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'shader');
    ['M', 'eye', 'thin', 'land', 'noise', 'B', 'f'].forEach(function (k) { u[k] = gl.getUniformLocation(p, k); }); return { p: p, u: u };
  }
  function tex(unit, inner, fmt, data, wrap, n) {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    if (n) gl.texImage2D(gl.TEXTURE_2D, 0, inner, n, n, 0, fmt, gl.UNSIGNED_BYTE, data); else gl.texImage2D(gl.TEXTURE_2D, 0, inner, fmt, gl.UNSIGNED_BYTE, data);
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  }
  function img(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { no(new Error(src)); }; i.src = src; }); }
  return Promise.all([heightsAway(base + 'land.bin'), img(base + 'land.webp')]).then(function (d) {
    var land = prog(VS, FS), sky = prog(SV, SF), va = gl.createVertexArray(), none = gl.createVertexArray(), count = d[0].T.length, fence = null;
    gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d[0].P, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, d[0].T, gl.STATIC_DRAW);
    tex(0, gl.RGB8, gl.RGB, d[1], gl.CLAMP_TO_EDGE); tex(1, gl.RGBA8, gl.RGBA, roughness(256), gl.REPEAT, 256); gl.enable(gl.DEPTH_TEST);
    function draw(cam, eye) {
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.depthFunc(gl.LESS); gl.useProgram(land.p); gl.bindVertexArray(va); gl.uniformMatrix4fv(land.u.M, false, cam.M); gl.uniform3fv(land.u.eye, eye); gl.uniform1f(land.u.thin, Math.exp(-eye[1] / 1.35)); gl.uniform1i(land.u.land, 0); gl.uniform1i(land.u.noise, 1); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
      gl.depthFunc(gl.LEQUAL); gl.useProgram(sky.p); gl.bindVertexArray(none); gl.uniformMatrix3fv(sky.u.B, false, cam.B); gl.uniform2fv(sky.u.f, cam.f); gl.uniform1i(sky.u.noise, 1); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    return {
      top: d[0].G,
      /* sharper ground towards the horizon, for machines that have time for it */
      fine: function () { var an = gl.getExtension('EXT_texture_filter_anisotropic'); [0, 1].forEach(function (u) { gl.activeTexture(gl.TEXTURE0 + u); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 6); }); },
      /* false while the machine is still busy with the last picture, so work never piles up */
      free: function () { if (!fence) return true; var s = gl.clientWaitSync(fence, 0, 0); if (s === gl.TIMEOUT_EXPIRED) return false; gl.deleteSync(fence); fence = null; return true; },
      draw: function (cam, eye) { draw(cam, eye); if (fence) gl.deleteSync(fence); fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); },
      /* one small test picture: how long it takes here, and whether the colors come out right */
      test: function (cam, eye, want) {
        var t = [], p = new Uint8Array(4), a, i; canvas.width = 640; canvas.height = 300;
        for (i = 0; i < 4; i++) { a = performance.now(); draw(cam, eye); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); t.push(performance.now() - a); }
        var px = new Uint8Array(640 * 300 * 4), got = [], off = 0, flat = true; gl.readPixels(0, 0, 640, 300, gl.RGBA, gl.UNSIGNED_BYTE, px);
        for (var j = 0; j < 4; j++) for (i = 0; i < 8; i++) { var c = [0, 0, 0], n = 0; for (var y = j * 75; y < j * 75 + 75; y += 5) for (var x = i * 80; x < i * 80 + 80; x += 5) { var q = (y * 640 + x) * 4; c[0] += px[q]; c[1] += px[q + 1]; c[2] += px[q + 2]; n++; } got.push(Math.round(c[0] / n), Math.round(c[1] / n), Math.round(c[2] / n)); }
        got.forEach(function (v, k) { off += Math.abs(v - want[k]); if (Math.abs(v - got[k % 3]) > 3) flat = false; });
        return { ms: Math.min(t[1], t[2], t[3]), off: flat ? 0 : off / got.length, got: got };      // a browser that hides the pixels gives one flat color: that says nothing
      }
    };
  });
}

/* ---------- the page part ---------- */
var root = document.querySelector('[data-range]'); if (!root) return;
var STOPS = [
  {"id":"phewa-lake","name":"Phewa Lake","h":"742","eye":[1.2,2.05,5.6],"at":[-0.35,2.55,-30],"fov":34,"fovS":44,"near":"phewa-lake","sees":[0,1,2,3,4,5,6,7,8],"alt":"The view north over Phewa Lake and Pokhara to the snow peaks of the Annapurna range","top":[-0.05,0.794,-0.1]},
  {"id":"dhaulagiri","name":"Dhaulagiri","h":"8,167","eye":[-37.97,5.7,-42.07],"at":[-44.72,6.3,-53.76],"fov":34,"fovS":40,"near":"dhaulagiri","sees":[1],"alt":"Dhaulagiri seen from the south-east","top":[-44.72,8.167,-53.76]},
  {"id":"annapurna-south","name":"Annapurna South","h":"7,219","eye":[-11.39,4.9,-22.97],"at":[-13.68,5.5,-33.73],"fov":34,"fovS":40,"near":"annapurna-south","sees":[2,3,1],"alt":"Annapurna South with Hiunchuli on its right","top":[-13.68,7.219,-33.73]},
  {"id":"hiunchuli","name":"Hiunchuli","h":"6,441","eye":[-6.91,4.7,-25.72],"at":[-9.51,5.3,-32.86],"fov":34,"fovS":40,"near":"annapurna-south","sees":[2,3],"alt":"Hiunchuli, with the snow face of Annapurna South behind it","top":[-9.51,6.441,-32.86]},
  {"id":"annapurna-1","name":"Annapurna I","h":"8,091","eye":[-7.89,6.1,-33.93],"at":[-12.4,6.75,-42.4],"fov":34,"fovS":40,"near":"annapurna-1","sees":[4,2],"alt":"The south face of Annapurna I above the Annapurna Sanctuary","top":[-12.4,8.091,-42.4]},
  {"id":"machhapuchhre","name":"Machhapuchhre","h":"6,993","eye":[-0.64,5.0,-23.3],"at":[-0.07,5.75,-31.48],"fov":34,"fovS":40,"near":"machhapuchhre","sees":[5,4,3,6],"alt":"The pointed summit of Machhapuchhre from the south","top":[-0.07,6.993,-31.48]},
  {"id":"annapurna-2","name":"Annapurna II","h":"7,937","eye":[17.97,5.5,-23.61],"at":[17.14,6.4,-35.58],"fov":34,"fovS":40,"near":"annapurna-2","sees":[6,7],"alt":"Annapurna II and the snow slopes on its south side","top":[17.14,7.937,-35.58]},
  {"id":"lamjung-himal","name":"Lamjung Himal","h":"6,983","eye":[22.92,4.8,-20.07],"at":[23.65,5.4,-30.54],"fov":34,"fovS":40,"near":"lamjung-himal","sees":[7,6],"alt":"Lamjung Himal, the eastern end of the Annapurna range","top":[23.65,6.983,-30.54]},
  {"id":"manaslu","name":"Manaslu","h":"8,163","eye":[70.42,5.9,-38.43],"at":[59.98,6.7,-37.33],"fov":34,"fovS":40,"near":"manaslu","sees":[8],"alt":"Manaslu from the east, above Samagaon","top":[59.98,8.163,-37.33]}
];
var WANT = [131,129,131,112,111,116,143,139,136,138,132,128,143,135,131,112,106,106,147,141,136,106,103,106,188,188,193,146,149,157,157,157,160,177,176,177,194,194,197,135,134,138,165,167,172,169,175,187,177,201,218,178,206,225,174,203,223,169,191,207,179,192,204,181,201,217,183,208,226,181,208,226,149,193,222,146,191,221,143,189,221,141,188,220,141,188,220,143,189,221,146,191,221,149,193,222];                             // average colors of the test picture, bottom left first
var $ = function (s) { return root.querySelector(s); }, stage = $('.range__stage'), canvas = $('canvas'), input = $('.range__input'), mark = $('.range__mark'), files = $('.range__files'), pic = $('.range__still');
var BASE = root.getAttribute('data-range'), still = $('.range__still img'), source = $('.range__still source'), last = STOPS.length - 1, go1 = $('.range__go--prev'), go2 = $('.range__go--next');
var calm = matchMedia('(prefers-reduced-motion: reduce)'), narrow = matchMedia('(max-width: 767px)');
root.classList.add('is-live');

var view = null, off = false, raf = 0, stamp = 0, scale = 1, budget = 1e6, late = 0;
var slide = 0, now = 0, shown = 0;             // slide: where the camera is between the stops; now: the stop we are at or going to; shown: the picture on screen
var pose = clone(STOPS[0]), spot = STOPS[0].top.slice(), flight = null, swipe = null, moving = false;

function clone(s) { return { eye: s.eye.slice(), at: s.at.slice() }; }
function mix(a, b, u) { return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }
function ease(u) { return u * u * u * (u * (u * 6 - 15) + 10); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function dist(a, b) { return Math.hypot(a[0] - b[0], a[2] - b[2]); }
function floor(p) { if (!view) return 0; var x = (p[0] + 96) / .8 - .5, z = (p[2] + 79) / .8 - .5, i = x | 0, j = z | 0, u = x - i, v = z - j, g = view.top, o = j * 260 + i; return (((g[o] || 0) * (1 - u) + (g[o + 1] || 0) * u) * (1 - v) + ((g[o + 260] || 0) * (1 - u) + (g[o + 261] || 0) * u) * v) + .22; }
/* The way between two views: rises enough to clear the ridges in between */
function path(a, b) {
  var d = dist(a.eye, b.eye), k = Math.min(3.4, .12 * d);
  for (var i = 1; i < 24; i++) { var u = i / 24, p = mix(a.eye, b.eye, u), need = floor(p) - p[1], w = Math.pow(4 * u * (1 - u), .8); if (need > k * w) k = Math.min(7, need / w); }
  return function (u) { var p = mix(a.eye, b.eye, u); p[1] += k * Math.pow(4 * u * (1 - u), .8); return { eye: p, at: mix(a.at, b.at, u) }; };
}
var ways = {};
function between(t) { var i = Math.min(last - 1, Math.floor(t)), u = clamp(t - i, 0, 1), k = i + (view ? 'v' : ''), e = .45 * u + .55 * ease(u); if (!ways[k]) ways[k] = path(STOPS[i], STOPS[i + 1]); spot = mix(STOPS[i].top, STOPS[i + 1].top, e); return ways[k](e); }

/* ---------- names over the summits, and the marker ---------- */
var labels = $('.range__labels'), tags = STOPS.map(function (s, i) {
  var b = document.createElement('button'); b.type = 'button'; b.className = 'range__tag'; b.innerHTML = '<span class="range__tag-in"><b>' + s.name + '</b><span>' + s.h + ' m</span></span>';
  b.addEventListener('click', function () { go(i); open(true); }); labels.appendChild(b); return { el: b, on: false, w: 0 };
});
function project(M, p, W, H) { var w = M[3] * p[0] + M[7] * p[1] + M[11] * p[2] + M[15]; return { ok: w > 0, x: ((M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12]) / w + 1) / 2 * W, y: (1 - (M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13]) / w) / 2 * H }; }
function panel() { return files.hidden || innerWidth < 1000 ? 0 : files.offsetWidth + files.offsetLeft; }
function place(M, W, H) {
  var direct = flight && flight.s, near = direct ? (flight.t < .5 ? flight.from : now) : clamp(Math.round(slide), 0, last), left = panel(), m = project(M, moving ? spot : STOPS[now].top, W, H), mw = mark.offsetWidth, mh = mark.offsetHeight, list = [], done = [];
  if (!m.ok) { m.x = W / 2; m.y = H * .4; }
  var px = clamp(m.x, left + 16, W - 16), py = clamp(m.y, mh + 34, H - 78), mx = clamp(px - mw / 2, left + 10, Math.max(left + 10, W - mw - 10)), my = py - mh - 20;
  mark.style.transform = 'translate(' + mx.toFixed(1) + 'px,' + my.toFixed(1) + 'px)'; mark.style.setProperty('--tip', clamp(px - mx, 8, mw - 8).toFixed(1) + 'px');
  if (mark.at !== near) { mark.at = near; $('.range__mark-top').textContent = near ? STOPS[near].h + ' m' : 'You are here'; $('.range__mark-name').textContent = STOPS[near].name; if (!files.hidden && !direct) show(near); }
  done.push({ x: px, y: py, bx: mx, by: my, w: mw, h: mh });
  tags.forEach(function (t, i) {
    var p = project(M, STOPS[i].top, W, H); t.ok = false;
    if (p.ok && !moving && i !== now && STOPS[now].sees.indexOf(i) >= 0 && p.x > left + 12 && p.x < W - 12 && p.y > 56 && p.y < H - 30) { if (!t.w) t.w = t.el.firstChild.offsetWidth || 110; list.push({ t: t, x: p.x, y: p.y }); }
  });
  list.sort(function (a, b) { return a.y - b.y; });
  var BH = 42;
  list.forEach(function (l) {                                   // first free spot: straight above the summit, then beside its line, then higher up
    var w = l.t.w, spots = [-w / 2, -10, 10 - w], r, k;
    for (r = 0; r < 5; r++) for (k = 0; k < 3; k++) {
      var x = l.x + spots[k], y = l.y - 16 - BH - r * 24; if (k === 0) x = clamp(x, left + 6, W - w - 6); if (x < left + 4 || x + w > W - 4 || y < 6 || x > l.x || x + w < l.x) continue;
      var clash = done.some(function (d) { return (x < d.bx + d.w + 6 && x + w + 6 > d.bx && y < d.by + d.h + 4 && y + BH + 4 > d.by) || (d.x > x - 5 && d.x < x + w + 5 && d.by < y && d.y > y) || (l.x > d.bx - 5 && l.x < d.bx + d.w + 5 && y < d.by && l.y > d.by); });
      if (clash) continue; done.push({ x: l.x, y: l.y, bx: x, by: y, w: w, h: BH }); l.t.ok = true;
      l.t.el.style.transform = 'translate(' + l.x.toFixed(1) + 'px,' + l.y.toFixed(1) + 'px)'; l.t.el.style.setProperty('--up', (l.y - y).toFixed(1) + 'px'); l.t.el.style.setProperty('--dx', (x - l.x).toFixed(1) + 'px'); return;
    }
  });
  tags.forEach(function (t) { if (t.on !== t.ok) { t.on = t.ok; t.el.classList.toggle('is-on', t.ok); t.el.tabIndex = t.ok ? 0 : -1; t.el.setAttribute('aria-hidden', String(!t.ok)); } });
}

/* ---------- moving ---------- */
function lens(s, W, H) { var small = narrow.matches, ref = small ? 800 / 940 : 1600 / 750, t = Math.tan((small ? s.fovS : s.fov) / 2 * D2R); return 2 * Math.atan(W / H > ref ? t * ref / (W / H) : t); }
function wake() { if (!raf) { stamp = 0; raf = requestAnimationFrame(frame); } }
function size(W, H) {
  var k = Math.min(Math.min(devicePixelRatio || 1, 1.5), Math.sqrt(budget / (W * H))) * scale, w = Math.max(2, Math.round(W * k)), h = Math.max(2, Math.round(H * k)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
}
function frame(ts) {
  raf = 0; var dt = stamp ? Math.min(.12, (ts - stamp) / 1000) : .016, W = stage.clientWidth, H = stage.clientHeight; stamp = ts;
  if (view && moving && !view.free()) { if (!late) late = ts; if (ts - late > 1500) return stop3d('too slow'); raf = requestAnimationFrame(frame); stamp = ts - dt * 1000; return; }      // still drawing the last one: wait
  if (view && moving) { if (dt > .06 && scale > .7) scale *= .9; late = 0; }
  if (flight) {
    flight.t = Math.min(1, flight.t + dt / flight.d); var e = flight.ease(flight.t); slide = flight.a + (flight.b - flight.a) * e; pose = flight.f(e); if (flight.s) spot = flight.s(e); if (flight.t >= 1) { flight = null; slide = now; moving = false; pose = clone(STOPS[now]); spot = STOPS[now].top; }
  } else if (swipe) { slide += (swipe.goal - slide) * (1 - Math.exp(-dt * 16)); pose = between(slide); }
  else if (!moving) { pose = clone(STOPS[now]); }
  var eye = pose.eye.slice(); eye[1] = Math.max(eye[1], floor(eye)); var i = clamp(Math.floor(slide), 0, last), f = slide - i, a = STOPS[i], b = STOPS[Math.min(last, i + 1)], cam = camera(eye, pose.at, lens({ fov: a.fov + (b.fov - a.fov) * f, fovS: a.fovS + (b.fovS - a.fovS) * f }, W, H), W / H);
  if (view && moving) { size(W, H); view.draw(cam, eye); root.classList.add('is-moving'); }
  if (!view && moving) picture(clamp(Math.round(slide), 0, last));
  place(cam.M, W, H);
  if (moving) raf = requestAnimationFrame(frame); else rest();
}
function rest() { scale = Math.min(1, scale + .1); picture(now, function () { if (!moving) root.classList.remove('is-moving'); }); buttons(); [now - 1, now + 1].forEach(function (i) { if (STOPS[i]) fetchPic(i); }); }
function begin() { moving = true; start(); tags.forEach(function (t) { t.on = false; t.el.classList.remove('is-on'); t.el.tabIndex = -1; }); }

/* the pictures */
var pics = {};
function name(i) { return BASE + STOPS[i].id + (narrow.matches ? '-phone' : '') + '.webp'; }
function fetchPic(i) { var u = name(i); return pics[u] || (pics[u] = new Promise(function (ok) { var p = new Image(); p.onload = function () { (p.decode ? p.decode() : Promise.resolve()).then(ok, ok); }; p.onerror = ok; p.src = u; })); }
function picture(i, then) {
  if (shown === i) { if (then) then(); return; } if (picture.want === i && !then) return; picture.want = i;
  fetchPic(i).then(function () {
    if (picture.want !== i) return; if (shown !== i) {
      if (!root.classList.contains('is-moving') && still.animate && !calm.matches) { var g = pic.cloneNode(true); g.classList.add('is-old'); g.setAttribute('aria-hidden', 'true'); pic.after(g); g.animate({ opacity: [1, 0] }, { duration: 420, easing: 'ease' }).onfinish = function () { g.remove(); }; }
      shown = i; source.srcset = BASE + STOPS[i].id + '-phone.webp'; still.src = BASE + STOPS[i].id + '.webp'; still.alt = STOPS[i].alt;
    }
    if (then) (still.decode ? still.decode() : Promise.resolve()).then(then, then);
  });
}
function buttons() {
  input.value = now; input.setAttribute('aria-valuetext', STOPS[now].name + ', ' + STOPS[now].h + ' m');
  go1.hidden = now === 0; go2.hidden = now === last; if (now > 0) go1.querySelector('span').textContent = STOPS[now - 1].name; if (now < last) go2.querySelector('span').textContent = STOPS[now + 1].name;
}
/* Fly straight to a stop */
function go(i) {
  i = clamp(i, 0, last); swipe = null; if (i === now && !moving) return; if (!files.hidden) show(i); var from = { eye: pose.eye.slice(), at: pose.at.slice() }, a = slide, s0 = spot.slice(); now = i; fetchPic(i); buttons();
  if (!view || calm.matches) { flight = null; moving = false; slide = i; spot = STOPS[i].top; start(); wake(); return; }
  begin(); var f = path(from, STOPS[i]); flight = { f: f, from: clamp(Math.round(a), 0, last), t: 0, d: clamp(1 + dist(from.eye, STOPS[i].eye) / 28, 1.1, 3), a: a, b: i, ease: ease, s: function (e) { return mix(s0, STOPS[i].top, e); } }; wake();
}
/* Let go after a swipe: glide on to the nearest stop, or to the next one if the swipe clearly went that way */
function settle(push) {
  if (!swipe) return; var g = clamp(swipe.goal + (push || 0), 0, last), n = Math.round(g), d = g - swipe.from; if (n === swipe.from && Math.abs(d) > .09) n = clamp(n + (d > 0 ? 1 : -1), 0, last); swipe = null; now = n; fetchPic(n); buttons();
  var a = slide; if (!view || calm.matches) { slide = n; moving = false; spot = STOPS[n].top; wake(); return; }
  flight = { f: function (e) { return between(a + (n - a) * e); }, t: 0, d: clamp(.45 + Math.abs(n - a) * .9, .5, 1.8), a: a, b: n, ease: function (u) { return 1 - Math.pow(1 - u, 3); } }; wake();
}
function pull(by) { if (!swipe) { swipe = { from: flight ? flight.b : now, goal: slide }; flight = null; begin(); } swipe.goal = clamp(swipe.goal + by, Math.max(0, swipe.from - 3), Math.min(last, swipe.from + 3)); wake(); }

/* trackpad: two fingers sideways. Up and down still scrolls the page */
var wheel = { t: 0, side: 0, peak: 0, spent: false, timer: 0, sx: 0, sy: 0 };
stage.addEventListener('wheel', function (e) {
  if (e.ctrlKey) return; var u = e.deltaMode === 1 ? 24 : e.deltaMode === 2 ? innerWidth : 1, dx = e.deltaX * u, dy = e.deltaY * u; if (e.shiftKey && !dx) { dx = dy; dy = 0; }
  if (e.timeStamp - wheel.t > 160) { wheel.side = 0; wheel.sx = wheel.sy = wheel.peak = 0; wheel.spent = false; } wheel.t = e.timeStamp;
  if (!wheel.side) { wheel.sx += Math.abs(dx); wheel.sy += Math.abs(dy); if (wheel.sx + wheel.sy < 4) { if (wheel.sx > wheel.sy) e.preventDefault(); return; } wheel.side = wheel.sx > wheel.sy ? 1 : -1; }
  if (wheel.side < 0) return; e.preventDefault(); var v = Math.abs(dx);
  if (wheel.spent) { if (v > wheel.low * 1.8 && v > 12) { wheel.spent = false; wheel.peak = 0; } else { wheel.low = Math.min(wheel.low, v); return; } }      // the tail of the last swipe, unless a new push begins
  wheel.peak = Math.max(wheel.peak, v); pull(dx / clamp(stage.clientWidth * .42, 260, 620)); clearTimeout(wheel.timer);
  if (wheel.peak > 14 && v < wheel.peak * .3) { wheel.spent = true; wheel.low = v; settle(); } else wheel.timer = setTimeout(settle, 170);
}, { passive: false });

/* one finger on a phone, or dragging with a mouse */
var drag = null;
stage.addEventListener('pointerdown', function (e) { if (e.button || !e.isPrimary) return; drag = { x: e.clientX, y: e.clientY, l: e.clientX, t: e.timeStamp, v: 0, on: false }; });
stage.addEventListener('pointermove', function (e) {
  if (!drag || !e.isPrimary) return; if (!drag.on) { var ax = Math.abs(e.clientX - drag.x), ay = Math.abs(e.clientY - drag.y); if (ax < 8 || ax < ay) return; drag.on = true; drag.l = e.clientX; try { stage.setPointerCapture(e.pointerId); } catch (x) {} root.classList.add('is-drag'); }
  var d = e.clientX - drag.l, dt = Math.max(1, e.timeStamp - drag.t); drag.v = drag.v * .6 + d / dt * .4; drag.l = e.clientX; drag.t = e.timeStamp; pull(-d / clamp(stage.clientWidth * .62, 200, 640));
});
function release(e) { if (!drag) return; var d = drag; drag = null; root.classList.remove('is-drag'); if (d.on) { settle(e.timeStamp - d.t > 90 ? 0 : clamp(-d.v * .35, -.6, .6)); stage.skip = e.timeStamp; } }
stage.addEventListener('pointerup', release); stage.addEventListener('pointercancel', release);
stage.addEventListener('click', function (e) { if (stage.skip && e.timeStamp - stage.skip < 60) { e.stopPropagation(); e.preventDefault(); } }, true);

/* keys and screen readers: a slider without a visible bar */
input.addEventListener('input', function () { go(Math.round(+input.value)); });
input.addEventListener('keydown', function (e) {
  var k = e.key, to = k === 'ArrowRight' || k === 'ArrowUp' ? now + 1 : k === 'ArrowLeft' || k === 'ArrowDown' ? now - 1 : k === 'Home' ? 0 : k === 'End' ? last : null;
  if (k === 'Enter') { e.preventDefault(); open(true); } if (to === null) return; e.preventDefault(); go(to);
});
go1.addEventListener('click', function () { go(now - 1); if (now === 0) go2.focus({ preventScroll: true }); }); go2.addEventListener('click', function () { go(now + 1); if (now === last) go1.focus({ preventScroll: true }); });

/* ---------- the files ---------- */
var sheets = STOPS.map(function (s) { return document.getElementById(s.id); });
function show(i) { sheets.forEach(function (s, k) { s.hidden = k !== i; }); files.scrollTop = 0; }
function hint() { mark.setAttribute('aria-expanded', String(!files.hidden)); root.classList.toggle('is-open', !files.hidden); wake(); }
function open(focus) {
  show(now); files.hidden = false; hint(); if (!focus) return; sheets[now].focus({ preventScroll: true });
  if (innerWidth < 1000) files.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' }); else stage.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'nearest' });
}
function close(back) { files.hidden = true; hint(); if (back) mark.focus({ preventScroll: innerWidth >= 1000 }); }
mark.addEventListener('click', function () { files.hidden ? open(true) : close(true); });
root.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !files.hidden) close(true); });
files.addEventListener('click', function (e) { var b = e.target.closest('[data-go],[data-close]'); if (!b) return; if (b.hasAttribute('data-close')) return close(true); var i = +b.getAttribute('data-go'); go(i); show(i); sheets[i].focus({ preventScroll: true }); });
function fromAddress() { var i = STOPS.findIndex(function (s) { return '#' + s.id === location.hash; }); if (i < 0) return; go(i); open(false); stage.scrollIntoView({ block: 'start' }); }
addEventListener('hashchange', fromAddress);

/* ---------- loading: only when the picture is really on screen, or as soon as someone uses it ---------- */
var started = false;
function stop3d(why) { off = true; view = null; flight = null; moving = false; swipe = null; slide = now; spot = STOPS[now].top; root.classList.remove('is-moving'); canvas.hidden = true; root.setAttribute('data-3d', 'off'); if (window.console) console.info('3D off: ' + why); wake(); }
function start() {
  if (started || off || calm.matches) return; started = true; if (!('DecompressionStream' in window) || (navigator.connection && navigator.connection.saveData)) return stop3d('not supported');
  canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (view) stop3d('context lost'); });
  makeView(canvas, BASE).then(function (v) {
    var t = v.test(camera(STOPS[5].eye, STOPS[5].at, .6, 2.13), STOPS[5].eye, WANT), ms = t.ms; root.test = t; root.setAttribute('data-3d', ms.toFixed(1) + ' ms, off ' + t.off.toFixed(1)); if (t.off > 14) throw new Error('colors come out wrong here, ' + Math.round(t.off)); if (ms > 200) throw new Error('too slow, ' + Math.round(ms) + ' ms');
    if (ms < 7) v.fine(); budget = clamp(192000 * 24 / ms, 150000, narrow.matches ? 1e6 : 2.4e6); ways = {}; view = v; canvas.hidden = false; if (moving) wake();
  }).catch(function (e) { stop3d(e.message); });
}
['pointerenter', 'touchstart', 'focusin'].forEach(function (n) { root.addEventListener(n, start, { once: true, passive: true }); });
new IntersectionObserver(function (es) { if (es[es.length - 1].intersectionRatio > .4) { start(); fetchPic(1); } }, { threshold: [0, .41] }).observe(stage);
new IntersectionObserver(function (es) { document.documentElement.classList.toggle('range-on', es[es.length - 1].isIntersecting); }, { rootMargin: '-40% 0px -20% 0px' }).observe($('.range__view'));
new ResizeObserver(function () { tags.forEach(function (t) { t.w = 0; }); wake(); }).observe(stage);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { tags.forEach(function (t) { t.w = 0; }); wake(); });
show(0); files.hidden = true; buttons(); wake(); fromAddress();
root.view = function () { return { ready: !!view, at: now, slide: slide, busy: moving, mode: root.getAttribute('data-3d'), px: canvas.width + 'x' + canvas.height }; };
})();
