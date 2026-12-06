// dialogue.js — every line Elias the lighthouse keeper says, plus the
// little memory that makes him feel alive: he remembers what the player
// already did and never repeats his first hello twice.
//
// The dialogue box shows one line at a time. `say()` sets the line and
// who is speaking; `lineFor()` picks the right line for a hotspot based on
// the puzzle state, so the same click says something new after progress.

export const SPEAKER_ELIAS = 'Elias, the keeper';
export const SPEAKER_NARRATOR = '';

// The line the game opens with — the funny one. Elias has talked to the
// radio more than to his own wife, and the radio answers back more often.
export const OPENING_LINE =
  "Forty years I've kept this light, and tonight's my last night. I've talked to this radio more than my own wife. The radio answers back more often.";

export function createDialogue() {
  return {
    speaker: SPEAKER_ELIAS,
    text: OPENING_LINE,
    // A short queue for follow-up lines (the radio's static, the ship).
    queue: [],
    // How far the typewriter has revealed the current line.
    shown: 0,
    done: false,
  };
}

export function say(dialogue, speaker, text) {
  dialogue.speaker = speaker;
  dialogue.text = text;
  dialogue.shown = 0;
  dialogue.done = false;
  dialogue.queue = [];
}

// Push a follow-up line to be shown after the current one finishes.
export function sayAfter(dialogue, speaker, text) {
  dialogue.queue.push({ speaker, text });
}

// Advance the typewriter by a few characters each frame. Returns true when
// the current line just finished and a queued line took its place.
export function advanceDialogue(dialogue) {
  if (dialogue.shown < dialogue.text.length) {
    dialogue.shown = Math.min(dialogue.text.length, dialogue.shown + 2);
    if (dialogue.shown >= dialogue.text.length) dialogue.done = true;
    return false;
  }
  if (dialogue.queue.length > 0) {
    const next = dialogue.queue.shift();
    say(dialogue, next.speaker, next.text);
    return true;
  }
  dialogue.done = true;
  return false;
}

export function visibleText(dialogue) {
  return dialogue.text.slice(0, dialogue.shown);
}

// ---- Lines picked by the game state. Elias remembers. ----

export function drawerLine(state) {
  if (state.hasMatches) {
    return "The drawer again? It's empty now, unless you fancy the dust. I keep the dust for sentimental reasons.";
  }
  if (state.drawerOpened) {
    return 'The drawer is open. Take the matches — the lamp won\'t light itself, and neither will I.';
  }
  return 'The desk drawer. Forty years of "I\'ll sort that later" lives in there.';
}

export function matchesLine(state) {
  if (state.hasKey) {
    return "Matches in one pocket, key in the other. You're starting to look like a keeper, kid. Don't let it go to your head.";
  }
  return "Matches! Good. Now — the lamp-room door is locked, and the key is somewhere in this room. I hid it where I'd never lose it. Then I forgot where that was.";
}

export function paintingLine(state) {
  if (state.hasKey) {
    return "That painting? My grandfather's ship, the Marigold. She sank in '52. Lovely frame, though. It hides things well. You'd know.";
  }
  if (state.paintingMoved) {
    return 'Behind the painting — a little brass hook, and on it, a key. I told you I hide things where I\'d never lose them.';
  }
  return "The Marigold, my grandfather's ship. She sank in '52. The frame hangs a little crooked these days... almost like something is hidden behind it.";
}

export function keyLine(state) {
  if (state.doorOpen) {
    return 'The key did its job. Keep it — a keeper always keeps his keys. It\'s the law. I made that law up just now.';
  }
  return 'The brass key! There she is. She opens the storeroom door, and the storeroom holds the lamp. Go on, then. The sea is waiting.';
}

export function doorLine(state) {
  if (state.doorOpen) {
    return 'The door stands open, the stairs climb to the lamp. One match, one flame, and forty years end the right way.';
  }
  if (state.hasKey) {
    return 'Locked, but you\'ve got the key. Turn it. Slowly. She sticks a little — like me, first thing in the morning.';
  }
  return "Locked. The storeroom holds the lamp mechanism, and the key... well. If I told you where it was, it wouldn't be hidden, would it?";
}

export function radioLine(state) {
  if (state.lampLit) {
    return '...did you hear that? The ship out there just blinked back. Three flashes. That means "thank you" in sailor. Or "nice lamp". Either way, I\'ll take it.';
  }
  if (!state.hasMatches) {
    return 'The radio only plays static and sea reports. The sea report says: storm, tonight. The static says: find matches, kid. Check the desk drawer.';
  }
  if (!state.hasKey) {
    return 'The radio says the storm hits at midnight. It does not say where the key is. Rude, honestly. Try the painting — things hide behind paintings in every story I\'ve ever heard.';
  }
  if (!state.doorOpen) {
    return 'The radio says: you have the key, the door is right there, and I am an old man who cannot open it himself. Go on.';
  }
  return 'The radio says the storm is coming. You have matches, the door is open, and the lamp is up those stairs. Light it, kid. Light it.';
}

export function lampLine(state) {
  if (state.lampLit) {
    return 'Look at her burn. Forty years, and she still lights on the first try. Like me, she just needed someone to ask nicely.';
  }
  if (!state.hasMatches) {
    return 'The lamp mechanism, cold and dark. No flame without matches — and I\'ve smoked my last one. The drawer, kid. The drawer.';
  }
  return 'The lamp is ready. Strike a match, hold it to the wick, and let the whole coast see us one more time.';
}

export function eliasChatLine(state) {
  state.chatsWithElias += 1;
  if (state.lampLit) {
    return "You did it, kid. When I'm gone, they'll say the light never went out — not once, not even on the last night. That's because of you. Now go home before the storm.";
  }
  if (state.chatsWithElias === 1) {
    return "Elias, keeper of this light for forty years. Tonight I retire, the lamp goes dark, and the sea... well, the sea doesn't care about my schedule. Neither does my back.";
  }
  if (state.hasMatches && !state.hasKey) {
    return 'You found the matches. See? You\'re a natural. Now the key — think like an old man who hides things. Where would I put a key and then forget it? Behind something I look at every day.';
  }
  if (state.hasKey && !state.doorOpen) {
    return 'Key in hand! The door is right there. Turn it slow — she sticks. Everything in this lighthouse sticks, including me.';
  }
  if (state.doorOpen) {
    return 'The door is open and the lamp is waiting. One match. That\'s all it takes. Make it count — forty years of ships are counting on it.';
  }
  // From the third chat on, Elias reminisces instead of repeating himself.
  // He has forty years of stories and, tonight, one listener.
  return reminisceLines[(state.chatsWithElias - 3) % reminisceLines.length];
}

// Forty years of stories, one per chat, in rotation.
const reminisceLines = [
  "In '78 a storm took the roof off and I slept under the lamp for a week. Warmest week of my life. The lamp snores, by the way. You get used to it.",
  "The Marigold in that painting? My grandfather sailed her. She sank in '52, and he swam home holding the ship's cat. The cat still visits, I swear.",
  "I once polished this brass door for six hours straight. Six hours! Then a gull landed on it. I respect that gull. He knew what he was doing.",
  "People ask what a keeper does all night. I watch the sea, I talk to the radio, and I wait. Mostly I wait. Waiting is the whole job, kid.",
];

export function hintLine(state) {
  if (!state.hasMatches) return 'Hint from Elias: "The matches are in the desk drawer, under the radio. I put them there in \'87 and never moved them. Mostly because I forgot."';
  if (!state.hasKey) return 'Hint from Elias: "The key is behind something I look at every day. Something with a ship on it. Something... painted."';
  if (!state.doorOpen) return 'Hint from Elias: "You have the key. The brass door is on the left. Turn it slow — she sticks, like me first thing in the morning."';
  if (!state.lampLit) return 'Hint from Elias: "The door is open. The brass switch is right inside the doorway. You have the matches. Light her up, kid."';
  return 'Hint from Elias: "She\'s lit. The ship answered. Go home, kid — the storm is coming, and I\'ve got a radio to talk to."';
}

// Between the static, the old radio sometimes catches a fragment of the
// sea report — a different one each time the player tunes it, in rotation.
const radioFragments = [
  '...sea report: winds rising after midnight, waves three metres off the point...',
  '...harbour master: all ships advised to watch for the point light tonight...',
  '...weather: a storm front, moving in from the west, arriving near midnight...',
  '...fishing fleet: the Marigold\'s granddaughter sails at dawn, God willing...',
  '...static... ...and if anyone can hear this, the light is still lit...',
];

export function radioStaticLine(state) {
  // The first tuning plays the first fragment, the second the next, and
  // so on, wrapping around after the last.
  const n = state.radioTunes || 1;
  return radioFragments[(n - 1) % radioFragments.length];
}

// The ending card, shown over the scene once the lamp burns and the ship
// answers with three flashes from the dark sea.
export const ENDING_TITLE = 'THE LIGHT IS LIT';
export const ENDING_TEXT =
  'Out on the black water, a ship answers with three slow flashes. Thank you, it says — in sailor, in light, in the only language the sea understands. Elias hangs up his cap. The last night ends the right way.';
