import {
  type BusNodes,
  type EqChain,
  type Graph,
  makeImpulse,
  roomSeconds,
  type SendNodes,
} from './engineParts';
import { bandType } from './eqmath';
import { type AudioSettings, SEND_COUNT } from './settings';

/** Builds the WebAudio node graph: three channel buses, two effect sends, the master EQ, compressor and analysers. */
export function buildAudioGraph(c: AudioContext, settings: AudioSettings): Graph {
  const g = (v = 1) => {
    const n = c.createGain();
    n.gain.value = v;
    return n;
  };
  const analyser = () => {
    const a = c.createAnalyser();
    a.fftSize = 512;
    return a;
  };
  const eqChain = (): EqChain => {
    const bands = Array.from({ length: settings.eq.length }, (_, i) => {
      const f = c.createBiquadFilter();
      f.type = bandType(i);
      return f;
    });
    for (let i = 1; i < bands.length; i++)
      (bands[i - 1] as BiquadFilterNode).connect(bands[i] as BiquadFilterNode);
    return {
      input: bands[0] as BiquadFilterNode,
      output: bands[bands.length - 1] as BiquadFilterNode,
      bands,
    };
  };
  const mix = g();
  const eq = eqChain();
  const main = g();
  const comp = c.createDynamicsCompressor();
  comp.threshold.value = -8;
  comp.knee.value = 8;
  comp.ratio.value = 6;
  const an = analyser();
  const spectrum = c.createAnalyser();
  spectrum.fftSize = 4096;
  spectrum.smoothingTimeConstant = 0.7;
  mix.connect(eq.input);
  eq.output.connect(main);
  main.connect(comp).connect(an);
  comp.connect(spectrum);
  comp.connect(c.destination);

  const send = (i: number): SendNodes => {
    const input = g();
    const reverbIn = g(0);
    const echoIn = g(0);
    const reverb = c.createConvolver();
    reverb.buffer = makeImpulse(c, roomSeconds(settings.sends[i]?.size ?? 0.4));
    const delay = c.createDelay(1.5);
    const fb = g(0.42);
    const damp = c.createBiquadFilter();
    damp.type = 'lowpass';
    damp.frequency.value = 3500;
    const fx = g();
    const sendEq = eqChain();
    const ret = g();
    input.connect(reverbIn).connect(reverb).connect(fx);
    input.connect(echoIn).connect(delay).connect(fx);
    delay.connect(damp).connect(fb).connect(delay);
    fx.connect(sendEq.input);
    sendEq.output.connect(ret).connect(mix);
    return {
      input,
      reverbIn,
      echoIn,
      reverb,
      delay,
      eq: sendEq,
      ret,
      irSize: settings.sends[i]?.size ?? 0.4,
    };
  };
  const sends = Array.from({ length: SEND_COUNT }, (_, i) => send(i));

  const bus = (): BusNodes => {
    const input = g();
    const duck = g();
    const level = g();
    const a = analyser();
    const toMain = g();
    input.connect(duck).connect(level);
    level.connect(a);
    level.connect(toMain).connect(mix);
    const gains = sends.map((sn) => {
      const sg = g(0);
      level.connect(sg).connect(sn.input);
      return sg;
    });
    return { input, duck, level, analyser: a, toMain, sends: gains };
  };
  return {
    buses: { sfx: bus(), music: bus(), narrator: bus() },
    sends,
    mix,
    eq,
    main,
    analyser: an,
    spectrum,
  };
}
