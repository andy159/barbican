// Fixed furniture occupies a 5 cm grid. Trilinear mip levels integrate the
// amount of surrounding material at several radii, including wall junctions.
export function volume(gl, shade) {
  const W = 192,
    H = 64,
    D = 320,
    data = new Uint8Array(W * H * D);
  for (const box of shade) {
    const [x, y, z, X, Y, Z] = box.map((v, i) => Math.round(v * 20 + [96, 6, 152][i % 3]));
    if (X <= 0 || x >= W || Y < 0 || y >= H || Z <= 0 || z >= D) continue;
    for (let k = Math.max(z, 0); k < Math.min(D, Math.max(z + 1, Z)); k++)
      for (let j = Math.max(y, 0); j < Math.min(H, Math.max(y + 1, Y)); j++) {
        const o = W * (j + H * k);
        data.fill(255, o + Math.max(0, x), o + Math.min(W, Math.max(x + 1, X)));
      }
  }
  const t = gl.TEXTURE_3D;
  gl.bindTexture(t, gl.createTexture());
  gl.texImage3D(t, 0, gl.R8, W, H, D, 0, gl.RED, gl.UNSIGNED_BYTE, data);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R])
    gl.texParameteri(t, k, gl.CLAMP_TO_EDGE);
  gl.texParameteri(t, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(t);
}

// Project the low afternoon sun through the sliding windows.
export const sun = `
const vec3 sun=vec3(.41,.305,-1.);
vec3 project(vec3 p){
  return vec3((p.x+p.z*sun.x+2.)/12.+.5,(p.y+p.z*sun.y+3.)/7.,(p.z+8.)/18.);
}`;
export const frag = `#version 300 es
precision highp float;
precision highp sampler3D;
precision highp sampler2DArray;
precision highp sampler2DShadow;
in vec3 P,N,C;
in vec2 T;
flat in int M;
out vec4 color;
uniform vec3 eye;
uniform sampler3D occ;
uniform sampler2DShadow depth;
uniform sampler2DArray art;
uniform sampler2D noiseMap;
uniform float pulse;
uniform sampler2D mirror;
uniform vec2 screen;
uniform bool reflecting;
${sun}
float noise(vec2 v){return texture(noiseMap,v/256.).r-.5;}
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
float ao(vec3 p,float level){return textureLod(occ,(p+vec3(4.8,.3,7.6))/vec3(9.6,3.2,16.),level).r;}
float lamp(vec3 p,float k){return 1./(1.+k*dot(p,p));}
float sunlit(vec3 p){
  vec3 q=project(p);
  q.z-=.00075;
  vec2 s=vec2(.00058,.00036);
  return .25*(texture(depth,q+vec3(s,0))+texture(depth,q-vec3(s,0))+
     texture(depth,q+vec3(s.y,-s.x,0))+texture(depth,q+vec3(-s.y,s.x,0)));
}
void main(){
  if(reflecting && P.z<2.587)discard;
  if(M==13){
    color=vec4(texture(mirror,gl_FragCoord.xy/screen).rgb*vec3(.81,.87,.88)+vec3(.073,.079,.086),1.);
    return;
  }
  vec3 p=P,n=normalize(N),v=normalize(eye-p),base=C;
  float r=length(eye-p),nd=max(0.,dot(n,normalize(sun)));
  vec2 q=abs(n.y)>.65?p.xz:(abs(n.x)>.65?p.zy:p.xy);
  if(M>=20)base=texture(art,vec3(T,float(M-20))).rgb;
  if(M==4){color=vec4(C*(1.+pulse),1);return;}
  if(p.z < -7.48 || p.z>8.45 || abs(p.x)>3.72){
    vec3 ext=base*(.88+nd*.23+n.y*.18);
    color=vec4(mix(ext,vec3(.835,.89,.92),clamp(.0055*r,0.,.79)),1);return;
  }
  float fleck=noise(q*420.);
  if(M==5){
    vec2 cell=(q+vec2(.18,.06))/.48;
    vec2 st=fract(cell);
    if(mod(floor(cell.x)+floor(cell.y),2.)>.5)st=st.yx;
    float seed=hash(floor(cell)+vec2(floor(st.x*6.)*.81,0.));
    vec2 f=fract(st*vec2(6,1));
    float edge=min(min(f.x,1.-f.x),min(f.y,1.-f.y)*6.);
    base*= (.9+.2*seed)*mix(.86,1.,smoothstep(0.,.027,edge));
    q=st*.48+seed*13.;
  }
  if(M==1||M==5||M==12){
    if(M==12)q=q.yx;
    float warp=noise(q*vec2(5,1.9))*1.5+noise(q*vec2(13,4))*.42;
    float grain=noise(q*vec2(65,2)+warp)*.2+noise(q*vec2(340,5)+warp*5.)*.17;
    base*=1.+grain+.058*noise(q*vec2(940,25));
  } else if(M==6){
    vec2 a=abs(q-vec2(-1.67,-3.52));
    float b=min(1.26-a.x,1.16-a.y);
    float line=length(a*vec2(.87,1.));
    if(b>.075 && b<.101 || b>.145 && b<.163)base=vec3(.3,.19,.145);
    if(b>.20){
      vec2 f=abs(fract((q+vec2(1.67,3.52))*vec2(2.4,2.6))-.5);
      float d=f.x+f.y;
      base=mix(base,vec3(.53,.19,.1),smoothstep(.33,.36,d));
      if(d>.43&&d<.51||d<.109)base=vec3(.135,.19,.19);
      if(line<.646 && line>.593)base=vec3(.92,.71,.43);
    }
  } else if(M==7){
    vec2 f=abs(fract(q*6.)-.5);
    float aa=clamp(max(fwidth(q.x),fwidth(q.y))*3.,.004,.049);
    base=mix(base,vec3(.52,.50,.44),smoothstep(.484-aa,.484+aa,max(f.x,f.y)));
    base*=.967+.069*hash(floor(q*6.));
  }
  if(M==2||M==6)base*=1.+.30*fleck+.12*noise(q*103.)+.055*noise(q*16.);
  if(M==8)base*=1.+.25*noise(q*147.)+.09*noise(q*42.)+.09*fleck;
  if(M==0)base*=1.+.035*noise(q*27.)+.063*fleck;
  if(M==10)base*=1.+.14*fleck;
  float south=smoothstep(.9,6.5,-p.z);
  float north=smoothstep(4.45,8.2,p.z);
  float windowLight=south+north;
  float occ1=ao(p+n*.09,1.46),occ2=ao(p+n*.23,2.95),occ3=ao(p+n*.45,4.);
  float ambient=clamp(1.06-occ1*.57-occ2*.48-occ3*.32,.31,1.);
  vec3 light=vec3(.699,.68,.651)+windowLight*vec3(.293,.354,.408);
  light+=.095*n.y-.145*n.z*(south-north)-.033*n.x;
  light+=max(0.,-n.y)*vec3(.176,.124,.077);
  float lamps=lamp(p-vec3(-2.15,1.56,-1.13),2.)+
    lamp(p-vec3(-3.03,1.34,-4.92),3.)+lamp(p-vec3(.19,1.08,-1.86),4.)+
    lamp(p-vec3(3.1,1.21,-4.7),3.)+lamp(p-vec3(-2.45,2.,1.18),.89)+
    lamp(p-vec3(-2.56,2.,3.55),.78)+lamp(p-vec3(.1,2.18,2.42),1.3)+
    lamp(p-vec3(-3.12,.88,5.24),2.)+lamp(p-vec3(-3.12,.88,7.56),2.);
  light+=lamps*vec3(.486,.327,.183);
  float vis=(p.z<0.&&nd>.0)?sunlit(p+n*.013):0.;
  vec3 lit=light*ambient+vis*(.29+.66*nd)*vec3(1.,.835,.586);
  vec3 reflected=reflect(-v,n);
  float rim=pow(1.-abs(dot(v,n)),4.);
  float shine=pow(max(0.,dot(reflected,normalize(sun))),24.);
  float gloss=M==3?.59:(M==10||M==7||M==9?.23:(M==5||M==1||M==12?.104:.028));
  float sky=max(-reflected.z,0.)*south+max(reflected.z,0.)*north;
  vec3 rgb=base*lit+gloss*(.19+sky)*(.15+rim+shine*vis*3.)*ambient;
  if(M==3)rgb+=.112*sin(9.*reflected.y+reflected.z*5.);
  if(M==9)rgb+=.14*vec3(.68,.88,1.)*(1.+reflected.y);
  if(M==2||M==10)rgb+=rim*.088;
  if(M>=20)rgb=mix(rgb,base,.36);
  vec3 hot=max(rgb-.789,0.);
  rgb=min(rgb,vec3(.789))+.244*(1.-exp(-hot*4.1));
  color=vec4(rgb+noise(gl_FragCoord.xy)*.013,1.);
}`;
