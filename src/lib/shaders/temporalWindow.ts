/**
 * Temporal window shader — [ARTISTIC LICENSE].
 * A single fragment shader renders six stylized "states of the same room"
 * (construction / complete / occupied / empty / abandoned / destroyed)
 * selected by uStateId. Everything here is a hand-authored pattern, not a
 * simulation — it exists purely so "LOOKING THROUGH TIME" doesn't need
 * six separate image assets in an otherwise asset-free project.
 */
export const temporalWindowVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const temporalWindowFragment = /* glsl */ `
  uniform float uTime;
  uniform float uStateId;
  uniform float uOpacity;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453123);
  }

  float grid(vec2 uv, float cells) {
    vec2 g = abs(fract(uv * cells) - 0.5);
    float line = smoothstep(0.46, 0.5, max(g.x, g.y));
    return line;
  }

  void main() {
    vec2 uv = vUv;
    vec3 color = vec3(0.05, 0.06, 0.09);
    float alpha = 0.85;
    float vignette = smoothstep(0.9, 0.2, length(uv - 0.5));
    int state = int(uStateId + 0.5);

    if (state == 0) {
      // under construction: sparse blue wireframe grid
      float g = grid(uv, 6.0);
      color = mix(vec3(0.05, 0.07, 0.12), vec3(0.35, 0.55, 1.0), g);
    } else if (state == 1) {
      // complete: warm steady light
      color = mix(vec3(0.18, 0.13, 0.08), vec3(0.95, 0.78, 0.5), vignette);
    } else if (state == 2) {
      // occupied: warm room + a small moving presence
      color = mix(vec3(0.16, 0.12, 0.09), vec3(0.85, 0.68, 0.45), vignette);
      vec2 figurePos = vec2(0.5 + sin(uTime * 0.3) * 0.12, 0.32);
      float figure = smoothstep(0.09, 0.0, length((uv - figurePos) * vec2(1.0, 1.8)));
      color = mix(color, vec3(0.05, 0.04, 0.05), figure);
    } else if (state == 3) {
      // empty: flat cool grey
      color = mix(vec3(0.09, 0.1, 0.12), vec3(0.28, 0.3, 0.34), vignette * 0.6);
    } else if (state == 4) {
      // abandoned: desaturated, dust speckles
      color = mix(vec3(0.08, 0.07, 0.06), vec3(0.32, 0.28, 0.22), vignette * 0.5);
      float dust = step(0.985, hash(floor(uv * 140.0) + floor(uTime * 2.0)));
      color += dust * 0.4;
    } else {
      // destroyed: dark, jagged fracture lines
      color = vec3(0.05, 0.03, 0.03);
      float crack = 0.0;
      for (int i = 0; i < 3; i++) {
        float fi = float(i);
        float n = hash(floor(uv * (8.0 + fi * 6.0)) + fi);
        crack = max(crack, step(0.94, n));
      }
      color += crack * vec3(0.6, 0.2, 0.15);
      alpha = 0.9;
    }

    gl_FragColor = vec4(color, alpha * uOpacity);
  }
`;
