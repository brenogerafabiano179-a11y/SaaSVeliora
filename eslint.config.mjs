import nextConfig from "eslint-config-next/core-web-vitals";

const eslintConfig = [
  ...nextConfig,
  {
    ignores: [".next/**", "node_modules/**"],
  },
  {
    // The DIMENSION 04 experience (src/components/scene|tesseract|timeline|
    // blackhole|spacetime, src/lib/shaders) is react-three-fiber code:
    // mutating typed arrays / material uniforms inside useFrame and reading
    // refs synchronously are the documented, idiomatic way to drive a
    // WebGL scene at 60fps without funnelling every frame through React
    // state. The react-hooks "purity"/"immutability"/"refs" rules (aimed at
    // the React Compiler) flag exactly that pattern, so they're relaxed
    // for this slice of the codebase only.
    files: [
      "src/components/scene/**/*.{ts,tsx}",
      "src/components/tesseract/**/*.{ts,tsx}",
      "src/components/timeline/**/*.{ts,tsx}",
      "src/components/blackhole/**/*.{ts,tsx}",
      "src/components/spacetime/**/*.{ts,tsx}",
      "src/components/experience/**/*.{ts,tsx}",
      "src/lib/shaders/**/*.{ts,tsx}",
    ],
    rules: {
      "react-hooks/purity": "off",
      "react-hooks/immutability": "off",
      "react-hooks/refs": "off",
    },
  },
];

export default eslintConfig;
