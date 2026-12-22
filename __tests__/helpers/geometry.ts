import { afterAll, beforeAll } from "vitest";

// jsdom has no geometry of paths: every SVG element gets a straight one, ten units long.
const pathGeometry = {
  getTotalLength: () => 10,
  getBBox: () => new DOMRect(0, 0, 10, 10),
  getPointAtLength: (length: number) => ({ x: length, y: length }),
};

/** Gives every SVG element the same straight path while the tests of the calling file run. */
export function fakePathGeometry() {
  beforeAll(() => {
    Object.assign(SVGElement.prototype, pathGeometry);
  });

  afterAll(() => {
    for (const name of Object.keys(pathGeometry)) Reflect.deleteProperty(SVGElement.prototype, name);
  });
}
