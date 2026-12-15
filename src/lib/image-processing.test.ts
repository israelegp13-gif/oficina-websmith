import { describe, expect, it } from "vitest";
import { calculateCropRectangle } from "./image-processing";

describe("image crop geometry", () => {
  it("crops a wide image to a square and moves the crop horizontally", () => {
    const left = calculateCropRectangle(1600, 900, 1, 0, 50);
    const right = calculateCropRectangle(1600, 900, 1, 100, 50);

    expect(left).toEqual({ x: 0, y: 0, width: 900, height: 900 });
    expect(right).toEqual({ x: 700, y: 0, width: 900, height: 900 });
  });

  it("crops a tall image to 16:9 and moves the crop vertically", () => {
    const top = calculateCropRectangle(900, 1600, 16 / 9, 50, 0);
    const bottom = calculateCropRectangle(900, 1600, 16 / 9, 50, 100);

    expect(top.x).toBe(0);
    expect(top.y).toBe(0);
    expect(top.width).toBe(900);
    expect(top.height).toBeCloseTo(506.25);
    expect(bottom.y).toBeCloseTo(1093.75);
  });

  it("clamps crop positions and rejects invalid dimensions", () => {
    expect(calculateCropRectangle(100, 100, 1, -50, 150)).toEqual({
      x: 0,
      y: 0,
      width: 100,
      height: 100,
    });
    expect(() => calculateCropRectangle(0, 100, 1)).toThrow("Dimensões de imagem inválidas.");
  });
});
