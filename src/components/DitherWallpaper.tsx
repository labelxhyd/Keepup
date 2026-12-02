import { useEffect, useRef } from "react";
import * as THREE from "three";

const VERTEX_SHADER = `
  in vec3 position;
  void main() {
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
precision highp float;

uniform vec2  resolution;
uniform float time;
uniform float waveSpeed;
uniform float waveFrequency;
uniform float waveAmplitude;
uniform vec3  waveColor;
uniform vec2  mousePos;
uniform int   enableMouseInteraction;
uniform float mouseRadius;
uniform float colorNum;
uniform float pixelSize;

out vec4 fragColor;

vec4 mod289(vec4 x){ return x - floor(x*(1.0/289.0))*289.0; }
vec4 permute(vec4 x){ return mod289(((x*34.0)+1.0)*x); }
vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314*r; }
vec2 fade(vec2 t){ return t*t*t*(t*(t*6.0-15.0)+10.0); }

float cnoise(vec2 P){
  vec4 Pi = floor(P.xyxy) + vec4(0.0,0.0,1.0,1.0);
  vec4 Pf = fract(P.xyxy) - vec4(0.0,0.0,1.0,1.0);
  Pi = mod289(Pi);
  vec4 ix=Pi.xzxz, iy=Pi.yyww, fx=Pf.xzxz, fy=Pf.yyww;
  vec4 i = permute(permute(ix)+iy);
  vec4 gx = fract(i*(1.0/41.0))*2.0-1.0;
  vec4 gy = abs(gx)-0.5;
  vec4 tx = floor(gx+0.5);
  gx -= tx;
  vec2 g00=vec2(gx.x,gy.x), g10=vec2(gx.y,gy.y),
       g01=vec2(gx.z,gy.z), g11=vec2(gx.w,gy.w);
  vec4 norm = taylorInvSqrt(vec4(dot(g00,g00),dot(g01,g01),dot(g10,g10),dot(g11,g11)));
  g00*=norm.x; g01*=norm.y; g10*=norm.z; g11*=norm.w;
  float n00=dot(g00,vec2(fx.x,fy.x)), n10=dot(g10,vec2(fx.y,fy.y)),
        n01=dot(g01,vec2(fx.z,fy.z)), n11=dot(g11,vec2(fx.w,fy.w));
  vec2 fade_xy = fade(Pf.xy);
  vec2 n_x = mix(vec2(n00,n01),vec2(n10,n11),fade_xy.x);
  return 2.3*mix(n_x.x,n_x.y,fade_xy.y);
}

float fbm(vec2 p){
  float value=0.0, amp=1.0, freq=waveFrequency;
  for(int i=0;i<4;i++){
    value += amp*abs(cnoise(p));
    p    *= freq;
    amp  *= waveAmplitude;
  }
  return value;
}

float pattern(vec2 p){
  vec2 p2 = p - time*waveSpeed;
  return fbm(p + fbm(p2));
}

const float bayer[64] = float[64](
   0.0/64.0,48.0/64.0,12.0/64.0,60.0/64.0, 3.0/64.0,51.0/64.0,15.0/64.0,63.0/64.0,
  32.0/64.0,16.0/64.0,44.0/64.0,28.0/64.0,35.0/64.0,19.0/64.0,47.0/64.0,31.0/64.0,
   8.0/64.0,56.0/64.0, 4.0/64.0,52.0/64.0,11.0/64.0,59.0/64.0, 7.0/64.0,55.0/64.0,
  40.0/64.0,24.0/64.0,36.0/64.0,20.0/64.0,43.0/64.0,27.0/64.0,39.0/64.0,23.0/64.0,
   2.0/64.0,50.0/64.0,14.0/64.0,62.0/64.0, 1.0/64.0,49.0/64.0,13.0/64.0,61.0/64.0,
  34.0/64.0,18.0/64.0,46.0/64.0,30.0/64.0,33.0/64.0,17.0/64.0,45.0/64.0,29.0/64.0,
  10.0/64.0,58.0/64.0, 6.0/64.0,54.0/64.0, 9.0/64.0,57.0/64.0, 5.0/64.0,53.0/64.0,
  42.0/64.0,26.0/64.0,38.0/64.0,22.0/64.0,41.0/64.0,25.0/64.0,37.0/64.0,21.0/64.0
);

vec3 dither(vec2 fragCoord, vec3 color){
  vec2 scaledCoord = floor(fragCoord / pixelSize);
  int x = int(mod(scaledCoord.x, 8.0));
  int y = int(mod(scaledCoord.y, 8.0));
  float threshold = bayer[y*8+x] - 0.25;
  float step = 1.0 / (colorNum - 1.0);
  color += threshold * step;
  color  = clamp(color - 0.2, 0.0, 1.0);
  return floor(color*(colorNum-1.0)+0.5)/(colorNum-1.0);
}

void main(){
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  uv -= 0.5;
  uv.x *= resolution.x / resolution.y;

  float f = pattern(uv);

  if(enableMouseInteraction == 1){
    vec2 mouseNDC = (mousePos / resolution - 0.5) * vec2(1.0, -1.0);
    mouseNDC.x *= resolution.x / resolution.y;
    float dist   = length(uv - mouseNDC);
    float effect = 1.0 - smoothstep(0.0, mouseRadius, dist);
    f -= 0.5 * effect;
  }

  vec3 col = mix(vec3(0.0), waveColor, f);
  col = dither(gl_FragCoord.xy, col);

  fragColor = vec4(col, 1.0);
}
`;

export interface DitherWallpaperProps {
  waveSpeed?: number;
  waveFrequency?: number;
  waveAmplitude?: number;
  waveColor?: [number, number, number];
  colorNum?: number;
  pixelSize?: number;
  disableAnimation?: boolean;
  paused?: boolean;
  enableMouseInteraction?: boolean;
  mouseRadius?: number;
}

export function DitherWallpaper({
  waveSpeed = 0.05,
  waveFrequency = 3,
  waveAmplitude = 0.3,
  waveColor = [0.28, 0.28, 0.28],
  colorNum = 4,
  pixelSize = 2,
  disableAnimation = false,
  paused = false,
  enableMouseInteraction = false,
  mouseRadius = 1,
}: DitherWallpaperProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef({
    waveSpeed,
    waveFrequency,
    waveAmplitude,
    waveColor,
    colorNum,
    pixelSize,
    disableAnimation,
    paused,
    enableMouseInteraction,
    mouseRadius,
  });

  propsRef.current = {
    waveSpeed,
    waveFrequency,
    waveAmplitude,
    waveColor,
    colorNum,
    pixelSize,
    disableAnimation,
    paused,
    enableMouseInteraction,
    mouseRadius,
  };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false });
    } catch {
      return;
    }

    renderer.setPixelRatio(1);
    renderer.setSize(host.clientWidth, host.clientHeight);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      resolution: { value: new THREE.Vector2(host.clientWidth, host.clientHeight) },
      time: { value: 0 },
      waveSpeed: { value: propsRef.current.waveSpeed },
      waveFrequency: { value: propsRef.current.waveFrequency },
      waveAmplitude: { value: propsRef.current.waveAmplitude },
      waveColor: { value: new THREE.Color(...propsRef.current.waveColor) },
      mousePos: { value: new THREE.Vector2(0, 0) },
      enableMouseInteraction: { value: propsRef.current.enableMouseInteraction ? 1 : 0 },
      mouseRadius: { value: propsRef.current.mouseRadius },
      colorNum: { value: propsRef.current.colorNum },
      pixelSize: { value: propsRef.current.pixelSize },
    };

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)
    );

    const material = new THREE.RawShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      glslVersion: THREE.GLSL3,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const clock = new THREE.Clock();
    let rafId = 0;

    const renderLoop = () => {
      rafId = requestAnimationFrame(renderLoop);
      const p = propsRef.current;
      if (p.paused) return;
      if (!p.disableAnimation) {
        uniforms.time.value = clock.getElapsedTime();
      }
      uniforms.waveSpeed.value = p.waveSpeed;
      uniforms.waveFrequency.value = p.waveFrequency;
      uniforms.waveAmplitude.value = p.waveAmplitude;
      uniforms.waveColor.value.set(...p.waveColor);
      uniforms.enableMouseInteraction.value = p.enableMouseInteraction ? 1 : 0;
      uniforms.mouseRadius.value = p.mouseRadius;
      uniforms.colorNum.value = p.colorNum;
      uniforms.pixelSize.value = p.pixelSize;
      renderer!.render(scene, camera);
    };
    renderLoop();

    const observer = new ResizeObserver(() => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      renderer!.setSize(w, h);
      uniforms.resolution.value.set(w, h);
    });
    observer.observe(host);

    const onMouseMove = (e: MouseEvent) => {
      if (!propsRef.current.enableMouseInteraction) return;
      const rect = host.getBoundingClientRect();
      uniforms.mousePos.value.set(e.clientX - rect.left, e.clientY - rect.top);
    };
    host.addEventListener("mousemove", onMouseMove);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      host.removeEventListener("mousemove", onMouseMove);
      if (host.contains(renderer!.domElement)) {
        host.removeChild(renderer!.domElement);
      }
      geometry.dispose();
      material.dispose();
      renderer!.dispose();
    };
  }, []);

  return <div ref={hostRef} className="dither-container" />;
}
