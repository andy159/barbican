// Orthographic sun projection shared by the static depth pass and receivers.
const projection = `
vec3 projectSun(vec3 p) {
  return vec3((p.x-.38*p.z+3.0)/12.0+.5,(p.y-.325*p.z+3.0)/8.0,(9.0-p.z)/16.0);
}`;

export function bakeLight(gl, program, mesh, count, boxes) {
  const size = 2048;
  const pass = program(gl, `
    attribute vec3 pos;
    ${projection}
    void main(){ gl_Position=vec4(projectSun(pos)*2.0-1.0,1.0); }
  `, `
    precision highp float;
    void main(){
      float d=gl_FragCoord.z*255.0;
      gl_FragColor=vec4(floor(d)/255.0,fract(d),0.0,1.0);
    }
  `);
  function texture(unit,filter) {
    gl.activeTexture(unit);
    const tex=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,tex);
    for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D,key,filter);
    for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
    return tex;
  }
  const shadow=texture(gl.TEXTURE0,gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  const fb=gl.createFramebuffer(), depth=gl.createRenderbuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,shadow,0);
  gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,size,size);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
  gl.useProgram(pass);
  gl.viewport(0,0,size,size);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(1,1,1,1);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.bindBuffer(gl.ARRAY_BUFFER,mesh);
  const attr=gl.getAttribLocation(pass,'pos');
  gl.enableVertexAttribArray(attr);
  gl.vertexAttribPointer(attr,3,gl.FLOAT,false,36,0);
  gl.drawArrays(gl.TRIANGLES,0,count);
  gl.disableVertexAttribArray(attr);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.deleteFramebuffer(fb);
  gl.deleteRenderbuffer(depth);
  gl.deleteProgram(pass);

  // Soft contact shade from walls, furniture footprints and turned legs.
  const map=document.createElement('canvas');
  map.width=map.height=1024;
  const ctx=map.getContext('2d');
  ctx.fillStyle='white';
  ctx.fillRect(0,0,1024,1024);
  ctx.fillStyle='black';
  for(const {box:[x,y,z,X,Y,Z]} of boxes) {
    if(y>.55 || Y<.075 || z>7.5 || z< -5 || X< -6 || x>2.4) continue;
    const raised=Math.max(0,y);
    ctx.filter='blur('+(4+raised*28)+'px)';
    ctx.globalAlpha=.34-raised*.39;
    ctx.fillRect((x+7)*80-2,(z+5)*80-2,(X-x)*80+4,(Z-z)*80+4);
  }
  texture(gl.TEXTURE1,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,map);
}

export const lighting = `
precision highp float;
varying vec3 vCol, vPos, vNor;
varying float vDist;
uniform vec3 uHaze, uSun, uEye;
uniform sampler2D shadow, contact;
${projection}
float visibility(vec3 p) {
  vec3 q=projectSun(p);
  float light=0.0;
  for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){
    vec2 d=texture2D(shadow,q.xy+vec2(float(i),float(j))/2048.).rg;
    light+=step(q.z-.0016,d.x+d.y/255.);
  }
  return light/9.;
}
float hash(vec2 p) {
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float grain(vec2 p){
  vec2 f=fract(p),i=floor(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y)-.5;
}
float lamp(vec3 d) { return 1./(1.+dot(d,d)*5.); }
void main(){
  vec3 p=vPos,n=normalize(vNor),base=vCol;
  float sun=max(dot(uSun,n),0.);
  vec3 col=base*(.87+.34*sun);
  if(p.z<7.46 && p.z> -4.91 && p.x> -6. && p.x<2.4){
    vec2 uv=abs(n.y)>.65?p.xz:(abs(n.x)>.65?p.zy:p.xy);
    float speck=grain(uv*245.);
    bool floorboard=abs(p.y)<.001 && n.y>.99 && p.z<5.6 && base.r-base.b>.2;
    if(floorboard){
      vec2 cell=(p.xz+8.)/.36;
      vec2 tile=floor(cell), st=fract(cell);
      if(mod(tile.x+tile.y,2.)<1.) st=st.yx;
      st.x*=5.;
      float seed=hash(tile+floor(st.x)*.103);
      vec2 f=fract(st);
      float edge=min(min(f.x,1.-f.x),min(f.y,1.-f.y)*5.);
      base=vec3(.735,.492,.293)*(.88+.24*seed)*(.79+.21*smoothstep(0.,.025,edge));
      uv=st*vec2(.08,.36)+seed;
    }
    if(base.r<.80 && base.r>base.g*1.23 && base.g>base.b*1.17){
      float warp=grain(uv*6.);
      base*=1.+.14*grain(uv*vec2(128,5)+warp*3.)+.1*grain(uv*vec2(29,2)+warp);
    }
    if(p.y<.028 && n.y>.99 && p.z>2.34 && p.z<3.76 && p.x> -4.51 && p.x< -2.49 && p.y>.02){
      vec2 r=abs(p.xz+vec2(3.5,-3.05));
      float b=min(1.-r.x,.7-r.y);
      float diamond=abs(fract((p.x+4.5)*4.)-.5)+abs(fract((p.z-2.35)*4.)-.5);
      if(abs(b-.061)<.012 || abs(b-.102)<.005 || (b>.12 && abs(diamond-.48)<.045))
        base=vec3(.95,.67,.42);
      if(b>.12 && diamond<.16) base=vec3(.43,.17,.115);
      base*=1.+speck*.28;
    }
    if(p.y==0. && (p.z>5.6 || p.z< -2.6 && p.x> -2.5 || p.x< -2.5 && p.z>-.9 && p.z<.8)){
      vec2 f=abs(fract(uv*6.)-.5);
      base*=.84+.16*smoothstep(.0,.022,.5-max(f.x,f.y));
    }
    base*=1.+.052*speck+.024*grain(uv*13.);
    float south=smoothstep(.72,5.6,p.z);
    float north=smoothstep(1.7,4.8,-p.z);
    float daylight=south+north;
    vec3 lit=vec3(.704,.667,.636)+vec3(.23,.29,.354)*daylight;
    lit+=.095*n.y+.124*n.z*(south-north)+.049*n.x;
    lit+=vec3(.20,.134,.07)*max(-n.y,0.);
    float lamps=lamp(p-vec3(-4,1.69,4.6))+lamp(p-vec3(-5.44,.72,-1.79))
      +lamp(p-vec3(-5.44,.72,-3.84))+lamp(p-vec3(-1.48,2.32,-1.23))
      +lamp(p-vec3(-4.1,2.32,-.12))+lamp(p-vec3(-2.,1.45,-3.5));
    lit+=vec3(.42,.252,.10)*lamps;
    float ao=texture2D(contact,(p.xz+vec2(7,5))/12.8).r;
    lit*=mix(ao,1.,smoothstep(.025,.35,p.y));
    lit*=.8+.2*smoothstep(0.,.28,p.y+max(n.y,0.));
    lit*=.85+.15*smoothstep(0.,.26,2.5-p.y+max(-n.y,0.));
    float beam=p.z>.81 && sun>.001?visibility(p+n*.012):0.;
    lit+=vec3(1.,.86,.61)*beam*(.24+.61*sun);
    vec3 view=normalize(uEye-p);
    float shine=pow(max(dot(reflect(-view,n),uSun),0.),24.);
    col=base*lit+vec3(1.,.87,.68)*shine*(.04+.24*beam);
    if(floorboard) col+=vec3(.12,.136,.16)*south*pow(1.-abs(view.y),2.);
    col+=vec3(.044,.039,.032)*pow(1.-clamp(dot(view,n),0.,1.),4.);
    vec3 highlights=max(col-.8,0.);
    col=min(col,vec3(.8))+.23*(1.-exp(-highlights*4.35));
  }
  float fog=clamp((vDist-12.)/105.,0.,.82);
  gl_FragColor=vec4(mix(col,uHaze,fog),1.);
}`;
