// Turned profiles and upholstered superellipsoids. The original rectangular
// collision envelopes stay in scene.js, independent of the finer visual mesh.
const tau = 2 * Math.PI;
const { sin, cos } = Math;
const sub = (a,b) => a.map((v,i) => v-b[i]);
const cross = ([a,b,c],[x,y,z]) => [b*z-c*y,c*x-a*z,a*y-b*x];
const unit = a => a.map(v => v/(Math.hypot(...a)||1));
const power = (x,k) => Math.sign(x)*Math.pow(Math.abs(x),k);

export function furnish(boxes, push, rgb) {
  function surface(color, nu, nv, point) {
    const c = rgb(color);
    let prev;
    for(let j=0;j<=nv;j++) {
      const row = [];
      for(let i=0;i<=nu;i++) {
        const u=i/nu, v=j/nv, h=.0001;
        const t=Math.max(h,Math.min(1-h,v));
        const du=sub(point(u+h,t),point(u-h,t));
        const dv=sub(point(u,t+h),point(u,t-h));
        row.push([point(u,v),unit(cross(dv,du)),c]);
        if(i && j) {
          push(...prev[i-1]); push(...row[i-1]); push(...row[i]);
          push(...prev[i-1]); push(...row[i]); push(...prev[i]);
        }
      }
      prev=row;
    }
  }
  function oval(x,y,z,a,b,c,color,k=1,tilt=0,steps=24) {
    surface(color,steps,steps/2,(u,v)=>{
      const lat=(v-.5)*Math.PI, r=power(cos(lat),k);
      const X=a*r*power(cos(tau*u),k), Y=b*power(sin(lat),k);
      return [x+X*cos(tilt)-Y*sin(tilt),y+Y*cos(tilt)+X*sin(tilt),z+c*r*power(sin(tau*u),k)];
    });
  }
  function rod(a,b,r,color,end=r,n=10) {
    const d=sub(b,a), e=unit(cross(d,Math.abs(d[0])<Math.abs(d[1])?[1,0,0]:[0,1,0]));
    const f=unit(cross(e,d));
    surface(color,n,1,(u,v)=>a.map((x,i)=>x+d[i]*v+(r+(end-r)*v)*(cos(u*tau)*e[i]+sin(u*tau)*f[i])));
  }
  function turn(x,y,z,color,...profile) {
    for(let i=2;i<profile.length;i+=2) {
      const [a,r,b,s]=profile.slice(i-2,i+2);
      surface(color,36,1,(u,v)=>[x+cos(u*tau)*(r+(s-r)*v),y+a+(b-a)*v,z+sin(u*tau)*(r+(s-r)*v)]);
    }
  }
  const disc=(x,y,z,r,h,c)=>turn(x,y,z,c,0,0,0,r,h,r,h,0);
  const oak='#cda477',teak='#965330',black='#282329',ivory='#fff6df',brass='#bc8748';
  const block=(box,color)=>boxes.push({box,color,solid:false});
  // Hille settee on turned feet, separate foam pads and wool scatter cushions.
  for(const x of [-5.56,-5.01]) for(const z of [1.28,2.97])
    rod([x,0,z],[x,.21,z],.024,teak,.043);
  block([-5.66,.16,1.16,-4.92,.24,3.09],teak);
  for(const z of [1.66,2.13,2.60]) {
    oval(-5.27,.35,z,.405,.125,.237,'#dbcbb2',.26);
    oval(-5.55,.604,z,.114,.282,.239,'#d5c4ab',.34,.16);
  }
  for(const z of [1.265,2.99]) oval(-5.29,.44,z,.39,.245,.095,'#c8b59a',.25);
  oval(-5.32,.634,1.57,.107,.207,.19,'#af4628',.52,.28);
  oval(-5.32,.62,2.66,.105,.19,.196,'#dca527',.48,.3);
  // Rosewood lounge chair and ottoman on five-star bases.
  for(const [x,z,w] of [[-2.18,2.96,.39],[-2.225,3.78,.285]]) {
    disc(x,.055,z,.042,.22,black);
    for(let i=0;i<5;i++) rod([x,.12,z],[x+w*.88*cos(i*tau/5),.025,z+w*.88*sin(i*tau/5)],.028,black,.017);
    oval(x,.267,z,w,.067,.29,'#733a23',.42);
    oval(x,.37,z,w-.012,.102,.282,black,.44);
    for(const dx of [-.125,.125]) oval(x+dx,.471,z,.014,.005,.014,'#675046');
  }
  for(const y of [.58,.876]) {
    const z=y>.7?2.556:2.63;
    oval(-2.18,y,z,.369,.157,.042,'#6c3520',.44);
    oval(-2.18,y,z+.085,.347,.149,.085,black,.47);
    for(const x of [-2.31,-2.05]) oval(x,y,z+.168,.013,.013,.006,'#675046');
  }
  for(const x of [-2.55,-1.81]) {
    rod([x,.32,2.85],[x,.56,2.85],.025,black);
    oval(x,.562,2.93,.073,.056,.213,black,.38);
  }
  // Dining group and layered enamel pendant.
  turn(-4,0,4.6,teak,0,.32,.04,.31,.104,.095,.64,.068,.7,.265);
  disc(-4,.69,4.6,.55,.044,teak);
  for(let i=0;i<4;i++) {
    const a=i*tau/4, p=(x,y,z)=>[-4+cos(a)*x-sin(a)*(.758+z),y,4.6+sin(a)*x+cos(a)*(.758+z)];
    for(const s of [-1,1]) {
      for(const t of [-1,1]) rod(p(.19*s,0,.18*t),p(.158*s,.438,.155*t),.014,oak,.022);
      rod(p(.16*s,.41,.16),p(.193*s,.77,.139),.018,oak);
      rod(p(0,.54,.19),p(.104*s,.765,.209),.015,oak);
    }
    rod(p(0,.42,.19),p(0,.56,.19),.021,oak);
    oval(...p(0,.432,0),.205,.033,.2,'#b68a53',.35);
    for(let j=-8;j<8;j++) {
      const q=k=>p(.258*sin(k*.16),.77,.23*cos(k*.16));
      rod(q(j),q(j+1),.024,oak);
    }
  }
  disc(-4,1.92,4.6,.006,.58,black);
  for(const [y,r,c] of [[1.69,.105,'#ce5033'],[1.744,.172,ivory],[1.807,.264,ivory],[1.91,.135,ivory]]) {
    turn(-4,y,4.6,c,0,0,0,r,.014,r,.06,r*.67,.086,.046,.086,0);
  }
  turn(-4,.734,4.6,'#446868',0,.07,.13,.092,.18,.035,.265,.031,.265,0);
  for(let i=-2;i<=2;i++){
    rod([-4,.962,4.6],[-4+i*.078,1.19+.07*cos(i),4.59],.003,'#486339');
    oval(-4+i*.078,1.19+.07*cos(i),4.59,.035,.052,.035,i%2?'#dd663c':'#ffc94e',.85,-i*.24);
  }
  function plant(x,y,z,size,color) {
    turn(x,y,z,color,0,.133*size,.31*size,.185*size,.31*size,.2*size,.36*size,.2*size,.36*size,0);
    disc(x,y+.36*size,z,.178*size,.006,'#412e23');
    for(let i=0;i<22;i++) {
      const a=i*2.4,r=(.32-.009*i)*size;
      const tip=[x+r*cos(a),y+size*(.57+.038*i),z+r*sin(a)];
      rod([x,y+.35*size,z],tip,.008*size,'#405730',.004*size,6);
      oval(...tip,.108*size,.208*size,.046*size,['#335435','#577a39','#254835','#77934e'][i%4],.88,cos(a)*.98,12);
    }
  }
  plant(-5.35,0,5.24,1,'#b86141');
  plant(-.65,0,1.55,.9,ivory);
  plant(-4.4,.8,.59,.36,ivory);
  for(const x of [-5.25,-2.55,.45]) for(let i=0;i<26;i++) {
    const X=x+.05*i,Y=1.21+.052*sin(i*5),Z=7.2+.075*cos(i*3);
    oval(X,Y,Z,.083,.093,.084,i%2?'#586839':'#344c28',1,0,8);
    oval(X,Y+.098,Z-.04,.052,.06,.055,['#d52a44','#ff958f','#fff2dd'][i%3],1,0,8);
  }
  for(const [x,z,h] of [[-2.81,5.24,.43],[-1.65,-2.89,.6]]) {
    disc(x,h,z,.17,.047,h>.5?oak:black);
    for(let i=0;i<3;i++) rod([x+.147*cos(i*tau/3),0,z+.147*sin(i*tau/3)],[x+.12*cos(i*tau/3),h,z+.12*sin(i*tau/3)],.019,oak);
  }
  // Bed linen, bedside lights and daybed.
  oval(-4.73,.335,-2.8,.94,.117,.712,'#f2eee3',.17);
  for(const z of [-3.14,-2.46]) oval(-5.39,.485,z,.245,.095,.32,ivory,.46);
  for(const z of [-3.84,-1.79]){
    disc(-5.44,.5,z,.074,.018,brass);
    disc(-5.44,.514,z,.017,.147,brass);
    oval(-5.44,.678,z,.134,.093,.134,'#fff0bc',.75);
  }
  oval(.2,.34,5.07,.95,.16,.35,'#496052',.23);
  oval(-.56,.58,5.07,.132,.129,.33,'#cc763d',.65);
  for(const z of [3.6,3.87,4.1]) turn(-5.56,1.36,z,z===3.87?ivory:'#ac5634',0,.057,.115,.08,.18,.042,.25,.032,.25,0);
  // Book spines, foil rules and paper labels.
  function books(y,start,count,study) {
    for(let i=0;i<count;i++){
      const a=start+.034*i,h=.195+.085*Math.abs(sin(i*23.93+y));
      const spine=(lo,hi,d,c)=>block(study?[a,lo,1.1,a+.032,hi,1.14+d]:[-5.68,lo,a,-5.46+d,hi,a+.032],c);
      spine(y,y+h,0,['#bc4824','#d49537','#34494b','#eee0b8','#84432c','#476579','#da652c'][(i+Math.floor(i*1.7+y))%7]);
      spine(y+h-.05,y+h-.038,.001,ivory);
      spine(y+.025,y+.03,.001,brass);
    }
  }
  for(const y of [.15,.55,.95,1.35]) books(y,-.25,50,true);
  for(const z of [3.5,4.26]) for(const y of [.36,.86]) books(y,z,18,false);
  // Galley fittings.
  for(const z of [-2.95,-3.2,-3.45,-3.7]) disc(-2.15,.901,z,.098,.016,black);
  turn(-2.14,.917,-2.95,'#dc5623',0,.08,.048,.11,.14,.08,.155,.053,.155,0);
  disc(-2.14,1.07,-2.95,.031,.033,black);
  rod([-2.14,.98,-3],[-2.14,1.062,-3.127],.043,'#dc5623',.021);
  for(const z of [-3.56,-3.7]) disc(-2.334,1.54,z,.049,.096,ivory);
  for(let i=0;i<5;i++) disc(-2.34,1.54+i*.014,-3.23,.11,.011,ivory);
  for(const y of [.83,.94]) disc(-1.72,y,-2.91,.106,.106,'#c85123');
  const steel='#adb7b8';
  disc(-2.34,.9,-4.24,.023,.28,steel);
  rod([-2.34,1.17,-4.24],[-2.14,1.17,-4.24],.018,steel);
  disc(-2.14,1.108,-4.24,.019,.075,steel);
  for(let i=0;i<4;i++){
    const z=-4.69+i*.495;
    block([-.67,.1,z,-.65,2.16,z+.487],'#e1ddcc');
    block([-.696,.86,z+.04,-.67,1.17,z+.062],teak);
  }
  // Braun turntable, smoked glass and brass feet on the drinks tray.
  disc(-4.15,.941,1.067,.133,.009,black);
  disc(-4.15,.95,1.067,.039,.003,'#c74b24');
  rod([-3.95,.964,.97],[-4.055,.964,1.12],.006,steel);
  for(let i=0;i<29;i++) block([-4.32+.009*i,.82,1.21,-4.316+.009*i,.917,1.212],'#654c37');
  for(const x of [-3.91,-3.84]) rod([x,.857,1.21],[x,.857,1.235],.021,black);
  turn(-3.36,.83,1.08,'#8b4924',0,.067,.13,.067,.16,.029,.22,.029,.22,0);
  disc(-3.36,1.043,1.08,.035,.041,brass);
  for(const z of [1.04,1.17]) disc(-3.16,.83,z,.046,.096,'#8b9c99');
  // DSW chair, task light and typewriter.
  for(const i of [-1,1]) for(const j of [-1,1]){
    const a=[1.19+i*.21,0,2.88+j*.205];
    rod(a,[1.19+i*.12,.417,2.88+j*.12],.015,oak,.026);
    rod([a[0]-.036*i,.16,a[2]-.036*j],[1.19-i*.12,.417,2.88+j*.12],.006,black);
  }
  oval(1.19,.44,2.88,.23,.045,.25,'#d49920',.53);
  oval(.996,.622,2.88,.039,.221,.237,'#d49920',.63,.22);
  disc(1.88,.73,2.48,.096,.03,black);
  rod([1.88,.76,2.48],[2,1.05,2.48],.013,black);
  rod([2,1.05,2.48],[1.68,1.22,2.48],.013,black);
  turn(1.68,1.06,2.48,black,0,0,0,.11,.114,.047,.18,.033,.18,0);
  disc(1.68,1.054,2.48,.099,.008,ivory);
  rod([1.85,.878,2.844],[1.85,.878,3.21],.031,black);
  block([1.862,.883,2.91,1.868,1.02,3.141],ivory);
  for(let i=0;i<4;i++)for(let j=0;j<10;j++)
    disc(1.64+i*.044,.85,2.89+j*.03,.012,.012+i*.006,black);
  for(let i=0;i<5;i++) block([-.29,.117+i*.4,1.1,1.49,.15+i*.4,1.184],teak);
  for(let i=0;i<3;i++){
    const y=.08+.235*i;
    block([-5.32,y,-4.26,-4.23,y+.219,-4.23],teak);
    for(const x of [-5.06,-4.49]) block([x-.08,y+.11,-4.23,x+.08,y+.134,-4.19],brass);
  }
  // Bath rim, taps and overhead shower.
  oval(-4.88,.55,-.5,.732,.012,.275,'#b4cecc',.46);
  oval(-5.47,.85,.49,.181,.009,.166,'#9bb5b7');
  for(const z of [-.6,-.4,.49]) {
    const y=z>0?.85:.55;
    disc(-5.64,y,z,.021,.129,steel);
    rod([-5.64,y+.12,z],[-5.49,y+.12,z],.018,steel);
  }
  disc(-5.66,.55,-.5,.014,1.52,steel);
  rod([-5.66,2.06,-.5],[-5.39,2.06,-.5],.014,steel);
  disc(-5.39,2.016,-.5,.091,.045,steel);
  // Café chairs on the balcony, slatted teak on folded steel frames.
  disc(-3,0,6.6,.247,.033,black);
  disc(-3,.03,6.6,.042,.62,black);
  disc(-3,.65,6.6,.34,.035,ivory);
  disc(-3,.685,6.6,.045,.079,ivory);
  for(const x of [-3.73,-2.27]){
    for(const s of [-1,1]){
      rod([x+.18*s,0,6.38],[x-.18*s,.44,6.38],.014,black);
      rod([x+.18*s,0,6.68],[x-.18*s,.44,6.68],.014,black);
      rod([x+.17*s,.38,6.37],[x+.21*s,.83,6.37],.013,black);
    }
    for(let i=0;i<5;i++) block([x-.21,.425,6.325+i*.08,x+.21,.45,6.394+i*.08],teak);
    for(const y of [.634,.739]) block([x-.23,y,6.35,x+.23,y+.088,6.389],teak);
  }
  // Recessed glazing beyond the kitchen and bedroom, concrete balcony bands.
  for(const y of [-2.58,.24,3.06]){
    block([-12,y,-8,6,y+.21,-7.22],'#bfb9ae');
    block([-12,y+.93,-7.34,6,y+1,-7.24],'#344957');
    for(let i=0;i<15;i++){
      const x=-12+i*1.2;
      block([x,y+.21,-8,x+1.12,y+2.6,-7.96],['#4c6065','#74868a','#485258','#a3a9a2'][i%4]);
      block([x,y+.22,-7.96,x+.048,y+2.61,-7.88],black);
      block([x,y+.21,-7.34,x+.042,y+.94,-7.26],'#344957');
      if(i%3===1) block([x,y+.23,-7.92,x+.45,y+2.58,-7.9],'#d8c7a7');
    }
  }
  turn(-1.46,1.015,-4.78,teak,0,.063,.08,.138,.08,0);
  for(let i=0;i<5;i++) oval(-1.46+.073*cos(i*1.5),1.119+(i===4?.06:0),-4.78+.05*sin(i*1.5),.051,.05,.051,'#ed8421');
}
