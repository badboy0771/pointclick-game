// scene.js — the lighthouse room, painted fresh every frame with canvas
// paths and gradients. No image files: the dusk sky, the stone walls, the
// wooden floor, the old keeper Elias (readable from his silhouette alone)
// and the lamp beam are all drawn here in code.
//
// Layout (1280 x 800): a round window with the sea at top centre, the
// brass storeroom door on the left, the ship painting in the middle, the
// desk with the radio on the right, Elias standing by the stairs, and the
// dialogue box plus the inventory strip along the bottom.

import { drawInventoryStrip, STRIP } from './inventory.js';
import { listHotspots } from './hotspots.js';
import { ENDING_TEXT, ENDING_TITLE, SPEAKER_ELIAS, visibleText } from './dialogue.js';
import { nextGoal, puzzleProgress } from './puzzle.js';

const W = 1280;
const H = 800;

// The dialogue box sits just above the inventory strip.
const DIALOG = { x: 24, y: 596, width: 1232, height: 92 };

export function drawScene(ctx, game, now) {
  const { state, dialogue, inventory } = game;
  drawDuskSky(ctx, now, state);
  drawStoneWalls(ctx);
  drawWoodenFloor(ctx);
  drawRoundWindow(ctx, now, state);
  drawStairs(ctx);
  drawBrassDoor(ctx, state, now);
  drawPainting(ctx, state, now);
  drawDeskAndRadio(ctx, state, now);
  drawElias(ctx, state, now);
  if (state.lampLit) drawLampBeam(ctx, now);
  drawHangingLamp(ctx, now, state);
  drawDustMotes(ctx, now);
  drawHotspotGlows(ctx, game, now);
  drawTitleBar(ctx, state);
  drawDialogueBox(ctx, dialogue, now);
  drawInventoryStrip(ctx, inventory, now);
  drawGoalHint(ctx, state);
  if (state.endingShown) drawEndingCard(ctx, now);
}

// ---- The room itself ----

function drawDuskSky(ctx, now, state) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  if (state.lampLit) {
    sky.addColorStop(0, '#1c2340');
    sky.addColorStop(0.55, '#4a3560');
    sky.addColorStop(1, '#241a20');
  } else {
    sky.addColorStop(0, '#141a33');
    sky.addColorStop(0.55, '#3a2b4d');
    sky.addColorStop(1, '#1d1420');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // A few early stars, twinkling slowly.
  ctx.fillStyle = 'rgba(255, 244, 200, 0.8)';
  const stars = [[120, 60], [300, 40], [520, 80], [760, 46], [980, 70], [1150, 50], [640, 30], [180, 130]];
  stars.forEach(([sx, sy], i) => {
    const tw = 0.45 + 0.35 * Math.sin(now / 700 + i * 1.7);
    ctx.globalAlpha = tw;
    ctx.fillRect(sx, sy, 2, 2);
  });
  ctx.globalAlpha = 1;
}

function drawStoneWalls(ctx) {
  // Warm stone blocks with soft mortar lines.
  ctx.fillStyle = '#4a3a30';
  ctx.fillRect(0, 0, W, 640);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 8; row++) {
    const y = row * 80;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
    for (let col = 0; col < 9; col++) {
      const x = col * 150 + (row % 2 ? 75 : 0);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 80);
      ctx.stroke();
    }
  }
  // A warm wash of lamplight from the hanging lamp.
  const wash = ctx.createRadialGradient(640, 120, 20, 640, 120, 520);
  wash.addColorStop(0, 'rgba(255, 190, 90, 0.16)');
  wash.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, W, 640);
}

function drawWoodenFloor(ctx) {
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(0, 640, W, 160);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const y = 640 + i * 18;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  // A worn rug under the desk and the keeper.
  ctx.fillStyle = '#6e2f2a';
  ctx.beginPath();
  ctx.ellipse(900, 700, 260, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d4af69';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(900, 700, 230, 26, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawRoundWindow(ctx, now, state) {
  const cx = 640;
  const cy = 118;
  const r = 96;
  // The sea and the dusk horizon inside the round window.
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const sea = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sea.addColorStop(0, '#e08a4e');
  sea.addColorStop(0.35, '#8a4a5e');
  sea.addColorStop(0.6, '#2c3a5e');
  sea.addColorStop(1, '#16203a');
  ctx.fillStyle = sea;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // The low sun, half sunk into the sea.
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(cx - 30, cy + 18, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 179, 71, 0.35)';
  ctx.beginPath();
  ctx.arc(cx - 30, cy + 18, 40, 0, Math.PI * 2);
  ctx.fill();
  // The sea's slow swell lines.
  ctx.strokeStyle = 'rgba(255, 220, 160, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const wy = cy + 44 + i * 20;
    ctx.beginPath();
    ctx.moveTo(cx - r, wy);
    ctx.quadraticCurveTo(cx - 40 + Math.sin(now / 900 + i) * 12, wy - 6, cx + r, wy);
    ctx.stroke();
  }
  // The distant ship, a dark silhouette on the horizon.
  ctx.fillStyle = '#10182c';
  ctx.beginPath();
  ctx.moveTo(cx + 18, cy + 52);
  ctx.lineTo(cx + 96, cy + 52);
  ctx.lineTo(cx + 88, cy + 66);
  ctx.lineTo(cx + 26, cy + 66);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(cx + 52, cy + 30, 5, 24);
  ctx.fillRect(cx + 70, cy + 38, 4, 16);
  // The ship answers with three flashes once the lamp is lit.
  if (state.lampLit) {
    const phase = Math.floor(now / 600) % 4;
    if (phase < 3) {
      ctx.fillStyle = 'rgba(255, 240, 180, 0.95)';
      ctx.beginPath();
      ctx.arc(cx + 57, cy + 44, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  // The brass window ring and its crossbars.
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(138, 106, 47, 0.8)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
}

function drawStairs(ctx) {
  // Stone steps climbing out of frame at the top right, to the lamp room.
  ctx.fillStyle = '#3a2e26';
  for (let i = 0; i < 6; i++) {
    const y = 300 - i * 48;
    const x = 1080 + i * 26;
    ctx.fillRect(x, y, 200 - i * 26, 48);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.strokeRect(x, y, 200 - i * 26, 48);
  }
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1080, 320);
  ctx.lineTo(1230, 60);
  ctx.stroke();
}

// ---- The hotspots, painted as part of the room ----

function drawBrassDoor(ctx, state, now) {
  const { x, y, w, h } = { x: 84, y: 296, w: 168, h: 348 };
  if (state.doorOpen) {
    // The open doorway: dark stairs climbing up, warm light spilling out.
    ctx.fillStyle = '#0a0812';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + 40);
    ctx.quadraticCurveTo(x + w / 2, y - 20, x + w, y + 40);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    const spill = ctx.createLinearGradient(x, y, x + w, y + h);
    spill.addColorStop(0, 'rgba(255, 190, 90, 0.25)');
    spill.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = spill;
    ctx.fillRect(x, y, w, h);
    // Stone steps inside the doorway.
    ctx.fillStyle = '#2c231c';
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(x + 14, y + h - 40 - i * 52, w - 28, 22);
    }
    drawLampSwitch(ctx, state, now);
    // The door itself, swung open against the wall.
    ctx.fillStyle = '#7a5a1e';
    ctx.save();
    ctx.translate(x - 8, y + h);
    ctx.rotate(-0.5);
    ctx.fillRect(-26, -h, 26, h);
    ctx.restore();
    return;
  }
  // The closed brass door: arched top, panels, ring handle, keyhole.
  const doorGrad = ctx.createLinearGradient(x, y, x + w, y);
  doorGrad.addColorStop(0, '#8a6a2f');
  doorGrad.addColorStop(0.5, '#c9a227');
  doorGrad.addColorStop(1, '#7a5a1e');
  ctx.fillStyle = doorGrad;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 40);
  ctx.quadraticCurveTo(x + w / 2, y - 20, x + w, y + 40);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4a3510';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Panels and studs.
  ctx.strokeStyle = 'rgba(74, 53, 16, 0.7)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 18, y + 70, w - 36, 110);
  ctx.strokeRect(x + 18, y + 200, w - 36, 110);
  ctx.fillStyle = '#4a3510';
  for (const [sx, sy] of [[x + 26, y + 78], [x + w - 26, y + 78], [x + 26, y + 208], [x + w - 26, y + 208]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Ring handle and keyhole.
  ctx.strokeStyle = '#3a2a08';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x + w - 34, y + 210, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#1a1206';
  ctx.beginPath();
  ctx.arc(x + w - 34, y + 250, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + w - 37, y + 250, 6, 12);
  // A small brass plate that reads "LAMP ROOM".
  ctx.fillStyle = '#e8c98a';
  ctx.fillRect(x + 34, y + 30, w - 68, 22);
  ctx.fillStyle = '#3a2a08';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LAMP ROOM', x + w / 2, y + 45);
}

function drawLampSwitch(ctx, state, now) {
  const { x, y, w, h } = { x: 268, y: 372, w: 64, h: 96 };
  ctx.fillStyle = '#6e5620';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#d4af69';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  // The brass lever: down while dark, up once the lamp burns.
  ctx.strokeStyle = '#e8c98a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + h / 2);
  if (state.lampLit) ctx.lineTo(x + w / 2 + 12, y + 14);
  else ctx.lineTo(x + w / 2 + 12, y + h - 14);
  ctx.stroke();
  ctx.fillStyle = state.lampLit ? '#ffe9a8' : '#8a6a2f';
  ctx.beginPath();
  ctx.arc(x + w / 2 + 12, state.lampLit ? y + 14 : y + h - 14, 8, 0, Math.PI * 2);
  ctx.fill();
  if (state.lampLit) {
    ctx.fillStyle = 'rgba(255, 233, 168, 0.5)';
    ctx.beginPath();
    ctx.arc(x + w / 2 + 12, y + 14, 14 + Math.sin(now / 300) * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#f3e2b8';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LAMP', x + w / 2, y + h + 14);
}

function drawPainting(ctx, state, now) {
  const { x, y, w, h } = { x: 470, y: 240, w: 240, h: 190 };
  if (state.paintingMoved) {
    // Swung aside on its hinge: the wall behind, the hook, and the key.
    ctx.fillStyle = '#2e2118';
    ctx.fillRect(x + 20, y + 10, w - 40, h - 20);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.strokeRect(x + 20, y + 10, w - 40, h - 20);
    // The brass hook.
    ctx.strokeStyle = '#d4af69';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2 - 6, 12, Math.PI * 0.15, Math.PI * 1.1);
    ctx.stroke();
    if (!state.hasKey) {
      // The key, hanging and gently swaying.
      const sway = Math.sin(now / 800) * 4;
      ctx.save();
      ctx.translate(x + w / 2 + sway, y + h / 2 + 8);
      ctx.strokeStyle = '#e8c98a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 9);
      ctx.lineTo(0, 34);
      ctx.moveTo(-6, 28);
      ctx.lineTo(6, 28);
      ctx.stroke();
      ctx.restore();
    }
    // The painting itself, hanging crooked on the wall beside the niche.
    ctx.save();
    ctx.translate(x + w + 26, y + 20);
    ctx.rotate(0.12);
    drawPaintingCanvas(ctx, 0, 0, 150, 120);
    ctx.restore();
    return;
  }
  drawPaintingCanvas(ctx, x, y, w, h);
}

function drawPaintingCanvas(ctx, x, y, w, h) {
  // The gilded frame.
  ctx.fillStyle = '#8a6a2f';
  ctx.fillRect(x - 8, y - 8, w + 16, h + 16);
  ctx.strokeStyle = '#d4af69';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 8, y - 8, w + 16, h + 16);
  // The painting: a little seascape, a ship on a stormy sea.
  const sea = ctx.createLinearGradient(0, y, 0, y + h);
  sea.addColorStop(0, '#5e3a4a');
  sea.addColorStop(0.5, '#2c3a5e');
  sea.addColorStop(1, '#16203a');
  ctx.fillStyle = sea;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#e8c98a';
  ctx.beginPath();
  ctx.arc(x + w * 0.72, y + h * 0.26, w * 0.09, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#10182c';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.2, y + h * 0.62);
  ctx.lineTo(x + w * 0.8, y + h * 0.62);
  ctx.lineTo(x + w * 0.74, y + h * 0.74);
  ctx.lineTo(x + w * 0.26, y + h * 0.74);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x + w * 0.44, y + h * 0.3, w * 0.03, h * 0.34);
  ctx.beginPath();
  ctx.moveTo(x + w * 0.44, y + h * 0.3);
  ctx.lineTo(x + w * 0.62, y + h * 0.58);
  ctx.lineTo(x + w * 0.44, y + h * 0.58);
  ctx.closePath();
  ctx.fill();
  // Waves.
  ctx.strokeStyle = 'rgba(255, 220, 160, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const wy = y + h * (0.78 + i * 0.07);
    ctx.beginPath();
    ctx.moveTo(x + 8, wy);
    ctx.quadraticCurveTo(x + w / 2, wy - 7, x + w - 8, wy);
    ctx.stroke();
  }
  // The brass plate under the painting.
  ctx.fillStyle = '#e8c98a';
  ctx.fillRect(x + w / 2 - 42, y + h - 2, 84, 16);
  ctx.fillStyle = '#3a2a08';
  ctx.font = 'italic 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Marigold, 1952', x + w / 2, y + h + 10);
}

function drawDeskAndRadio(ctx, state, now) {
  // The wooden desk on the right, with the radio and the drawer. The desk
  // sits high enough that the drawer's label clears the dialogue box.
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(820, 560, 240, 20);
  ctx.fillRect(836, 580, 14, 60);
  ctx.fillRect(1030, 580, 14, 60);
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(820, 560, 240, 8);
  // The radio: a wooden box, two dials, a speaker grille, an antenna.
  const rx = 848;
  const ry = 468;
  ctx.fillStyle = '#6e4a26';
  ctx.fillRect(rx, ry, 180, 96);
  ctx.strokeStyle = '#3a2a08';
  ctx.lineWidth = 3;
  ctx.strokeRect(rx, ry, 180, 96);
  // Speaker grille.
  ctx.fillStyle = '#2e1f10';
  ctx.fillRect(rx + 12, ry + 12, 86, 72);
  ctx.strokeStyle = 'rgba(212, 175, 105, 0.5)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(rx + 16, ry + 20 + i * 10);
    ctx.lineTo(rx + 94, ry + 20 + i * 10);
    ctx.stroke();
  }
  // The glowing tuning dial.
  ctx.fillStyle = state.radioTuned ? '#ffe9a8' : '#c9a227';
  ctx.beginPath();
  ctx.arc(rx + 140, ry + 30, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2a08';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#3a2a08';
  ctx.font = 'bold 9px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TUNE', rx + 140, ry + 58);
  // The second knob.
  ctx.fillStyle = '#8a6a2f';
  ctx.beginPath();
  ctx.arc(rx + 140, ry + 74, 10, 0, Math.PI * 2);
  ctx.fill();
  // The antenna, with a faint static shimmer when tuned.
  ctx.strokeStyle = '#d4af69';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(rx + 170, ry);
  ctx.lineTo(rx + 196, ry - 52);
  ctx.stroke();
  if (state.radioTuned) {
    ctx.fillStyle = `rgba(255, 233, 168, ${0.25 + 0.2 * Math.sin(now / 160)})`;
    ctx.beginPath();
    ctx.arc(rx + 196, ry - 52, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // The drawer under the desk, with a brass pull.
  ctx.fillStyle = state.drawerOpened ? '#3a2a08' : '#5a3d24';
  ctx.fillRect(848, 576, 180, 52);
  ctx.strokeStyle = '#2e1f10';
  ctx.lineWidth = 2;
  ctx.strokeRect(848, 576, 180, 52);
  ctx.fillStyle = '#d4af69';
  ctx.fillRect(918, 596, 40, 8);
  if (state.drawerOpened) {
    // The open drawer, tipped forward, with the empty matchbox slot.
    ctx.fillStyle = '#6e4a26';
    ctx.fillRect(848, 608, 180, 26);
    ctx.strokeStyle = '#2e1f10';
    ctx.strokeRect(848, 608, 180, 26);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.font = 'italic 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.hasMatches ? '(matches taken)' : 'matches inside!', 938, 626);
  }
  // A chipped mug and a logbook on the desk.
  ctx.fillStyle = '#7a4a3a';
  ctx.fillRect(826, 526, 22, 34);
  ctx.fillStyle = '#e8dcc0';
  ctx.save();
  ctx.translate(1000, 540);
  ctx.rotate(-0.08);
  ctx.fillRect(0, 0, 44, 22);
  ctx.restore();
}

// ---- The keeper himself ----

function drawElias(ctx, state, now) {
  const bx = 1090;
  const by = 644;
  const breathing = Math.sin(now / 1200) * 2;
  ctx.save();
  ctx.translate(bx, by + breathing);
  // Long coat, dark against the lamplight.
  ctx.fillStyle = '#1e1a26';
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.lineTo(-40, -150);
  ctx.quadraticCurveTo(0, -168, 40, -150);
  ctx.lineTo(52, 0);
  ctx.closePath();
  ctx.fill();
  // The coat's brass buttons.
  ctx.fillStyle = '#d4af69';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(0, -130 + i * 30, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Shoulders and head.
  ctx.fillStyle = '#241f30';
  ctx.beginPath();
  ctx.arc(0, -168, 34, 0, Math.PI * 2);
  ctx.fill();
  // The face: warm skin in the lamplight, white beard, kind old eyes.
  ctx.fillStyle = '#d9a878';
  ctx.beginPath();
  ctx.arc(0, -196, 26, 0, Math.PI * 2);
  ctx.fill();
  // The white beard.
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(-24, -186);
  ctx.quadraticCurveTo(-20, -150, 0, -146);
  ctx.quadraticCurveTo(20, -150, 24, -186);
  ctx.quadraticCurveTo(0, -176, -24, -186);
  ctx.closePath();
  ctx.fill();
  // The moustache and the eyes.
  ctx.fillStyle = '#e8e4da';
  ctx.fillRect(-14, -186, 28, 6);
  ctx.fillStyle = '#1a1206';
  ctx.beginPath();
  ctx.arc(-9, -200, 2.5, 0, Math.PI * 2);
  ctx.arc(9, -200, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Bushy white eyebrows.
  ctx.strokeStyle = '#e8e4da';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, -206);
  ctx.lineTo(-4, -208);
  ctx.moveTo(4, -208);
  ctx.lineTo(14, -206);
  ctx.stroke();
  // The keeper's cap.
  ctx.fillStyle = '#2c3a5e';
  ctx.beginPath();
  ctx.arc(0, -214, 27, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-27, -216, 54, 6);
  ctx.fillStyle = '#d4af69';
  ctx.beginPath();
  ctx.arc(0, -226, 4, 0, Math.PI * 2);
  ctx.fill();
  // The arm holding the lantern, swaying gently — on his far side, clear
  // of the radio, so the lantern is never hidden behind the desk.
  const sway = Math.sin(now / 1000) * 3;
  ctx.strokeStyle = '#1e1a26';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(30, -150);
  ctx.lineTo(72 + sway, -96);
  ctx.stroke();
  // The lantern: dark until the lamp is lit, then warm and glowing.
  const lx = 72 + sway;
  const ly = -88;
  if (state.lampLit) {
    const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 46);
    glow.addColorStop(0, 'rgba(255, 220, 130, 0.55)');
    glow.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, 46, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3a2f1c';
  ctx.fillRect(lx - 12, ly - 16, 24, 30);
  ctx.fillStyle = state.lampLit ? '#ffe9a8' : '#4a4030';
  ctx.fillRect(lx - 8, ly - 11, 16, 20);
  ctx.strokeStyle = '#d4af69';
  ctx.lineWidth = 2;
  ctx.strokeRect(lx - 12, ly - 16, 24, 30);
  ctx.restore();
  // (His name lives on the hotspot label above him, not under his feet —
  // the dialogue box covers the floor there.)
}

// ---- The finale: the beam ----

// The hanging lamp over the middle of the room, swaying a hair, its warm
// pool of light the reason the room feels lived-in instead of abandoned.
function drawHangingLamp(ctx, now, state) {
  const cx = 640;
  const sway = Math.sin(now / 2400) * 6;
  ctx.save();
  ctx.strokeStyle = '#2e2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, 34);
  ctx.lineTo(cx + sway, 78);
  ctx.stroke();
  const glowR = state.lampLit ? 90 : 60;
  const glow = ctx.createRadialGradient(cx + sway, 96, 4, cx + sway, 96, glowR);
  glow.addColorStop(0, state.lampLit ? 'rgba(255, 220, 130, 0.5)' : 'rgba(255, 190, 90, 0.3)');
  glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx + sway, 96, glowR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2f1c';
  ctx.beginPath();
  ctx.moveTo(cx + sway - 16, 78);
  ctx.lineTo(cx + sway + 16, 78);
  ctx.lineTo(cx + sway + 24, 104);
  ctx.lineTo(cx + sway - 24, 104);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = state.lampLit ? '#ffe9a8' : '#ffb347';
  ctx.beginPath();
  ctx.arc(cx + sway, 96, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Dust motes drifting in the lamplight: tiny, slow, and cheap, but they
// sell that the air in the lighthouse is old and golden.
function drawDustMotes(ctx, now) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 230, 170, 0.5)';
  const motes = [
    [420, 200, 1.6], [520, 320, 1.2], [700, 240, 1.8], [820, 360, 1.1],
    [380, 460, 1.4], [960, 220, 1.5], [620, 420, 1.2], [1120, 420, 1.6],
  ];
  motes.forEach(([mx, my, mr], i) => {
    const driftX = Math.sin(now / 1600 + i * 2.1) * 8;
    const driftY = Math.cos(now / 2100 + i * 1.3) * 6;
    const alpha = 0.25 + 0.25 * Math.sin(now / 900 + i * 1.9);
    ctx.globalAlpha = Math.max(0.08, alpha);
    ctx.beginPath();
    ctx.arc(mx + driftX, my + driftY, mr, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
  // A soft vignette so the eye goes to the middle of the room.
  const vig = ctx.createRadialGradient(640, 380, 260, 640, 380, 760);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(0, 0, 0, 0.32)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}

function drawLampBeam(ctx, now) {
  const cx = 640;
  const cy = 118;
  // The beam sweeps slowly across the sea through the round window.
  const angle = -0.5 + 0.5 * Math.sin(now / 2600);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, 700, 0);
  beam.addColorStop(0, 'rgba(255, 240, 180, 0.5)');
  beam.addColorStop(1, 'rgba(255, 240, 180, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(700, -90);
  ctx.lineTo(700, 90);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // The whole room warms up with the lamp burning.
  const warm = ctx.createRadialGradient(cx, cy, 30, cx, cy, 700);
  warm.addColorStop(0, 'rgba(255, 220, 130, 0.14)');
  warm.addColorStop(1, 'rgba(255, 220, 130, 0)');
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, W, H);
}

// ---- The chrome: title, hotspots, dialogue, hints, ending ----

function drawTitleBar(ctx, state) {
  ctx.fillStyle = 'rgba(12, 10, 22, 0.72)';
  ctx.fillRect(0, 0, W, 34);
  ctx.fillStyle = '#d4af69';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText("THE LIGHTHOUSE KEEPER'S LAST NIGHT", 24, 22);
  const { done, total } = puzzleProgress(state);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#f3e2b8';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(`Puzzle: ${done}/${total}  •  Click the glowing things`, W - 24, 22);
}

function drawHotspotGlows(ctx, game, now) {
  const { state, hoverId, focusId } = game;
  const hotspots = listHotspots(state);
  hotspots.forEach((hotspot) => {
    const { x, y, w, h } = hotspot.rect;
    const isHover = hoverId === hotspot.id;
    const isFocus = focusId === hotspot.id;
    const pulse = 0.35 + 0.2 * Math.sin(now / 500);
    // The soft golden glow that says "you can click me".
    ctx.save();
    ctx.strokeStyle = isHover || isFocus ? 'rgba(255, 233, 168, 0.95)' : `rgba(212, 175, 105, ${pulse})`;
    ctx.lineWidth = isHover || isFocus ? 3.5 : 2;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -now / 60;
    ctx.strokeRect(x - 4, y - 4, w + 8, h + 8);
    ctx.setLineDash([]);
    // The label above the hotspot.
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    const label = hotspot.label;
    const tw = ctx.measureText(label).width;
    const lx = x + w / 2;
    const ly = y - 12;
    ctx.fillStyle = 'rgba(12, 10, 22, 0.8)';
    ctx.beginPath();
    ctx.roundRect(lx - tw / 2 - 8, ly - 15, tw + 16, 20, 6);
    ctx.fill();
    ctx.fillStyle = isHover || isFocus ? '#ffe9a8' : '#f3e2b8';
    ctx.fillText(label, lx, ly);
    ctx.restore();
  });
  // The tooltip: what will happen if the player clicks right now.
  if (hoverId) {
    const hotspot = hotspots.find((s) => s.id === hoverId);
    if (hotspot) {
      const verb = hotspot.verb();
      ctx.save();
      ctx.font = 'italic 14px Georgia, serif';
      const tw = ctx.measureText(verb).width;
      const tx = Math.min(Math.max(game.mouse.x, tw / 2 + 12), W - tw / 2 - 12);
      const ty = Math.min(game.mouse.y - 34, H - 30);
      ctx.fillStyle = 'rgba(12, 10, 22, 0.9)';
      ctx.beginPath();
      ctx.roundRect(tx - tw / 2 - 10, ty - 15, tw + 20, 22, 8);
      ctx.fill();
      ctx.strokeStyle = '#d4af69';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'center';
      ctx.fillText(verb, tx, ty);
      ctx.restore();
    }
  }
  // The keyboard focus ring: a solid amber frame around the focused spot.
  if (focusId && !hoverId) {
    const hotspot = hotspots.find((s) => s.id === focusId);
    if (hotspot) {
      const { x, y, w, h } = hotspot.rect;
      ctx.save();
      ctx.strokeStyle = '#ffcf5e';
      ctx.lineWidth = 3;
      ctx.strokeRect(x - 8, y - 8, w + 16, h + 16);
      ctx.restore();
    }
  }
}

function drawDialogueBox(ctx, dialogue, now) {
  const { x, y, width, height } = DIALOG;
  ctx.save();
  ctx.fillStyle = 'rgba(12, 10, 22, 0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 105, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // The speaker's portrait: a little medallion of Elias (or a star for
  // the narrator), so the eye knows who is talking at a glance.
  const pcx = x + 34;
  const pcy = y + height / 2;
  ctx.save();
  ctx.beginPath();
  ctx.arc(pcx, pcy, 26, 0, Math.PI * 2);
  ctx.clip();
  if (dialogue.speaker === SPEAKER_ELIAS) {
    ctx.fillStyle = '#d9a878';
    ctx.fillRect(pcx - 26, pcy - 26, 52, 52);
    ctx.fillStyle = '#e8e4da';
    ctx.beginPath();
    ctx.moveTo(pcx - 18, pcy + 8);
    ctx.quadraticCurveTo(pcx - 14, pcy + 26, pcx, pcy + 26);
    ctx.quadraticCurveTo(pcx + 14, pcy + 26, pcx + 18, pcy + 8);
    ctx.quadraticCurveTo(pcx, pcy + 14, pcx - 18, pcy + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2c3a5e';
    ctx.beginPath();
    ctx.arc(pcx, pcy - 10, 19, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(pcx - 19, pcy - 12, 38, 5);
  } else {
    ctx.fillStyle = '#2c3a5e';
    ctx.fillRect(pcx - 26, pcy - 26, 52, 52);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦', pcx, pcy);
  }
  ctx.restore();
  ctx.strokeStyle = '#d4af69';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(pcx, pcy, 26, 0, Math.PI * 2);
  ctx.stroke();
  // The speaker's name.
  ctx.fillStyle = '#d4af69';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(dialogue.speaker ? `${dialogue.speaker} says:` : '', x + 72, y + 10);
  // The line itself, wrapped to the box, with a typewriter reveal.
  ctx.fillStyle = '#f3e2b8';
  ctx.font = '17px Georgia, serif';
  const text = visibleText(dialogue);
  wrapText(ctx, text, x + 72, y + 34, width - 90, 22);
  // The blinking "more" marker while a line is still typing.
  if (!dialogue.done) {
    const blink = Math.sin(now / 200) > 0;
    if (blink) {
      ctx.fillStyle = '#ffe9a8';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText('▼', x + width - 14, y + height - 22);
    }
  } else if (dialogue.queue.length > 0) {
    ctx.fillStyle = 'rgba(243, 226, 184, 0.7)';
    ctx.font = 'italic 12px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('(click to continue)', x + width - 14, y + height - 22);
  }
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let lineY = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, lineY);
      line = word;
      lineY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, lineY);
}

function drawGoalHint(ctx, state) {
  // The current goal, small and quiet under the title bar's right side.
  ctx.save();
  ctx.fillStyle = 'rgba(243, 226, 184, 0.8)';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Goal: ${nextGoal(state)}`, W - 24, 56);
  ctx.restore();
}

function drawEndingCard(ctx, now) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 6, 16, 0.72)';
  ctx.fillRect(0, 0, W, H);
  const cx = W / 2;
  const cy = 300;
  ctx.fillStyle = 'rgba(12, 10, 22, 0.92)';
  ctx.beginPath();
  ctx.roundRect(cx - 420, cy - 110, 840, 240, 16);
  ctx.fill();
  ctx.strokeStyle = '#d4af69';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(ENDING_TITLE, cx, cy - 52);
  ctx.fillStyle = '#f3e2b8';
  ctx.font = '17px Georgia, serif';
  ctx.textAlign = 'left';
  wrapText(ctx, ENDING_TEXT, cx - 380, cy - 8, 760, 24);
  ctx.fillStyle = 'rgba(243, 226, 184, 0.75)';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('Press R to play again  •  Thank you for keeping the light', cx, cy + 96);
  ctx.restore();
}
