// Compte à rebours. On ne compte pas les « tics » (setInterval peut prendre du
// retard, surtout quand l'onglet est en arrière-plan) : on compare l'heure
// actuelle à l'heure de fin prévue.

export class Countdown {
  constructor(sec, onTick, onEnd) {
    this.endAt = performance.now() + sec * 1000;
    this.onTick = onTick; this.onEnd = onEnd;
    this.id = setInterval(() => this.tick(), 200);
    this.tick();
  }
  left() { return Math.max(0, (this.endAt - performance.now()) / 1000); }
  tick() {
    const l = this.left();
    this.onTick(Math.ceil(l));
    if (l <= 0) { this.stop(); this.onEnd(); }
  }
  stop() { clearInterval(this.id); }
}
