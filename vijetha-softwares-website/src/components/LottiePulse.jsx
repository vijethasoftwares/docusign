import React from 'react';
import { useLottie } from 'lottie-react';

// Clean, self-contained Lottie JSON animation (tech orbit & pulse)
const TECH_PULSE_ANIMATION = {
  v: '5.7.4',
  fr: 60,
  ip: 0,
  op: 120,
  w: 120,
  h: 120,
  nm: 'TechPulse',
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: 'OuterRing',
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 1, k: [{ t: 0, s: [0] }, { t: 120, s: [360] }] },
        p: { a: 0, k: [60, 60, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: 'el',
          p: { a: 0, k: [0, 0] },
          s: { a: 0, k: [88, 88] },
        },
        {
          ty: 'st',
          c: { a: 0, k: [0.22, 0.74, 0.97, 1] },
          o: { a: 0, k: 85 },
          w: { a: 0, k: 3 },
          d: [{ n: 'd', nm: 'dash', v: { a: 0, k: 14 } }, { n: 'g', nm: 'gap', v: { a: 0, k: 10 } }],
        },
      ],
      ip: 0,
      op: 120,
      st: 0,
    },
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: 'InnerPulse',
      sr: 1,
      ks: {
        o: { a: 1, k: [{ t: 0, s: [90] }, { t: 60, s: [35] }, { t: 120, s: [90] }] },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [60, 60, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [85, 85, 100] },
            { t: 60, s: [112, 112, 100] },
            { t: 120, s: [85, 85, 100] },
          ],
        },
      },
      shapes: [
        {
          ty: 'el',
          p: { a: 0, k: [0, 0] },
          s: { a: 0, k: [42, 42] },
        },
        {
          ty: 'fl',
          c: { a: 0, k: [0.87, 0.72, 0.28, 1] },
          o: { a: 0, k: 35 },
        },
        {
          ty: 'st',
          c: { a: 0, k: [0.87, 0.72, 0.28, 1] },
          o: { a: 0, k: 100 },
          w: { a: 0, k: 2.5 },
        },
      ],
      ip: 0,
      op: 120,
      st: 0,
    },
  ],
};

export default function LottiePulse({ size = 56 }) {
  const { View } = useLottie({
    animationData: TECH_PULSE_ANIMATION,
    loop: true,
    autoplay: true,
  });

  return <div style={{ width: size, height: size, flexShrink: 0 }}>{View}</div>;
}
