// One dot of the picture can become "not a number" or endlessly bright (strong sun on shiny glass, a corner without a direction).
// The glow blurs that one dot over half of the screen: a big black box in the air. So bad dots are repaired twice:
// where the materials paint them, and once more before the glow.
import * as THREE from 'three';
const BAD='any(equal(floatBitsToUint(Q)&uvec3(0x7f800000u),uvec3(0x7f800000u)))';// looks at the bits, a graphics driver can not remove this check
export const safeColour=()=>{const C=THREE.ShaderChunk;if(C.opaque_fragment.includes('safe.js'))return;C.opaque_fragment+=`
{/* safe.js */ highp vec3 q=gl_FragColor.rgb;if(${BAD.replace('Q','q')})q=vec3(.25);gl_FragColor.rgb=clamp(q,0.,400.);}`};
export const safeGlow=b=>{const m=b.materialHighPassFilter,a='vec4 texel = texture2D( tDiffuse, vUv );';if(!m.fragmentShader.includes(a))return console.warn('glow not repaired');
  m.fragmentShader=m.fragmentShader.replace(a,a+`{highp vec3 q=texel.rgb;if(${BAD.replace('Q','q')})q=vec3(0.);texel=vec4(clamp(q,0.,400.),1.);}`);m.needsUpdate=true};
safeColour();
