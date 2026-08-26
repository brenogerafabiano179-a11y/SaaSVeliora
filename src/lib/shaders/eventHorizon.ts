/**
 * Event horizon shell — [APPROXIMATION].
 * A perfectly black sphere with a thin Fresnel rim standing in for the
 * photon sphere's bright ring. Real photon-sphere brightness comes from
 * light orbiting the hole multiple times before escaping; here it's a
 * standard Fresnel term, chosen because it produces the same "bright
 * silhouette edge" read at a fraction of the cost.
 */
export const eventHorizonVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const eventHorizonFragment = /* glsl */ `
  uniform float uRimIntensity;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float fresnel = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewDir)), 0.0), 3.0);
    vec3 rim = vec3(0.75, 0.82, 1.0) * fresnel * uRimIntensity;
    gl_FragColor = vec4(rim, fresnel * 0.9 + 0.98);
  }
`;
