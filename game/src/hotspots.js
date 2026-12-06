// hotspots.js — the clickable places in the lighthouse room, and what
// happens when the player uses them. Each hotspot is a rectangle on the
// canvas with a name, a verb the hover tooltip shows ("Open the brass
// door"), and an `act` that moves the puzzle forward and asks Elias to
// speak. The lamp switch only appears once the storeroom door is open.

import {
  canLightLamp,
  canUnlockDoor,
  keyIsRevealed,
  recordDeed,
} from './puzzle.js';
import {
  doorLine,
  eliasChatLine,
  keyLine,
  lampLine,
  matchesLine,
  paintingLine,
  radioLine,
  radioStaticLine,
  say,
  sayAfter,
  SPEAKER_ELIAS,
  SPEAKER_NARRATOR,
} from './dialogue.js';
import { collectItem } from './inventory.js';
import { playClick, playCreak, playDoorUnlock, playLampLit, playPickup, playShipHorn, playStatic } from './audio.js';

// The room's clickable rectangles, in canvas pixels (1280 x 800).
export const HOTSPOT_RECTS = {
  door: { x: 84, y: 296, w: 168, h: 348 },
  painting: { x: 470, y: 240, w: 240, h: 190 },
  radio: { x: 848, y: 468, w: 180, h: 96 },
  drawer: { x: 848, y: 576, w: 180, h: 52 },
  lampSwitch: { x: 268, y: 372, w: 64, h: 96 },
  elias: { x: 1000, y: 250, w: 190, h: 394 },
};

function inside(rect, px, py) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

// Build the live hotspot list for this frame. The lamp switch is hidden
// until the door opens; everything else is always there to be found.
export function listHotspots(state) {
  const all = [
    { id: 'door', rect: HOTSPOT_RECTS.door, label: 'Pintu Gudang Kuningan', verb: () => (state.doorOpen ? 'Look through the open door' : state.hasKey ? 'Unlock the brass door' : 'Try the brass door') },
    { id: 'painting', rect: HOTSPOT_RECTS.painting, label: 'Lukisan Kapal Tua', verb: () => (state.paintingMoved ? 'Look at the painting' : 'Look behind the painting') },
    { id: 'radio', rect: HOTSPOT_RECTS.radio, label: 'Radio Tua', verb: () => 'Tune the old radio' },
    { id: 'drawer', rect: HOTSPOT_RECTS.drawer, label: 'Laci Meja', verb: () => (state.hasMatches ? 'Open the drawer' : 'Open the desk drawer') },
    { id: 'elias', rect: HOTSPOT_RECTS.elias, label: 'Elias, Penjaga Mercusuar', verb: () => 'Talk to Elias' },
  ];
  if (state.doorOpen) {
    all.push({ id: 'lampSwitch', rect: HOTSPOT_RECTS.lampSwitch, label: 'Saklar Lampu', verb: () => (state.lampLit ? 'Look at the burning lamp' : 'Light the lamp') });
  }
  return all;
}

export function hotspotAt(state, px, py) {
  const list = listHotspots(state);
  for (let i = list.length - 1; i >= 0; i--) {
    if (inside(list[i].rect, px, py)) return list[i];
  }
  return null;
}

// ---- What each click does. Every branch ends by making Elias speak,
// so a click always answers back immediately. ----

export function activateHotspot(ctx, id) {
  const { state, dialogue, inventory, audio, now } = ctx;
  playClick(audio);

  if (id === 'drawer') {
    if (!state.hasMatches) {
      state.drawerOpened = true;
      state.hasMatches = true;
      collectItem(inventory, 'matches', now);
      recordDeed(state, 'found-matches');
      playPickup(audio);
      say(dialogue, SPEAKER_ELIAS, matchesLine(state));
      sayAfter(dialogue, SPEAKER_NARRATOR, 'Picked up: Korek Api — a box of matches, dry as a bone. It goes into your inventory.');
    } else {
      say(dialogue, SPEAKER_ELIAS, 'The drawer again? It\'s empty now, unless you fancy the dust. I keep the dust for sentimental reasons.');
    }
    return;
  }

  if (id === 'painting') {
    if (!state.paintingMoved) {
      state.paintingMoved = true;
      recordDeed(state, 'moved-painting');
      say(dialogue, SPEAKER_ELIAS, paintingLine(state));
      sayAfter(dialogue, SPEAKER_NARRATOR, 'The painting swings aside on its hinge. Behind it, on a small brass hook, hangs a key.');
    } else if (keyIsRevealed(state)) {
      collectItem(inventory, 'key', now);
      state.hasKey = true;
      recordDeed(state, 'found-key');
      playPickup(audio);
      say(dialogue, SPEAKER_ELIAS, keyLine(state));
      sayAfter(dialogue, SPEAKER_NARRATOR, 'Picked up: Kunci Kuningan — a heavy brass key, warm from forty years behind a painting.');
    } else {
      say(dialogue, SPEAKER_ELIAS, paintingLine(state));
    }
    return;
  }

  if (id === 'door') {
    if (state.doorOpen) {
      say(dialogue, SPEAKER_ELIAS, doorLine(state));
    } else if (canUnlockDoor(state)) {
      state.doorOpen = true;
      recordDeed(state, 'opened-door');
      playDoorUnlock(audio);
      playCreak(audio);
      say(dialogue, SPEAKER_ELIAS, 'There she goes. Forty years of rust, and she still opens. The stairs climb to the lamp — and there\'s the switch, right inside the door.');
      sayAfter(dialogue, SPEAKER_NARRATOR, 'The brass door swings open. Stone stairs climb into the dark, and a brass lamp switch gleams on the wall inside.');
    } else {
      say(dialogue, SPEAKER_ELIAS, doorLine(state));
    }
    return;
  }

  if (id === 'radio') {
    state.radioTuned = true;
    state.radioTunes = (state.radioTunes || 0) + 1;
    recordDeed(state, 'tuned-radio');
    playStatic(audio);
    say(dialogue, SPEAKER_ELIAS, radioLine(state));
    sayAfter(dialogue, SPEAKER_NARRATOR, radioStaticLine(state));
    return;
  }

  if (id === 'lampSwitch') {
    if (state.lampLit) {
      say(dialogue, SPEAKER_ELIAS, lampLine(state));
    } else if (canLightLamp(state)) {
      state.lampLit = true;
      state.endingShown = true;
      recordDeed(state, 'lit-lamp');
      playLampLit(audio);
      playShipHorn(audio);
      say(dialogue, SPEAKER_ELIAS, lampLine(state));
      sayAfter(dialogue, SPEAKER_NARRATOR, 'The lamp catches, flares, and throws its beam across the black sea. Out in the dark, a ship answers — three slow flashes. Thank you.');
    } else {
      say(dialogue, SPEAKER_ELIAS, lampLine(state));
    }
    return;
  }

  if (id === 'elias') {
    say(dialogue, SPEAKER_ELIAS, eliasChatLine(state));
    return;
  }
}
