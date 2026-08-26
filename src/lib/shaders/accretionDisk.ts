/**
 * Accretion disk shader — [ARTISTIC LICENSE with one grounded touch].
 *
 * The swirl speed increases toward the inner edge following an
 * approximate Keplerian relationship (closer orbits are faster — real
 * accretion disks do rotate differentially like this), which is the one
 * piece of real astrophysical intuition baked in. Everything else — the
 * noise-driven turbulence, the exact color ramp, the Doppler brightening
 * on the approaching side — is a plausible-looking approximation, not a
 * radiative-transfer simulation.
 */
export const accretionDiskVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const accretionDiskFragment = /* glsl */ `
  uniform float uTime;
  uniform float uInnerRadius;
  uniform float uOuterRadius;
  uniform float uIntensity;
  varying vec2 vUv;

  // Cheap hash-based value noise, no texture lookups needed.
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }

  void main() {
    vec2 centered = vUv - 0.5;
    float radius = length(centered) * 2.0;
    float angle = atan(centered.y, centered.x);

    float t = smoothstep(0.0, 1.0, (radius - uInnerRadius) / max(0.0001, (uOuterRadius - uInnerRadius)));
    if (radius < uInnerRadius || radius > uOuterRadius) discard;

    // Approximate Keplerian differential rotation: inner rings sweep faster.
    float angularSpeed = 1.6 / pow(max(radius, 0.08), 1.5);
    float swirl = angle + uTime * angularSpeed * 0.15;

    float n = noise(vec2(swirl * 2.2, radius * 9.0 - uTime * 0.05));
    n += 0.5 * noise(vec2(swirl * 5.0, radius * 20.0 - uTime * 0.1));

    // Doppler-ish brightening: the approaching side (rough cosine of angle) reads hotter.
    float doppler = 0.55 + 0.45 * cos(swirl);

    vec3 hot = vec3(1.0, 0.96, 0.9);
    vec3 mid = vec3(1.0, 0.62, 0.28);
    vec3 cool = vec3(0.55, 0.12, 0.35);
    vec3 color = mix(hot, mid, t);
    color = mix(color, cool, smoothstep(0.55, 1.0, t));
    color *= (0.6 + n * 0.8) * doppler;

    float edgeFade = smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.85, t);
    float alpha = edgeFade * uIntensity * (0.55 + n * 0.5);

    gl_FragColor = vec4(color * uIntensity, alpha);
  }
`;
