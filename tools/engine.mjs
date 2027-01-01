// Rebuild the offline Three.js subset after changing the named exports.
import { build } from "esbuild";
await build({
  stdin: {
    contents:
      'export { BackSide, BoxGeometry, BufferGeometry, CanvasTexture, CircleGeometry, Color, DirectionalLight, DoubleSide, Float32BufferAttribute, Fog, Group, HemisphereLight, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, OrthographicCamera, PCFSoftShadowMap, PerspectiveCamera, Plane, PlaneGeometry, Raycaster, SRGBColorSpace, Scene, ShadowMaterial, SphereGeometry, Texture, Vector2, Vector3, WebGLRenderer, DepthTexture, ShaderMaterial, WebGLRenderTarget, HalfFloatType, UnsignedByteType, LinearFilter, NoBlending, PointLight, LinearMipmapLinearFilter, Vector4 } from "three"',
    resolveDir: process.cwd(),
  },
  globalName: "THREE",
  format: "iife",
  bundle: true,
  minify: true,
  outfile: "three.js",
});
