// Titresim koprusu: iOS kabugunda CoreHaptics, tarayicida (varsa) navigator.vibrate.
const VIB = { pick: 8, slot: 5, drop: 14, nope: [12, 40, 12], press: 10, tick: 4, arrive: 16, coin: 6, harmony: [8, 30, 14], chaos: [50, 30, 70, 30, 40], love: [8, 60, 8], warn: [10, 60, 10], star: 20 };
export const haptics = {
  on: true,
  play(name, power = 1) {
    if (!this.on) return;
    const h = globalThis.webkit?.messageHandlers?.haptic;
    if (h) h.postMessage({ name, power }); else if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(VIB[name] || 8);
  },
};
