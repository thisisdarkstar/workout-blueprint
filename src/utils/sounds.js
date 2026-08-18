import { Audio } from 'expo-av';

const VOLUMES = { tick: 0.4, phase: 0.6, finish: 0.8 };

const sounds = { tick: null, phase: null, finish: null };
let ready = false;

async function init() {
  try {
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
    });
    const entries = await Promise.all([
      Audio.Sound.createAsync(require('../../assets/sounds/tick.wav'), { volume: VOLUMES.tick }),
      Audio.Sound.createAsync(require('../../assets/sounds/phase.wav'), { volume: VOLUMES.phase }),
      Audio.Sound.createAsync(require('../../assets/sounds/finish.wav'), { volume: VOLUMES.finish }),
    ]);
    sounds.tick = entries[0].sound;
    sounds.phase = entries[1].sound;
    sounds.finish = entries[2].sound;
    ready = true;
  } catch (e) {
    // Audio unavailable (e.g. running in an environment without expo-av native code) — stay silent.
    ready = false;
  }
}

init();

let enabled = true;

export function setSoundsEnabled(value) {
  enabled = !!value;
}

export function isSoundsEnabled() {
  return enabled;
}

async function play(name) {
  if (!enabled || !ready || !sounds[name]) return;
  try {
    await sounds[name].replayAsync();
  } catch (e) {
    // ignore playback errors — never let audio break the timer
  }
}

export function playTick() {
  play('tick');
}

export function playPhase() {
  play('phase');
}

export function playFinish() {
  play('finish');
}
