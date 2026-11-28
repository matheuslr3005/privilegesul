import { AdditiveBlending, Color, ShaderMaterial } from 'three'

export const glowVert = /* glsl */ `
  attribute float aSeed;
  attribute vec3 aColor;
  uniform float uTime, uSize, uPixel, uDrift;
  varying float vA;
  varying vec3 vC;
  void main() {
    vec3 p = position;
    p.y += sin(uTime * .22 + aSeed * 40.) * .45 * uDrift;
    p.x += cos(uTime * .17 + aSeed * 31.) * .35 * uDrift;
    p.z += sin(uTime * .13 + aSeed * 17.) * .35 * uDrift;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixel * (.35 + aSeed) * (9. / -mv.z);
    vA = .25 + .75 * abs(sin(uTime * (.4 + aSeed) + aSeed * 60.));
    vC = aColor;
  }
`
export const glowFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity, uMix;
  varying float vA;
  varying vec3 vC;
  void main() {
    vec2 c = gl_PointCoord - .5;
    float d = length(c);
    float a = smoothstep(.5, .0, d);
    a *= a;
    vec3 col = mix(uColor, vC, uMix);
    gl_FragColor = vec4(col, a * vA * uOpacity);
  }
`

export const makeGlowMaterial = (size: number, drift = 1, mix = 0) =>
  new ShaderMaterial({
    vertexShader: glowVert,
    fragmentShader: glowFrag,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uSize: { value: size },
      uPixel: { value: 1 },
      uDrift: { value: drift },
      uOpacity: { value: 1 },
      uColor: { value: new Color('#ffffff') },
      uMix: { value: mix },
    },
  })
