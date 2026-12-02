// Rays and the four-plane tunnel use the maintainer's original entry-page geometry.
// Particle projection shares the original five-shape coordinates, without a 3D dependency.
export const vertex =
  "attribute vec2 position;void main(){gl_Position=vec4(position,0.0,1.0);}";
export const rays = `precision highp float;
uniform float time;uniform vec2 resolution;uniform vec2 pointer;uniform vec3 tint;uniform float intensity;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float ray(vec2 source,vec2 direction,vec2 point,float seed,float speed){
 vec2 delta=point-source;float distanceToSource=length(delta);
 float spread=pow(max(dot(normalize(delta+vec2(.0001)),direction),0.0),8.0);
 float fade=clamp((resolution.y*1.45-distanceToSource)/(resolution.y*1.45),0.0,1.0);
 return spread*fade*(.72+.28*sin(time*speed+seed+distanceToSource*.012));
}
void main(){
 vec2 pixel=vec2(gl_FragCoord.x,resolution.y-gl_FragCoord.y);
 vec2 source=vec2(resolution.x*.52,-resolution.y*.18);
 vec2 direction=normalize(mix(vec2(0.,1.),normalize(pointer*resolution-source),.10));
 float beam=ray(source,direction,pixel,1.7,.65)+ray(source+vec2(70.,0.),direction,pixel,3.2,.42)*.72+ray(source-vec2(90.,0.),direction,pixel,5.8,.31)*.58;
 float brightness=.35+.65*(1.-pixel.y/max(resolution.y,1.));
 vec3 color=tint*beam*brightness+vec3(.08,.25,.34)*beam*.55+(hash(pixel*.035+time*.02)-.5)*.025;
 gl_FragColor=vec4(max(color,vec3(0.)),clamp(beam*.52,0.,.42)*intensity);
}`;
export const grid = `precision highp float;
uniform float time;uniform vec2 resolution;uniform vec2 pointer;uniform vec3 tint;uniform float intensity;
void main(){
 vec2 screen=(2.*gl_FragCoord.xy-resolution)/resolution.y;
 vec3 direction=normalize(vec3(screen,2.));
 direction.xy+=(pointer-.5)*vec2(.12,-.18)*direction.z;
 // Intersect both side walls and the floor/ceiling, selecting the nearest plane.
 float wall=.5/max(abs(direction.x),.0001);
 float floorCeiling=.2/max(abs(direction.y),.0001);
 float distanceToPlane=min(wall,floorCeiling);
 vec3 hit=direction*distanceToPlane;
 vec2 cell=(wall<floorCeiling?hit.zy:hit.xz)*10.;
 vec2 edge=min(fract(cell),1.-fract(cell));
 float lines=1.-smoothstep(0.,.035,min(edge.x,edge.y));
 float fade=exp(-distanceToPlane*2.);
 float scanZ=(1.-abs(mod(time+.65,4.)-2.)/2.)*2.;
 float dz=hit.z-scanZ;
 float scan=exp(-.5*dz*dz/.0324)+exp(-.5*dz*dz/.1296)*.25;
 vec3 color=vec3(.184,.161,.227)*lines*fade+tint*scan*.72;
 gl_FragColor=vec4(color*intensity,1.);
}`;

export const particleVertex = `precision highp float;
attribute vec3 shape0;attribute vec3 shape1;attribute vec3 shape2;attribute vec3 shape3;attribute vec3 shape4;
uniform vec2 resolution;uniform vec2 pointer;uniform float time;uniform float progress;
void main(){
 float phase=clamp(progress,0.,1.)*4.;
 float blend=smoothstep(0.,1.,fract(phase));
 vec3 p;
 if(phase<1.) p=mix(shape0,shape1,blend);
 else if(phase<2.) p=mix(shape1,shape2,blend);
 else if(phase<3.) p=mix(shape2,shape3,blend);
 else p=mix(shape3,shape4,smoothstep(0.,1.,phase-3.));
 float yaw=(pointer.x-.5)*.056;
 p.xz=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw))*p.xz;
 float pitch=(pointer.y-.5)*.056;
 p.yz=mat2(cos(pitch),-sin(pitch),sin(pitch),cos(pitch))*p.yz;
 p*=1.25*(1.+sin(time*.96)*.018);
 p.y-=.7;
 p.xy-=(pointer-.5)*vec2(.36,-.24);
 float depth=9.2-p.z;
 float focal=1.6003;
 gl_Position=vec4(p.x*focal/(resolution.x/resolution.y),p.y*focal,0.,depth);
 gl_PointSize=clamp(.033*resolution.y*.5/depth,1.,4.);
}`;
export const particleFragment = `precision mediump float;
uniform vec3 tint;uniform float intensity;
void main(){
 float radius=length(gl_PointCoord-.5)*2.;
 if(radius>1.) discard;
 gl_FragColor=vec4(tint,(1.-smoothstep(.45,1.,radius))*.84*intensity);
}`;

// Original domain-warped fluid and cylindrical fluted-glass fragment shaders.
export const fluid = `precision highp float;
uniform float time;uniform vec2 resolution;uniform vec2 pointer;uniform vec3 tint;uniform float intensity;uniform float progress;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
 vec2 uv=gl_FragCoord.xy/max(resolution,vec2(1.));
 vec2 p=(uv-.5)*vec2(resolution.x/max(resolution.y,1.),1.);
 vec2 focus=(pointer-.5)*vec2(.48,-.38);
 float flow=time*.32+progress*2.2;
 vec2 q=p-focus;
 for(int i=0;i<3;i++){
  float fi=float(i)+1.;
  q+=vec2(sin(q.y*2.4*fi+flow+fi*.9),cos(q.x*2.1*fi-flow*.85))*.28/fi;
 }
 float wave=.5+.5*sin(length(q)*3.6-flow*1.3+q.x*1.8);
 float ridge=smoothstep(.12,.92,wave);
 float glow=exp(-length(p-focus)*1.45)*.38;
 vec3 deep=mix(vec3(.04,.06,.11),tint*.24,.55);
 vec3 crest=mix(tint,vec3(.92,.96,1.),.28);
 float grain=(hash(gl_FragCoord.xy*.25+time*.1)-.5)*.024;
 vec3 color=mix(deep,crest,clamp(ridge*.72+glow,0.,1.))+grain;
 gl_FragColor=vec4(max(color,vec3(0.))*intensity,clamp(.58+ridge*.34,0.,.92)*intensity);
}`;

export const flutedGlass = `precision highp float;
uniform float time;uniform vec2 resolution;uniform vec2 pointer;uniform vec3 tint;uniform float intensity;uniform float progress;
void main(){
 vec2 uv=gl_FragCoord.xy/max(resolution,vec2(1.));
 float aspect=resolution.x/max(resolution.y,1.);
 float flutes=max(16.,floor(resolution.x/42.));
 float slot=uv.x*flutes;
 float fluteU=fract(slot)*2.-1.;
 float edge=pow(abs(fluteU),3.2);
 vec2 refracted=vec2(uv.x+fluteU*.024+(pointer.x-.5)*.04,uv.y+fluteU*fluteU*.018+(pointer.y-.5)*.03);
 float phase=time*.42+progress*2.6;
 float band1=smoothstep(-.65,.85,sin(refracted.x*5.2+refracted.y*2.4+phase));
 float band2=smoothstep(-.55,.9,cos(refracted.y*4.1-refracted.x*2.8-phase*.75));
 vec3 base=mix(vec3(.05,.08,.14),tint*.45,.42);
 vec3 lit=mix(tint,vec3(.95,.97,1.),.32);
 vec3 color=mix(base,lit,clamp(band1*.56+band2*.34,0.,1.));
 color+=mix(tint,vec3(1.),.65)*edge*(.22+.14*band1);
 color*=1.-smoothstep(.75,1.,abs(fluteU))*.22;
 gl_FragColor=vec4(max(color,vec3(0.))*intensity,clamp(.64+.26*(band1+edge*.4),0.,.94)*intensity);
}`;
