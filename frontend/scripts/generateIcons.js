#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { createCanvas } from "canvas";

// SVG content
const svgContent = fs.readFileSync(
  path.join(process.cwd(), "public/logo.svg"),
  "utf-8",
);

// Sizes to generate
const sizes = [16, 32, 64, 128, 180, 256, 512, 1024];
const publicDir = path.join(process.cwd(), "public");

// Create canvas and render SVG (simplified approach)
// Since we can't easily render SVG with canvas, we'll create the logo programmatically

function drawLogo(canvas, size) {
  const ctx = canvas.getContext("2d");
  const scale = size / 200;

  ctx.fillStyle = "#0a0a0a";
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.scale(scale, scale);

  // Device body
  ctx.strokeStyle = "#FFD700";
  ctx.lineWidth = 2.5;
  ctx.globalAlpha = 0.6;
  ctx.strokeRect(35, 45, 130, 110);
  ctx.globalAlpha = 1;

  // Top panel gradient
  const gradient = ctx.createLinearGradient(35, 45, 165, 45);
  gradient.addColorStop(0, "#C41E3A");
  gradient.addColorStop(0.5, "#FFD700");
  gradient.addColorStop(1, "#00D9FF");

  ctx.fillStyle = gradient;
  ctx.globalAlpha = 0.2;
  ctx.fillRect(35, 45, 130, 25);
  ctx.globalAlpha = 1;

  // MAI text
  ctx.fillStyle = "#FFD700";
  ctx.font = "bold 10px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("MAI", 100, 57.5);

  // Pad grid
  const pads = [
    { x: 62, y: 85, color: "#C41E3A", alpha: 0.8 },
    { x: 100, y: 85, color: "#FFD700", alpha: 0.7 },
    { x: 138, y: 85, color: "#00D9FF", alpha: 0.6 },
    { x: 62, y: 115, color: "#FF8C00", alpha: 0.9 },
    { x: 100, y: 115, color: "#FFD700", alpha: 0.8 },
    { x: 138, y: 115, color: "#00D9FF", alpha: 0.7 },
  ];

  pads.forEach((pad) => {
    ctx.fillStyle = pad.color;
    ctx.globalAlpha = pad.alpha;
    ctx.beginPath();
    ctx.arc(pad.x, pad.y, 8, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.globalAlpha = 1;
  ctx.restore();
}

// Generate PNGs
sizes.forEach((size) => {
  const canvas = createCanvas(size, size);
  drawLogo(canvas, size);

  const buffer = canvas.toBuffer("image/png");
  let filename;
  if (size === 1024) filename = "icon.png";
  else if (size === 180) filename = "favicon-180x180.png";
  else filename = `favicon-${size}x${size}.png`;
  const filepath = path.join(publicDir, filename);

  fs.writeFileSync(filepath, buffer);
  console.log(`Generated ${filename} (${size}x${size})`);
});

console.log("✓ All icons generated successfully");
