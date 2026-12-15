import { useThree } from '@react-three/fiber';
import { Effect, Pass, type EffectComposer } from 'postprocessing';
import { useEffect, useEffectEvent, type RefObject } from 'react';
import {
  BufferAttribute,
  BufferGeometry,
  Material,
  Mesh,
  OrthographicCamera,
  Scene,
  WebGLRenderTarget as RenderTarget,
  type Camera,
  type Object3D,
  type WebGLRenderer,
  type WebGLRenderTarget,
} from 'three';

type WarmupProps = {
  // The composer of the scene, when it has one: its passes have shaders of their own to prepare.
  composer?: RefObject<EffectComposer | null>;
  onReady: () => void;
};

// The longest the scene waits for the shaders: a graphics card that never answers must not keep
// the scene from drawing.
const patience = 4000;

const nextTurn = () =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve, 0);
  });

// Draws each part of the scene once, in a turn of its own and into a buffer of a single pixel. The
// first draw of a part sends its geometry to the card and sets its programs up, which is most of
// what the first frame costs; done here, the first frame that shows is a light one.
const prime = async (gl: WebGLRenderer, scene: Scene, camera: Camera, keepGoing: () => boolean) => {
  const pixel = new RenderTarget(1, 1);
  for (const part of [...scene.children]) {
    if (!keepGoing()) break;
    const seen: [Object3D, boolean][] = [];
    for (const other of scene.children) {
      seen.push([other, other.visible]);
      other.visible = other === part;
    }
    // The parts that wait out of sight until the first frame are drawn too, to be ready for it.
    part.traverse((object) => {
      seen.push([object, object.visible]);
      object.visible = true;
    });

    const previous = gl.getRenderTarget();
    gl.setRenderTarget(pixel);
    gl.render(scene, camera);
    gl.setRenderTarget(previous);
    for (const [object, visible] of seen.reverse()) object.visible = visible;
    await nextTurn();
  }
  pixel.dispose();
};

const isMaterial = (value: unknown): value is Material => value instanceof Material;

// Every material of a pass or an effect, however deep it keeps them: the blur of a bloom, for one,
// holds its own passes.
const materialsOf = (node: unknown, found: Set<Material>, seen: Set<unknown>) => {
  if (typeof node !== 'object' || node === null || seen.has(node)) return found;
  seen.add(node);

  if (isMaterial(node)) {
    found.add(node);
  } else if (Array.isArray(node)) {
    for (const item of node as unknown[]) materialsOf(item, found, seen);
  } else if (node instanceof Pass || node instanceof Effect) {
    if (node instanceof Pass) materialsOf(node.fullscreenMaterial, found, seen);
    for (const value of Object.values(node)) materialsOf(value, found, seen);
  }
  return found;
};

// Builds the shaders of the scene, and of its post-processing, in the background of the graphics
// card, and tells when they are ready. Left to the first frame, each one stops the page until the
// card has built it, and together they freeze it for a third of a second. Until it reports, the
// scene should draw nothing.
export const Warmup = ({ composer, onReady }: WarmupProps) => {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const ready = useEffectEvent(onReady);

  useEffect(() => {
    let alive = true;
    let timer = 0;
    const stop = window.setTimeout(() => {
      if (alive) ready();
    }, patience);

    const compile = (inner: EffectComposer | null) => {
      const previous = gl.getRenderTarget();
      // A program depends on where it draws: to the screen, or to one of the buffers of the composer.
      const buffer: WebGLRenderTarget | null = inner?.inputBuffer ?? null;
      const jobs: Promise<unknown>[] = [];
      const compileInto = (root: Scene, from: Camera, target: WebGLRenderTarget | null) => {
        gl.setRenderTarget(target);
        jobs.push(gl.compileAsync(root, from));
      };

      compileInto(scene, camera, buffer);
      // The passes draw one big triangle with a position and a uv and nothing else, and the program
      // changes with the attributes of what it draws.
      const screen = new BufferGeometry();
      screen.setAttribute(
        'position',
        new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
      );
      screen.setAttribute('uv', new BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
      if (inner) {
        const stand = new Scene();
        for (const material of materialsOf(inner.passes, new Set(), new Set())) {
          const mesh = new Mesh(screen, material);
          mesh.frustumCulled = false;
          stand.add(mesh);
        }
        // The passes draw their screen with a camera of their own, and the program depends on it.
        const flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
        compileInto(stand, flat, null);
        compileInto(stand, flat, buffer);
      }
      gl.setRenderTarget(previous);

      return Promise.all(jobs).finally(() => {
        screen.dispose();
      });
    };

    const attempt = () => {
      if (!alive) return;
      const inner = composer ? composer.current : null;
      // The composer is ready once its own pass and the one with the effects are in.
      if (composer && (!inner || inner.passes.length < 2)) {
        timer = window.setTimeout(attempt, 30);
        return;
      }
      const done = () => {
        if (alive) ready();
      };
      // Without a composer the scene draws to the screen itself, and its programs are not the ones
      // a buffer of a single pixel would set up.
      compile(inner)
        .then(() => (inner ? prime(gl, scene, camera, () => alive) : undefined))
        .then(done, done);
    };
    attempt();

    return () => {
      alive = false;
      window.clearTimeout(timer);
      window.clearTimeout(stop);
    };
  }, [gl, scene, camera, composer]);

  return null;
};
