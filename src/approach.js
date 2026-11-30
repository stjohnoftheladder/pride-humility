// Entry is a short, steady approach, never a keyboard puzzle. A visit stays
// latched until the player walks clear, so leaving cannot reopen the same visit.
export class Approach {
  constructor() {
    this.visited = new Set();
    this.pending = null;
    this.elapsed = 0;
  }

  suppress(id, pos, targets) {
    this.visited.add(id);
    // Nearby entrances must not take turns opening when a conversation closes.
    for (const target of targets) {
      if (Math.hypot(pos.x - target.x, pos.z - target.z) < target.radius + 1.5) this.visited.add(target.id);
    }
    this.pending = null;
    this.elapsed = 0;
  }

  update(dt, pos, targets, enabled = true) {
    if (enabled) for (const id of this.visited) {
      const target = targets.find(t => t.id === id);
      if (!target || Math.hypot(pos.x - target.x, pos.z - target.z) > target.radius + 1.5) this.visited.delete(id);
    }
    let nearest = null, distance = Infinity;
    if (enabled) for (const target of targets) {
      const d = Math.hypot(pos.x - target.x, pos.z - target.z);
      if (!this.visited.has(target.id) && d < target.radius && d < distance && target.available()) {
        nearest = target;
        distance = d;
      }
    }
    if (!nearest || nearest.id !== this.pending) {
      this.pending = nearest?.id ?? null;
      this.elapsed = 0;
    }
    if (!nearest) return;
    this.elapsed += dt;
    if (this.elapsed < 0.2) return;
    this.suppress(nearest.id, pos, targets);
    nearest.enter();
  }
}
