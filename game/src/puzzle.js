// puzzle.js — the state machine of "The Lighthouse Keeper's Last Night".
// One small story-driven puzzle in four beats: find the matches, find the
// brass key behind the painting, unlock the storeroom door, light the lamp.
// Every beat is remembered so Elias (the NPC) can talk about what the
// player has already done instead of repeating himself.

export const PUZZLE_STEPS = ['matches', 'key', 'door', 'lamp'];

export function createPuzzleState() {
  return {
    // What the player has picked up.
    hasMatches: false,
    hasKey: false,
    // What the player has discovered or opened.
    paintingMoved: false,
    drawerOpened: false,
    doorOpen: false,
    lampLit: false,
    radioTuned: false,
    // How many times the player talked to Elias; he gets warmer each time.
    chatsWithElias: 0,
    // How many times the radio has been tuned; the static plays a new
    // fragment of the sea report each time.
    radioTunes: 0,
    // The ending, once the lamp is lit and the ship answers.
    endingShown: false,
    // Ordered log of everything the player did, newest last. The dialogue
    // module reads this log so Elias can remember the player's deeds.
    deedLog: [],
  };
}

export function recordDeed(state, deed) {
  if (!state.deedLog.includes(deed)) state.deedLog.push(deed);
}

export function puzzleProgress(state) {
  let done = 0;
  if (state.hasMatches) done += 1;
  if (state.hasKey) done += 1;
  if (state.doorOpen) done += 1;
  if (state.lampLit) done += 1;
  return { done, total: PUZZLE_STEPS.length };
}

// The next thing the game wants the player to do. Used for the hint line
// under the inventory strip and for the radio's hint broadcast.
export function nextGoal(state) {
  if (!state.hasMatches) return 'Find something to light the lamp with. Elias keeps things in the desk drawer.';
  if (!state.hasKey) return 'The lamp-room door is locked. Something brass is hidden in this room.';
  if (!state.doorOpen) return 'You have the brass key. The storeroom door is waiting.';
  if (!state.lampLit) return 'The door is open. Light the lamp before the storm eats the coast.';
  return 'The light is lit. Watch the sea.';
}

// Can the player use this item right now? The lamp only lights when the
// player holds matches AND the door stands open.
export function canLightLamp(state) {
  return state.hasMatches && state.doorOpen && !state.lampLit;
}

// The door only opens for the brass key, and only once.
export function canUnlockDoor(state) {
  return state.hasKey && !state.doorOpen;
}

// The key only appears after the painting has been swung aside.
export function keyIsRevealed(state) {
  return state.paintingMoved && !state.hasKey;
}

// The story is over when the lamp burns and the ship has answered.
export function isComplete(state) {
  return state.lampLit && state.endingShown;
}

// A plain-language recap of the night so far, in story order. The ending
// card and the hint line both read from this one list, so the game never
// tells two different versions of what happened.
export function deedSummary(state) {
  const deeds = [];
  if (state.hasMatches) deeds.push('found the matches in the desk drawer');
  if (state.paintingMoved) deeds.push('swung the old painting aside');
  if (state.hasKey) deeds.push('took the brass key from behind the painting');
  if (state.doorOpen) deeds.push('unlocked the storeroom door');
  if (state.lampLit) deeds.push('lit the lamp, and the ship answered');
  if (deeds.length === 0) return 'nothing yet — the night is young';
  if (deeds.length === 1) return deeds[0];
  const last = deeds.pop();
  return `${deeds.join(', ')} and ${last}`;
}

// The goals still open, as short phrases, in story order. The title bar
// counts them; a future hint panel could list them one by one.
export function remainingGoals(state) {
  const goals = [];
  if (!state.hasMatches) goals.push('find matches');
  if (!state.hasKey) goals.push('find the brass key');
  if (!state.doorOpen) goals.push('unlock the storeroom door');
  if (!state.lampLit) goals.push('light the lamp');
  return goals;
}
