// Clear the white studio backdrop connected to the image boundary. Enclosed
// whites, such as light lettering and photo highlights, belong to the artwork.
export function clearStudioBackground(
  pixels: Uint8Array,
  width: number,
  height: number,
) {
  const pending = new Uint32Array(width * height);
  let read = 0;
  let written = 0;

  function mark(pixel: number) {
    const offset = pixel * 4;
    if (pixels[offset + 3] === 0) return;
    const darkest = Math.min(
      pixels[offset],
      pixels[offset + 1],
      pixels[offset + 2],
    );
    if (darkest < 245) return;

    pixels[offset + 3] = 0;
    pending[written++] = pixel;
  }

  for (let x = 0; x < width; x++) {
    mark(x);
    mark((height - 1) * width + x);
  }
  for (let y = 1; y < height - 1; y++) {
    mark(y * width);
    mark(y * width + width - 1);
  }

  while (read < written) {
    const pixel = pending[read++];
    const x = pixel % width;
    if (x > 0) mark(pixel - 1);
    if (x < width - 1) mark(pixel + 1);
    if (pixel >= width) mark(pixel - width);
    if (pixel < (height - 1) * width) mark(pixel + width);
  }
}
