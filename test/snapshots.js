import {createCanvas} from "canvas";
import * as d3 from "../src/index.js";

const width = 960;
const height = 500;

export async function hexagons() {
  const canvas = createCanvas(width, height);
  const context = canvas.getContext("2d");
  const hexbin = d3.hexbin().radius(15).context(context).size([width, height]);
  const data = Array.from({length: 1000}, (_, i) => [
    width * (i * 96.367866757 % 1),
    Math.floor(i * 96.367866757) % height
  ]);
  const bins = hexbin(data);
  context.fillStyle = "#fff";
  context.fillRect(0, 0, width, height);
  context.beginPath();
  hexbin.mesh();
  context.stroke();
  context.fillStyle = "#ddd";
  context.beginPath();
  for (const bin of bins) hexbin.hexagon(6 * Math.sqrt(bin.length), [bin.x, bin.y]);
  context.fill();
  return canvas;
}
