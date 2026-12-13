// Drawing one fish, in whatever species colours config.js invented.
// Used for the hooked fish, the catch card, the log and the shadows.
export function drawFish(ctx, species, x, y, size, dir, opts) {
  const o = opts || {};
  const len = (species.long ? 118 : species.eel ? 128 : species.ray ? 104 : 88) * size;
  const hgt = (species.ray ? 30 : species.eel ? 22 : 38) * size;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir || 1, 1);
  if (o.angle) ctx.rotate(o.angle);
  if (species.glow && !o.silhouette) {
    ctx.shadowColor = species.glow;
    ctx.shadowBlur = 18 * size;
  }
  const body = o.silhouette ? 'rgba(10,34,52,0.55)' : species.body;
  const fin = o.silhouette ? 'rgba(10,34,52,0.55)' : species.fin;
  const belly = o.silhouette ? body : species.belly;

  // Tail, wagging with the swim phase.
  const wag = Math.sin((o.phase || 0) * 7) * 0.28;
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.72, -hgt * (0.75 + wag), -len * 0.78, -hgt * 0.95 + wag * hgt);
  ctx.quadraticCurveTo(-len * 0.62, 0, -len * 0.78, hgt * 0.95 + wag * hgt);
  ctx.quadraticCurveTo(-len * 0.72, hgt * (0.75 - wag), -len * 0.42, 0);
  ctx.fill();

  // Body: a teardrop, nose to the right.
  const grad = ctx.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  grad.addColorStop(0, body);
  grad.addColorStop(0.62, body);
  grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.quadraticCurveTo(len * 0.28, -hgt * 0.58, -len * 0.08, -hgt * 0.5);
  ctx.quadraticCurveTo(-len * 0.44, -hgt * 0.34, -len * 0.48, 0);
  ctx.quadraticCurveTo(-len * 0.44, hgt * 0.34, -len * 0.08, hgt * 0.5);
  ctx.quadraticCurveTo(len * 0.28, hgt * 0.58, len * 0.5, 0);
  ctx.fill();

  if (!o.silhouette) {
    ctx.save();
    ctx.clip();
    if (species.stripes) {
      ctx.fillStyle = 'rgba(160,84,20,0.5)';
      for (let i = 0; i < 4; i++) ctx.fillRect(-len * 0.3 + i * len * 0.18, -hgt / 2, len * 0.07, hgt);
    }
    if (species.spots) {
      ctx.fillStyle = 'rgba(30,80,105,0.55)';
      const spots = [[-0.3, -0.2], [-0.12, 0.12], [0.05, -0.28], [0.2, 0.05], [-0.2, 0.3], [0.32, -0.15]];
      for (const [sx, sy] of spots) { ctx.beginPath(); ctx.arc(sx * len, sy * hgt, 3.4 * size, 0, 7); ctx.fill(); }
    }
    if (species.patches) {
      ctx.fillStyle = 'rgba(255,244,230,0.75)';
      const patches = [[-0.25, -0.15, 0.16], [0.08, 0.18, 0.2], [0.3, -0.2, 0.12]];
      for (const [px, py, pr] of patches) { ctx.beginPath(); ctx.ellipse(px * len, py * hgt, pr * len, pr * hgt * 0.8, 0.4, 0, 7); ctx.fill(); }
    }
    if (species.plates) {
      ctx.strokeStyle = 'rgba(220,232,245,0.65)'; ctx.lineWidth = 2 * size;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(-len * 0.32 + i * len * 0.16, 0, hgt * 0.42, -1.1, 1.1);
        ctx.stroke();
      }
    }
    // Gill curve.
    ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 2 * size;
    ctx.beginPath(); ctx.arc(len * 0.22, 0, hgt * 0.4, -1.2, 1.2); ctx.stroke();
    ctx.restore();

    // Dorsal + pectoral fins.
    ctx.fillStyle = fin;
    ctx.beginPath();
    ctx.moveTo(-len * 0.18, -hgt * 0.46);
    ctx.quadraticCurveTo(len * 0.02, -hgt * 0.95, len * 0.2, -hgt * 0.44);
    ctx.quadraticCurveTo(0, -hgt * 0.34, -len * 0.18, -hgt * 0.46);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(len * 0.12, hgt * 0.3, len * 0.13, hgt * 0.2, 0.7 + wag, 0, 7);
    ctx.fill();

    // Eye + mouth (open when hooked and furious).
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(len * 0.36, -hgt * 0.14, 5.2 * size, 0, 7); ctx.fill();
    ctx.fillStyle = '#14202e';
    ctx.beginPath(); ctx.arc(len * 0.38, -hgt * 0.14, 2.8 * size, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(20,32,46,0.7)'; ctx.lineWidth = 2 * size;
    ctx.beginPath();
    if (o.openMouth) ctx.ellipse(len * 0.47, hgt * 0.08, 5 * size, 7 * size, 0, 0, 7);
    else { ctx.moveTo(len * 0.5, hgt * 0.06); ctx.quadraticCurveTo(len * 0.42, hgt * 0.16, len * 0.36, hgt * 0.1); }
    ctx.stroke();
  }
  ctx.restore();
}
