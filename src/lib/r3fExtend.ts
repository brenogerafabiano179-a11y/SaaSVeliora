import { extend } from "@react-three/fiber";
import { Line } from "three";

/**
 * R3F reserves the lowercase `<line>` JSX tag for the DOM/SVG element and
 * expects `<threeLine>` for THREE.Line instead — but only its initial
 * mount path falls back to stripping the "three" prefix automatically;
 * prop updates (`commitUpdate`) look the tag up in the catalogue as-is.
 * Registering it explicitly here (imported once, for its side effect)
 * keeps `<threeLine>` working across re-renders, not just on first mount.
 */
extend({ ThreeLine: Line });
