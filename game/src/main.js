// main.js — the bootstrap and the game loop of "The Lighthouse Keeper's
// Last Night". It wires the canvas to the mouse and the keyboard, owns the
// frame loop, and hands the scene, the hotspots, the dialogue and the
// inventory one shared game object each frame.
//
// The game also reads `?shot=start|mid|end` from the page URL so its maker
// can photograph each stage of the story: the first night, the middle of
// the puzzle, and the lamp burning at the end.

import { drawScene } from './scene.js';
import { activateHotspot, hotspotAt, listHotspots } from './hotspots.js';
import { createDialogue, advanceDialogue, say, hintLine, SPEAKER_ELIAS, SPEAKER_NARRATOR } from './dialogue.js';
import { createInventory, inventorySlotAt, selectInventorySlot } from './inventory.js';
import { createPuzzleState, recordDeed } from './puzzle.js';
import { createAudio, playHoverTick, toggleMute } from './audio.js';

const VIEW_W = 1280;
const VIEW_H = 800;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const game = {
  state: createPuzzleState(),
  dialogue: createDialogue(),
  inventory: createInventory(),
  audio: createAudio(),
  hoverId: null,
  focusId: null,
  mouse: { x: 0, y: 0 },
  now: 0,
  // True once the ending card is up; R restarts the night.
  ended: false,
};

function fitCanvas() {
  const scale = window.devicePixelRatio || 1;
  canvas.width = VIEW_W * scale;
  canvas.height = VIEW_H * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

// ---- Screenshot stages: jump the story to a chosen moment. ----

function applyShotStage(stage) {
  const { state, dialogue, inventory } = game;
  if (stage === 'mid') {
    // Mid-puzzle: the matches are found, Elias has new things to say.
    state.drawerOpened = true;
    state.hasMatches = true;
    inventory.slots.find((s) => s.id === 'matches').got = true;
    recordDeed(state, 'found-matches');
    say(dialogue, SPEAKER_ELIAS, "Matches! Good. Now — the lamp-room door is locked, and the key is somewhere in this room. I hid it where I'd never lose it. Then I forgot where that was.");
    dialogue.shown = dialogue.text.length;
    dialogue.done = true;
  } else if (stage === 'cover') {
    // The cover photograph: both objects already in the inventory, the
    // key found behind the painting, the door still locked — the room at
    // its most complete, with a dialogue line on screen.
    state.drawerOpened = true;
    state.hasMatches = true;
    state.paintingMoved = true;
    state.hasKey = true;
    inventory.slots.forEach((s) => { s.got = true; });
    recordDeed(state, 'found-matches');
    recordDeed(state, 'found-key');
    say(dialogue, SPEAKER_ELIAS, 'The brass key! There she is. She opens the storeroom door, and the storeroom holds the lamp. Go on, then. The sea is waiting.');
    dialogue.shown = dialogue.text.length;
    dialogue.done = true;
  } else if (stage === 'end') {
    // The end: everything found, the door open, the lamp burning, the
    // ship answering from the dark sea.
    state.drawerOpened = true;
    state.hasMatches = true;
    state.paintingMoved = true;
    state.hasKey = true;
    state.doorOpen = true;
    state.lampLit = true;
    state.endingShown = true;
    inventory.slots.forEach((s) => { s.got = true; });
    recordDeed(state, 'found-matches');
    recordDeed(state, 'found-key');
    recordDeed(state, 'opened-door');
    recordDeed(state, 'lit-lamp');
    say(dialogue, SPEAKER_NARRATOR, 'The lamp catches, flares, and throws its beam across the black sea. Out in the dark, a ship answers — three slow flashes. Thank you.');
    dialogue.shown = dialogue.text.length;
    dialogue.done = true;
    game.ended = true;
  }
  // 'start' (or anything else) leaves the opening night untouched.
}

// ---- Input: mouse and keyboard ----

canvas.addEventListener('mousemove', (event) => {
  const pos = toGameCoords(event);
  game.mouse = pos;
  const hit = hotspotAt(game.state, pos.x, pos.y);
  const nextHover = hit ? hit.id : null;
  // A soft tick only when the hover target actually changes, so sliding
  // across one hotspot does not chatter.
  if (nextHover !== game.hoverId && nextHover) playHoverTick(game.audio);
  game.hoverId = nextHover;
  canvas.style.cursor = hit ? 'pointer' : 'default';
  if (hit) game.focusId = hit.id;
});

canvas.addEventListener('click', (event) => {
  const pos = toGameCoords(event);
  const hit = hotspotAt(game.state, pos.x, pos.y);
  if (hit) {
    activateHotspot({ ...game, now: performance.now() }, hit.id);
    announce(`${hit.label}: ${game.dialogue.text}`);
    return;
  }
  // Clicking an inventory slot selects the object (it wiggles, and Elias
  // comments on it if it is the key or the matches).
  const slot = inventorySlotAt(game.inventory, pos.x, pos.y);
  if (slot) {
    selectInventorySlot(game.inventory, slot.id);
    const picked = game.inventory.slots.find((s) => s.id === slot.id);
    announce(picked.got ? `${picked.name} — in your pocket, ready.` : `${picked.name} — not found yet.`);
    return;
  }
  // Clicking anywhere else finishes the line being typed, and a second
  // click moves on to the queued follow-up line.
  if (!game.dialogue.done) {
    game.dialogue.shown = game.dialogue.text.length;
    game.dialogue.done = true;
  } else if (game.dialogue.queue.length > 0) {
    advanceDialogue(game.dialogue);
  }
});

window.addEventListener('keydown', (event) => {
  const hotspots = listHotspots(game.state);
  if (event.key === 'Tab' || event.key === 'ArrowRight' || event.key === 'ArrowDown') {
    event.preventDefault();
    const i = hotspots.findIndex((h) => h.id === game.focusId);
    const next = hotspots[(i + 1) % hotspots.length];
    game.focusId = next.id;
    game.hoverId = null;
    announce(`Focused: ${next.label}. ${next.verb()}`);
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
    event.preventDefault();
    const i = hotspots.findIndex((h) => h.id === game.focusId);
    const prev = hotspots[(i - 1 + hotspots.length) % hotspots.length];
    game.focusId = prev.id;
    game.hoverId = null;
    announce(`Focused: ${prev.label}. ${prev.verb()}`);
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    if (game.focusId) {
      activateHotspot({ ...game, now: performance.now() }, game.focusId);
      announce(game.dialogue.text);
    }
  } else if (event.key === 'm' || event.key === 'M') {
    const muted = toggleMute(game.audio);
    announce(muted ? 'Sound off.' : 'Sound on.');
  } else if (event.key === 'h' || event.key === 'H') {
    // H asks Elias for a hint about what to do next.
    say(game.dialogue, SPEAKER_ELIAS, hintLine(game.state));
    announce(game.dialogue.text);
  } else if (event.key === 'r' || event.key === 'R') {
    if (game.ended) restartNight();
  }
});

function restartNight() {
  game.state = createPuzzleState();
  game.dialogue = createDialogue();
  game.inventory = createInventory();
  game.ended = false;
  game.hoverId = null;
  game.focusId = null;
  announce('A new night begins. The lamp is dark, and Elias is waiting.');
}

// ---- The loop ----

function frame(now) {
  game.now = now;
  advanceDialogue(game.dialogue);
  // Once the ending card is up, R restarts the night — this catches the
  // real playthrough, not just the photographed ending.
  if (game.state.endingShown && !game.ended) {
    game.ended = true;
    announce('The light is lit. The ship answered. Press R to play again.');
  }
  drawScene(ctx, game, now);
  requestAnimationFrame(frame);
}

fitCanvas();
window.addEventListener('resize', fitCanvas);
const params = new URLSearchParams(window.location.search);
applyShotStage(params.get('shot') || 'start');
requestAnimationFrame(frame);
