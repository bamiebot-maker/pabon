import * as THREE from 'three';

const textureCache = new Map<string, THREE.CanvasTexture>();

function createCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

export function getProceduralTexture(
  kind: 'wood' | 'carbon' | 'solar' | 'brushed' | 'concrete'
): THREE.CanvasTexture {
  const cached = textureCache.get(kind);
  if (cached) return cached;

  const [canvas, ctx] = createCanvas(256);

  if (kind === 'wood') {
    ctx.fillStyle = '#c89b6e';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 3) {
      const alpha = 0.08 + Math.sin(y * 0.14) * 0.06;
      ctx.fillStyle = `rgba(62, 34, 14, ${alpha.toFixed(3)})`;
      ctx.fillRect(0, y, 256, 2);
    }
    for (let i = 0; i < 40; i++) {
      ctx.strokeStyle = 'rgba(72, 40, 18, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const y0 = (i * 7) % 256;
      ctx.moveTo(0, y0);
      ctx.bezierCurveTo(85, y0 + Math.sin(i) * 8, 170, y0 - Math.cos(i) * 8, 256, y0);
      ctx.stroke();
    }
  } else if (kind === 'carbon') {
    ctx.fillStyle = '#181e29';
    ctx.fillRect(0, 0, 256, 256);
    const step = 16;
    for (let y = 0; y < 256; y += step) {
      for (let x = 0; x < 256; x += step) {
        const even = ((x + y) / step) % 2 === 0;
        ctx.fillStyle = even ? '#263042' : '#121722';
        ctx.fillRect(x, y, step - 1, step - 1);
        ctx.fillStyle = even ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.18)';
        ctx.fillRect(x, y, step / 2, step / 2);
      }
    }
  } else if (kind === 'solar') {
    ctx.fillStyle = '#0f275c';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(147, 197, 253, 0.55)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= 256; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
    for (let y = 0; y <= 256; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1;
    for (let y = 16; y < 256; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
  } else if (kind === 'brushed') {
    ctx.fillStyle = '#d4dae3';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const shade = 200 + Math.floor(Math.sin(y * 1.7) * 14 + ((y * 37) % 15));
      ctx.fillStyle = `rgb(${shade},${shade},${shade + 4})`;
      ctx.fillRect(0, y, 256, 1);
    }
  } else {
    // concrete
    ctx.fillStyle = '#9aa4b2';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1800; i++) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      const v = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.09)';
      ctx.fillStyle = v;
      ctx.fillRect(x, y, 2, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(kind, tex);
  return tex;
}
