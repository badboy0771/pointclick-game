// inventory.js — the strip at the bottom of the screen and the two
// objects the player can carry: a box of matches and a brass key.
// An object starts as a greyed-out empty slot and lights up, with its
// name, the moment the player picks it up.

export const ITEM_MATCHES = 'matches';
export const ITEM_KEY = 'key';

export function createInventory() {
  return {
    // Slots in strip order. `got` flips true on pickup; the strip draws
    // collected items in warm colour and empty slots as faint outlines.
    slots: [
      { id: ITEM_MATCHES, name: 'Korek Api', got: false },
      { id: ITEM_KEY, name: 'Kunci Kuningan', got: false },
    ],
    // The slot the player last picked up, for the little bounce animation.
    justPicked: null,
    justPickedAt: 0,
    // The slot the player clicked most recently; the strip rings it so
    // the player can see which object they are holding in mind.
    selectedId: null,
  };
}

export function selectInventorySlot(inventory, id) {
  inventory.selectedId = inventory.selectedId === id ? null : id;
  return inventory.selectedId;
}

// Which inventory slot, if any, sits under this canvas point? The strip
// lays the slots out in a row, so the hit test is a row of rectangles.
export function inventorySlotAt(inventory, px, py) {
  const { x, y, height } = STRIP;
  if (py < y + 10 || py > y + height - 10) return null;
  for (let i = 0; i < inventory.slots.length; i++) {
    const sx = x + 150 + i * 210;
    if (px >= sx && px <= sx + 190) return inventory.slots[i];
  }
  return null;
}

export function collectItem(inventory, id, now) {
  const slot = inventory.slots.find((s) => s.id === id);
  if (!slot || slot.got) return false;
  slot.got = true;
  inventory.justPicked = id;
  inventory.justPickedAt = now;
  return true;
}

export function hasItem(inventory, id) {
  const slot = inventory.slots.find((s) => s.id === id);
  return slot ? slot.got : false;
}

export function collectedCount(inventory) {
  return inventory.slots.filter((s) => s.got).length;
}

// "1 of 2 objects" — the little counter beside the INVENTORY label.
export function inventorySummary(inventory) {
  return `${collectedCount(inventory)} of ${inventory.slots.length} objects`;
}

// ---- Drawing: the strip itself lives here, not in scene.js, so the
// inventory is one clear job in one file. ----

export const STRIP = { x: 24, y: 700, width: 1232, height: 76 };

export function drawInventoryStrip(ctx, inventory, now) {
  const { x, y, width, height } = STRIP;
  ctx.save();
  ctx.fillStyle = 'rgba(12, 10, 22, 0.82)';
  roundRect(ctx, x, y, width, height, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 105, 0.55)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, width, height, 12);
  ctx.stroke();

  ctx.fillStyle = '#d4af69';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', x + 18, y + height / 2);
  ctx.fillStyle = 'rgba(243, 226, 184, 0.6)';
  ctx.font = 'italic 12px Georgia, serif';
  ctx.fillText(inventorySummary(inventory), x + 18, y + height / 2 + 16);

  inventory.slots.forEach((slot, i) => {
    const sx = x + 150 + i * 210;
    const sy = y + 10;
    const sw = 190;
    const sh = height - 20;
    const fresh = inventory.justPicked === slot.id && now - inventory.justPickedAt < 900;
    const bounce = fresh ? Math.sin(((now - inventory.justPickedAt) / 900) * Math.PI) * -6 : 0;

    ctx.save();
    ctx.translate(0, bounce);
    ctx.fillStyle = slot.got ? 'rgba(64, 48, 26, 0.9)' : 'rgba(255, 255, 255, 0.05)';
    roundRect(ctx, sx, sy, sw, sh, 9);
    ctx.fill();
    ctx.strokeStyle = slot.got ? '#d4af69' : 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, sx, sy, sw, sh, 9);
    ctx.stroke();
    // The selected slot gets a bright amber ring and a "selected" tag.
    if (inventory.selectedId === slot.id) {
      ctx.strokeStyle = '#ffcf5e';
      ctx.lineWidth = 2.5;
      roundRect(ctx, sx - 3, sy - 3, sw + 6, sh + 6, 11);
      ctx.stroke();
    }

    if (slot.got) {
      drawItemIcon(ctx, slot.id, sx + 30, sy + sh / 2);
      ctx.fillStyle = '#f3e2b8';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(slot.name, sx + 58, sy + sh / 2);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.font = 'italic 14px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('— empty —', sx + sw / 2, sy + sh / 2);
    }
    ctx.restore();
  });

  // The hint line: the next goal, so the player is never stuck wondering.
  ctx.fillStyle = 'rgba(243, 226, 184, 0.75)';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Tab: pindah hotspot  •  Enter: pakai  •  M: suara', x + width - 18, y + height / 2);
  ctx.restore();
}

// The two item icons, drawn with canvas paths — no image files.
export function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === ITEM_MATCHES) {
    // A little red matchbox with a white striking strip.
    ctx.fillStyle = '#a63a2e';
    roundRect(ctx, -16, -11, 32, 22, 3);
    ctx.fill();
    ctx.fillStyle = '#f3e2b8';
    ctx.fillRect(-16, 4, 32, 4);
    ctx.fillStyle = '#d4af69';
    ctx.font = 'bold 9px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('API', 0, -1);
    // Two matchsticks leaning on the box.
    ctx.strokeStyle = '#e8c98a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(14, 8);
    ctx.lineTo(24, -10);
    ctx.stroke();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.arc(24, -11, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // A brass key: ring, shaft, two teeth.
    ctx.strokeStyle = '#d4af69';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-10, 0, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1, 0);
    ctx.lineTo(18, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(12, 9);
    ctx.moveTo(18, 0);
    ctx.lineTo(18, 9);
    ctx.stroke();
    ctx.fillStyle = 'rgba(212, 175, 105, 0.35)';
    ctx.beginPath();
    ctx.arc(-10, 0, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
