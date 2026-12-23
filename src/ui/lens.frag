precision highp float;

uniform sampler2D picture;
/** The centre of the lens in the picture, and how far its radius reaches there. */
uniform vec2 centre;
uniform vec2 reach;

/** From the centre of the lens: 1 is the rim, y points down. */
varying vec2 at;

const float MAGNIFY = 1.3;
const float BEND_FROM = 0.7;

void main() {
  // At the rim the picture is not magnified, so it meets its surroundings without a step.
  float bend = smoothstep(BEND_FROM, 1.0, length(at));
  gl_FragColor = texture2D(picture, centre + at * mix(1.0 / MAGNIFY, 1.0, bend) * reach);
}
