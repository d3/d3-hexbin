import assert from "node:assert";
import {it} from "vitest";
import * as d3 from "../src/index.js";
import {assertPathEqual} from "./asserts.js";

it("d3.hexbin() has the expected defaults", () => {
  var b = d3.hexbin();
  assert.deepStrictEqual(b.extent(), [[0, 0], [1, 1]]);
  assert.deepStrictEqual(b.size(), [1, 1]);
  assert.strictEqual(b.x()([41, 42]), 41);
  assert.strictEqual(b.y()([41, 42]), 42);
  assert.strictEqual(b.radius(), 1);
});

it("hexbin(points) bins the specified points into hexagonal bins", () => {
  var bins = d3.hexbin()([
    [0, 0], [0, 1], [0, 2],
    [1, 0], [1, 1], [1, 2],
    [2, 0], [2, 1], [2, 2]
  ]);
  assert.deepStrictEqual(noxy(bins), [
    [[0, 0]],
    [[0, 1], [0, 2], [1, 1], [1, 2]],
    [[1, 0], [2, 0]],
    [[2, 1], [2, 2]]
  ]);
  assert.deepStrictEqual(xy(bins), [
    {x: 0, y: 0},
    {x: 0.8660254037844386, y: 1.5},
    {x: 1.7320508075688772, y: 0},
    {x: 2.598076211353316, y: 1.5}
  ]);
});

it("hexbin(points) assigns each point to the closest bin center", () => {
  var bins = d3.hexbin()([[0.1, 0.9], [2.5, 0.6]]);
  assert.deepStrictEqual(xy(bins), [
    {x: 0, y: 0},
    {x: 2.598076211353316, y: 1.5}
  ]);
});

it("hexbin(points) accepts iterators", () => {
  var bin = d3.hexbin(),
    a = [0, 0], b = [0, 1],
    bins = bin(new Set([
    a, b, [0, 2],
    [1, 0], [1, 1], [1, 2],
    [2, 0], [2, 1], [2, 2]
  ]));
  assert.deepStrictEqual(noxy(bins), [
    [[0, 0]],
    [[0, 1], [0, 2], [1, 1], [1, 2]],
    [[1, 0], [2, 0]],
    [[2, 1], [2, 2]]
  ]);
  bin.removeAll(new Set([a, b]));
  assert.deepStrictEqual(noxy(bins), [
    [[0, 2], [1, 1], [1, 2]],
    [[1, 0], [2, 0]],
    [[2, 1], [2, 2]]
  ]);
  bin.addAll(new Set([a, b]));
  assert.deepStrictEqual(noxy(bins), [
    [[0, 2], [1, 1], [1, 2], [0, 1]],
    [[1, 0], [2, 0]],
    [[2, 1], [2, 2]],
    [[0, 0]],
  ]);
});

it("hexbin(points) observes the current x- and y-accessors", () => {
  var x = function(d) { return d.x; },
      y = function(d) { return d.y; },
      bins = d3.hexbin().x(x).y(y)([
    {x: 0, y: 0}, {x: 0, y: 1}, {x: 0, y: 2},
    {x: 1, y: 0}, {x: 1, y: 1}, {x: 1, y: 2},
    {x: 2, y: 0}, {x: 2, y: 1}, {x: 2, y: 2}
  ]);
  assert.deepStrictEqual(noxy(bins), [
    [{x: 0, y: 0}],
    [{x: 0, y: 1}, {x: 0, y: 2}, {x: 1, y: 1}, {x: 1, y: 2}],
    [{x: 1, y: 0}, {x: 2, y: 0}],
    [{x: 2, y: 1}, {x: 2, y: 2}]
  ]);
  assert.deepStrictEqual(xy(bins), [
    {x: 0, y: 0},
    {x: 0.8660254037844386, y: 1.5},
    {x: 1.7320508075688772, y: 0},
    {x: 2.598076211353316, y: 1.5}
  ]);
});

it("hexbin(points) observes the current radius", () => {
  var bins = d3.hexbin().radius(2)([
    [0, 0], [0, 1], [0, 2],
    [1, 0], [1, 1], [1, 2],
    [2, 0], [2, 1], [2, 2]
  ]);
  assert.deepStrictEqual(noxy(bins), [
    [[0, 0], [0, 1], [1, 0], [1, 1]],
    [[0, 2], [1, 2], [2, 2]],
    [[2, 0], [2, 1]]
  ]);
  assert.deepStrictEqual(xy(bins), [
    {x: 0, y: 0},
    {x: 1.7320508075688772, y: 3},
    {x: 3.4641016151377544, y: 0}
  ]);
});

it("hexbin.size() gets or sets the extent", () => {
  var b = d3.hexbin().size([2, 3]);
  assert.deepStrictEqual(b.extent(), [[0, 0], [2, 3]]);
  b.extent([[1, 2], [4, 8]]);
  assert.deepStrictEqual(b.size(), [3, 6]);
});

it("hexbin.x(x) sets the x-coordinate accessor", () => {
  var x = function(d) { return d.x; },
      b = d3.hexbin().x(x),
      bins = b([{x: 1, 1: 2}]);
  assert.strictEqual(b.x(), x);
  assert.strictEqual(bins.length, 1);
  assert.strictEqual(bins[0].x, 0.8660254037844386);
  assert.strictEqual(bins[0].y, 1.5);
  assert.strictEqual(bins[0].length, 1);
  assert.deepStrictEqual(bins[0][0], {x: 1, 1: 2});
});

it("hexbin.y(y) sets the y-coordinate accessor", () => {
  var y = function(d) { return d.y; },
      b = d3.hexbin().y(y),
      bins = b([{0: 1, y: 2}]);
  assert.strictEqual(b.y(), y);
  assert.strictEqual(bins.length, 1);
  assert.strictEqual(bins[0].x, 0.8660254037844386);
  assert.strictEqual(bins[0].y, 1.5);
  assert.strictEqual(bins[0].length, 1);
  assert.deepStrictEqual(bins[0][0], {0: 1, y: 2});
});

it("hexbin.hexagon() returns the expected path", () => {
  assertPathEqual(d3.hexbin().hexagon(), "m0,-1l0.866025,0.500000l0,1l-0.866025,0.500000l-0.866025,-0.500000l0,-1z");
});

it("hexbin.hexagon() observes the current bin radius", () => {
  assertPathEqual(d3.hexbin().radius(2).hexagon(), "m0,-2l1.732051,1l0,2l-1.732051,1l-1.732051,-1l0,-2z");
  assertPathEqual(d3.hexbin().radius(4).hexagon(), "m0,-4l3.464102,2l0,4l-3.464102,2l-3.464102,-2l0,-4z");
});

it("hexbin.hexagon(radius) observes the specified radius", () => {
  assertPathEqual(d3.hexbin().hexagon(2), "m0,-2l1.732051,1l0,2l-1.732051,1l-1.732051,-1l0,-2z");
  assertPathEqual(d3.hexbin().hexagon(4), "m0,-4l3.464102,2l0,4l-3.464102,2l-3.464102,-2l0,-4z");
});

it("hexbin.hexagon(radius) uses the current bin radius if radius is null", () => {
  assertPathEqual(d3.hexbin().hexagon(null), "m0,-1l0.866025,0.500000l0,1l-0.866025,0.500000l-0.866025,-0.500000l0,-1z");
  assertPathEqual(d3.hexbin().hexagon(undefined), "m0,-1l0.866025,0.500000l0,1l-0.866025,0.500000l-0.866025,-0.500000l0,-1z");
});

it("hexbin.centers() returns an array of bin centers", () => {
  assert.deepStrictEqual(d3.hexbin().centers(), [
    [0, 0],
    [1.7320508075688772, 0],
    [0.8660254037844386, 1.5]
  ]);
});

it("hexbin.centers() observes the current bin radius", () => {
  assert.deepStrictEqual(d3.hexbin().radius(0.5).centers(), [
    [0, 0],
    [0.8660254037844386, 0],
    [0.4330127018922193, 0.75],
    [1.299038105676658, 0.75]
  ]);
});

it("hexbin.centers() observes the current extent", () => {
  assert.deepStrictEqual(d3.hexbin().radius(0.5).extent([[-1.1, -1.1], [1.1, 1.1]]).centers(), [ [ -1.7320508075688772, -1.5 ], [ -0.8660254037844386, -1.5 ], [ 0, -1.5 ], [ 0.8660254037844386, -1.5 ], [ -1.299038105676658, -0.75 ], [ -0.4330127018922194, -0.75 ], [ 0.4330127018922192, -0.75 ], [ 1.2990381056766578, -0.75 ], [ -1.7320508075688772, 0 ], [ -0.8660254037844386, 0 ], [ 0, 0 ], [ 0.8660254037844386, 0 ], [ -1.299038105676658, 0.75 ], [ -0.4330127018922194, 0.75 ], [ 0.4330127018922192, 0.75 ], [ 1.2990381056766578, 0.75 ], [ -1.7320508075688772, 1.5 ], [ -0.8660254037844386, 1.5 ], [ 0, 1.5 ], [ 0.8660254037844386, 1.5 ] ]);
});

it("hexbin.mesh() returns the expected path", () => {
  assertPathEqual(d3.hexbin().mesh(), "M0,0m0,-1l0.866025,0.500000l0,1l-0.866025,0.500000M1.732051,0m0,-1l0.866025,0.500000l0,1l-0.866025,0.500000M0.866025,1.500000m0,-1l0.866025,0.500000l0,1l-0.866025,0.500000");
});

it("hexbin.mesh() observes the bin radius", () => {
  assertPathEqual(d3.hexbin().radius(0.5).mesh(), "M0,0m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000M0.866025,0m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000M0.433013,0.750000m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000M1.299038,0.750000m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000");
});

it("hexbin.mesh() observes the extent", () => {
  assertPathEqual(d3.hexbin().radius(0.5).extent([[-1.1, -1.1], [1.1, 1.1]]).mesh(), "M-1.732051,-1.500000m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000M-0.866025,-1.500000m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000M0,-1.500000m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000M0.866025,-1.500000m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000M-1.299038,-0.750000m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000M-0.433013,-0.750000m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000M0.433013,-0.750000m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000M1.299038,-0.750000m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000M-1.732051,0m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000M-0.866025,0m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000M0,0m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000M0.866025,0m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000M-1.299038,0.750000m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000M-0.433013,0.750000m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000M0.433013,0.750000m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000M1.299038,0.750000m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000M-1.732051,1.500000m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000M-0.866025,1.500000m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000M0,1.500000m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000M0.866025,1.500000m0,-0.500000l0.433013,0.250000l0,0.500000l-0.433013,0.250000");
});

it("hexbin.add() adds a point", () => {
  var bins = d3.hexbin().add([0,0]).addAll([[0.1,0.1], [10,10]]).add([2,2])(),
    expected = [[[0,0],[0.1,0.1]],[[10,10]],[[2,2]]];
  assert.strictEqual(JSON.stringify(bins), JSON.stringify(expected));
});

it("hexbin.remove() removes a point", () => {
  var points = [[0,0], [1,1], [2,2]];
  var hexbin = d3.hexbin(),
    expected = [ [[0,0]], [[2,2]] ];
  hexbin(points);
  hexbin.remove(points[1]);
  assert.strictEqual(JSON.stringify(hexbin()), JSON.stringify(expected));
});

it("hexbin.remove() doesn't remove a point that isn't there", () => {
  var points = [[0,0], [1,1], [2,2]];
  var hexbin = d3.hexbin(),
    expected = [ [[0,0]], [[1,1]] ];
  hexbin(points.slice(0,2));
  hexbin.remove(points[2]);
  assert.strictEqual(JSON.stringify(hexbin()), JSON.stringify(expected));
});

it("hexbin.removeAll() removes several points (method 1)", () => {
  var points = [[0,0], [1,1], [2,2]];
  var hexbin = d3.hexbin(),
    expected = [[[2,2]]];
  hexbin(points);
  hexbin.removeAll(points.slice(0,2));
  assert.strictEqual(JSON.stringify(hexbin()), JSON.stringify(expected));
});

it("hexbin.removeAll() removes several points (method 2)", () => {
  var points = [[0,0], [1,1], [2,2]];
  var hexbin = d3.hexbin().addAll(points).removeAll(points.slice(0,2)),
    expected = [[[2,2]]];
  assert.strictEqual(JSON.stringify(hexbin()), JSON.stringify(expected));
  hexbin = d3.hexbin();
  hexbin(points)
  hexbin.removeAll(points.slice(0,2));
  assert.strictEqual(JSON.stringify(hexbin()), JSON.stringify(expected));
});

it("hexbin.angle(…) returns the expected centers", () => {
  assert.deepStrictEqual(d3.hexbin().radius(0.5).extent([[-1.1, -1.1], [1.1, 1.1]]).angle(90).centers().map(function(c) {
    return c.map(function(p) { return +p.toFixed(4); })
  }), [ [ -1.5, 1.7321 ], [ -1.5, 0.866 ], [ -1.5, -0 ], [ -1.5, -0.866 ], [ -0.75, 1.299 ], [ -0.75, 0.433 ], [ -0.75, -0.433 ], [ -0.75, -1.299 ], [ -0, 1.7321 ], [ -0, 0.866 ], [ 0, 0 ], [ 0, -0.866 ], [ 0.75, 1.299 ], [ 0.75, 0.433 ], [ 0.75, -0.433 ], [ 0.75, -1.299 ], [ 1.5, 1.7321 ], [ 1.5, 0.866 ], [ 1.5, 0 ], [ 1.5, -0.866 ] ]);
  assert.deepStrictEqual(d3.hexbin().radius(0.5).extent([[-1.1, -1.1], [1.1, 1.1]]).angle(45).centers().map(function(c) {
    return c.map(function(p) { return +p.toFixed(4); })
  }), [ [ -1.8972, -1.2848 ], [ -1.673, -0.4483 ], [ -1.0607, -1.0607 ], [ -0.4483, -1.673 ], [ -1.4489, 0.3882 ], [ -0.8365, -0.2241 ], [ -0.2241, -0.8365 ], [ 0.3882, -1.4489 ], [ -1.2247, 1.2247 ], [ -0.6124, 0.6124 ], [ 0, 0 ], [ 0.6124, -0.6124 ], [ 1.2247, -1.2247 ], [ -0.3882, 1.4489 ], [ 0.2241, 0.8365 ], [ 0.8365, 0.2241 ], [ 1.4489, -0.3882 ], [ 0.4483, 1.673 ], [ 1.0607, 1.0607 ], [ 1.673, 0.4483 ] ]);
});

function noxy(bins) {
  return bins.map(function(bin) {
    return bin.slice();
  });
}

function xy(bins) {
  return bins.map(function(bin) {
    return {x: bin.x, y: bin.y};
  });
}
