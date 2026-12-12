import { AdditiveBlending, Color, ShaderMaterial } from 'three';

// Soft round points of light whose size is given in world units, so they shrink with distance
// like everything else, and which fade out with the fog. Each point carries its own colour, size
// and strength. Points are sized in device pixels, so the material needs the height of the
// drawing buffer; the field of view comes from the projection, so speed widening it is free. A
// light right next to the camera would fill the screen, so no point grows past `largest`, a share
// of that height.
export const glowPoints = (fade: readonly [number, number], height: number, largest = 0.03) =>
  new ShaderMaterial({
    uniforms: {
      scale: { value: height / 2 },
      largest: { value: height * largest },
      fadeNear: { value: fade[0] },
      fadeFar: { value: fade[1] },
    },
    vertexShader: /* glsl */ `
      attribute float size;
      attribute float strength;
      attribute vec3 color;
      uniform float scale;
      uniform float largest;
      uniform float fadeNear;
      uniform float fadeFar;
      varying vec3 vColor;
      varying float vStrength;
      void main() {
        vec4 view = modelViewMatrix * vec4(position, 1.0);
        float depth = max(-view.z, 0.001);
        gl_Position = projectionMatrix * view;
        gl_PointSize = min(size * scale * projectionMatrix[1][1] / depth, largest);
        vStrength = strength * (1.0 - smoothstep(fadeNear, fadeFar, depth));
        vColor = color;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vStrength;
      void main() {
        vec2 offset = gl_PointCoord * 2.0 - 1.0;
        float reach = dot(offset, offset);
        if (reach > 1.0) discard;
        float light = exp(-reach * 7.0) + (1.0 - reach) * 0.25;
        gl_FragColor = vec4(vColor * light * vStrength, 1.0);
      }
    `,
    blending: AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });

// A flat disc of light that always faces the camera: the haze at the far end and the flash of
// the hit. Its colour and strength are uniforms the frame loop can change.
export const glowDisc = (color: string, strength: number) =>
  new ShaderMaterial({
    uniforms: {
      tint: { value: new Color(color) },
      strength: { value: strength },
    },
    vertexShader: /* glsl */ `
      varying vec2 vOffset;
      void main() {
        vOffset = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 tint;
      uniform float strength;
      varying vec2 vOffset;
      void main() {
        float reach = dot(vOffset, vOffset);
        if (reach > 1.0) discard;
        float light = exp(-reach * 5.0) + (1.0 - reach) * 0.15;
        gl_FragColor = vec4(tint * light * strength, 1.0);
      }
    `,
    blending: AdditiveBlending,
    transparent: true,
    depthWrite: false,
    fog: false,
  });
