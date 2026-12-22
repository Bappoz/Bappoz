import { geometry } from "./geometry";
const vertex = `#version 300 es
in vec3 p,n;
in vec4 meta;
uniform vec4 pose;
uniform float lab;
out vec3 normal,pt;
flat out int material;
out vec2 uv;
out float layer;
void main(){
 float yaw=pose.x, pitch=pose.y;
 float c=cos(yaw), s=sin(yaw), a=cos(pitch), b=sin(pitch);
 mat3 rot=mat3(1,0,0,0,a,b,0,-b,a)*mat3(c,0,-s,0,1,0,s,0,c);
 layer=meta.x;
 vec3 pos=p;
 pos.y-=.1+lab*.16;
 pos.y+=(layer-.5)*pose.z;
 pt=rot*pos; normal=rot*n;material=int(meta.y);uv=meta.zw;
 gl_Position=vec4(pt.xy*pose.w,-pt.z*.15,1.-pt.z*.052);
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 normal,pt;
flat in int material;
in vec2 uv;
in float layer;
out vec4 color;
uniform vec4 pose;
uniform float lab;
float beam(float x,float start,float end,float blur){
 return smoothstep(start-blur,start,x)*(1.-smoothstep(end,end+blur,x));
}
vec3 studio(vec3 r){
 float q=r.x+.33*r.z+.28*r.y;
 float l=.27+.28*r.y+.26*r.z;
 l+=.68*beam(q,-.81,-.23,.25)+.57*beam(q,.31,.46,.12);
 l+=.7*beam(r.y,.60,.99,.07)+.55*beam(r.y,-.58,-.49,.08);
 l*=1.-.84*beam(q,.52,.8,.06);
 l*=1.-.7*beam(r.y,-.3,-.145,.04);
 return vec3(l*.96,l*.982,l)+vec3(.075,.08,.115);
}
void main(){
 vec3 N=normalize(normal);
 vec3 V=normalize(vec3(0.,0.,18.)-pt);
 vec3 R=reflect(-V,N);
 float f=pow(1.-abs(dot(V,N)),3.);
 float d=dot(N,normalize(vec3(-.53,.83,.35)))*.5+.5;
 vec3 env=studio(R);
 float noise=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
 vec3 c=env*.68+vec3(.255,.27,.293)*d+noise*.025;
 float rad=length(uv);
 float a=atan(uv.y,uv.x);
 vec3 spectrum=.58+.42*cos(vec3(1.,3.,5.)+pt.x*2.2+R.y*3.1+R.x*2.5);
 if(material==1)c=vec3(.06,.068,.08)+env*.19+.06*d;
 if(material==2){
   c=.06+.66*spectrum+env*.26+vec3(0.,.04,.34);
   c*=.61+.39*beam(pt.y+R.x*.1,-.03,.08,.7);
 }
 if(material==3){
   float edge=pow(clamp(rad*1.62,0.,1.),2.);
   vec3 tint=.57+.43*cos(vec3(0.,2.,4.)+uv.x*4.+uv.y*6.+R.x*2.);
   c=vec3(.886,.907,.949)+.115*(uv.x-uv.y)+.12*(env-.7)+noise*.024;
   c+=edge*(tint-.6)*.26;
 }
 if(material==4)c=vec3(1.,.54,.18)*(.31+.69*env);
 if(material==5)c=vec3(.034,.038,.05)+env*.077+f*.13;
 if(material==6){
   c=vec3(.012,.017,.024)+env*.045;
   if(lab>.5 && layer>1.5){
    float shell=.72+.32*cos(90.*rad);
    c+=shell*vec3(.03,.12,.33)*smoothstep(.21,.47,rad);
    c+=vec3(.18,.54,.88)*beam(rad,.32,.34,.025)*max(0.,sin(a+1.));
    c+=vec3(.8,.21,.04)*beam(rad,.366,.387,.009)*max(0.,cos(a+1.7));
    c+=vec3(.32,.58,.91)*exp(-130.*length(uv+vec2(.116,.19))*length(uv+vec2(.116,.19)));
    c+=vec3(.72,.95,1.)*beam(rad,.226,.235,.012)*beam(a,-2.6,-1.4,.32);
   }
 }
 if(material==7)c=.57+.6*spectrum+.13*env;
 if(material==8)c=vec3(.048,.052,.084)+env*.12;
 if(material==9)c=vec3(.046,.052,.06)+env*.04;
 if(layer<1.5)c*=.78+.22*smoothstep(.0,.66,pose.z);
 color=vec4(c,1.);
}`;
export function createRenderer(canvas: HTMLCanvasElement, lab: boolean) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) return;
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(shader) || "Shader");
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program) || "Program");
  gl.useProgram(program);
  const buf = gl.createBuffer(),
    data = geometry(lab);
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  for (const [name, size, start] of [
    ["p", 3, 0],
    ["n", 3, 3],
    ["meta", 4, 6],
  ] as const) {
    const attr = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr, size, gl.FLOAT, false, 40, start * 4);
  }
  gl.enable(gl.DEPTH_TEST);
  gl.uniform1f(gl.getUniformLocation(program, "lab"), +lab);
  const pose = gl.getUniformLocation(program, "pose");
  return {
    draw(yaw: number, pitch: number, gap: number) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(pose, yaw, pitch, gap, 0.566 - gap * 0.147);
      gl.drawArrays(gl.TRIANGLES, 0, data.length / 10);
    },
    dispose() {
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
    },
  };
}
