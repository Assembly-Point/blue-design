/**
 * Effects.tsx: the optional post-processing chain that makes 3D scenes look finished.
 *
 * Where it lives: packages/three, rendered inside Scene.tsx when the quality tier asks for it.
 * A 3D scene first draws plain; on the higher tiers this file wraps it in an EffectComposer.
 *
 * What it gives you: Effects runs, in order, a render pass, GTAO (soft ambient occlusion in the
 * corners), an UnrealBloom glow, SMAA anti-aliasing and an OutputPass that applies ACES tone
 * mapping. The exposure prop sets the brightness. needsComposer(q) tells Scene whether the
 * chain is worth building for a given quality, so low tiers skip it entirely.
 *
 * Worth knowing: SMAA is required when the AO chain is on, because the composer draws without
 * the hardware multisampling.
 */
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { ACESFilmicToneMapping, SRGBColorSpace, Vector2 } from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import type { QualitySettings } from './quality';

/** True when the tier asks for any post effect, so the composer is worth its cost. */
export function needsComposer(q: QualitySettings): boolean {
  return q.ao || q.aa === 'smaa' || q.bloom;
}

/**
 * Post chain on three's own passes (no extra dependency): render, GTAO ambient occlusion, bloom,
 * output (ACES tone mapping + sRGB), then SMAA. Mount only when `needsComposer`. Takes over the render loop.
 */
export function Effects({ quality, exposure }: { quality: QualitySettings; exposure: number }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);

  const { composer, ao, smaa } = useMemo(() => {
    gl.toneMapping = ACESFilmicToneMapping;
    gl.outputColorSpace = SRGBColorSpace;
    const c = new EffectComposer(gl);
    c.addPass(new RenderPass(scene, camera));
    let aoPass: GTAOPass | null = null;
    if (quality.ao) {
      aoPass = new GTAOPass(scene, camera, 512, 512);
      aoPass.updateGtaoMaterial({
        radius: 0.6,
        distanceExponent: 1.5,
        thickness: 1.2,
        scale: 1.2,
        samples: quality.aoSamples,
        screenSpaceRadius: false,
      });
      aoPass.blendIntensity = 1;
      c.addPass(aoPass);
    }
    if (quality.bloom) c.addPass(new UnrealBloomPass(new Vector2(512, 512), 0.22, 0.6, 1.0));
    c.addPass(new OutputPass());
    let smaaPass: SMAAPass | null = null;
    if (quality.aa === 'smaa') {
      smaaPass = new SMAAPass();
      c.addPass(smaaPass);
    }
    return { composer: c, ao: aoPass, smaa: smaaPass };
  }, [gl, scene, camera, quality.ao, quality.aoSamples, quality.bloom, quality.aa]);

  useEffect(() => {
    gl.toneMappingExposure = exposure;
  }, [gl, exposure]);

  useEffect(() => {
    composer.setPixelRatio(gl.getPixelRatio());
    composer.setSize(size.width, size.height);
    ao?.setSize(size.width * gl.getPixelRatio(), size.height * gl.getPixelRatio());
    void smaa;
  }, [composer, ao, smaa, gl, size.width, size.height]);

  useEffect(
    () => () => {
      composer.dispose();
      ao?.dispose();
    },
    [composer, ao],
  );

  // Priority 1 turns off R3F's own render so the composer is the only one drawing.
  useFrame((_, dt) => composer.render(dt), 1);
  return null;
}
