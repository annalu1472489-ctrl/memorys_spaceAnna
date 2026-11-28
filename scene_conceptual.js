class scene_conceptual {
  constructor() {
    this.w = 0;
    this.h = 0;
    this.pool = { x: 0, y: 0, rx: 0, ry: 0 };
    this.words = [];
    this.refs = [];
    this.ripples = [];
    this.splashes = [];
    this.word_pool = ['silence', 'breath', 'pause', 'distance', 'memory', 'space', 'nostalgia'];
    this.timer = 0;
    this.gap = 520;
    this.enter_ms = 0;
    this.last_mx = -999;
    this.last_my = -999;
    this.last_rip = 0;
    this.t = 0;
  }

  resize(w, h) {
    this.w = w;
    this.h = h;
    this.pool.x = w * 0.5;
    this.pool.y = h * 0.782;
    this.pool.rx = w * 0.335;
    this.pool.ry = h * 0.092;
  }

  enter() {
    this.words = [];
    this.refs = [];
    this.ripples = [];
    this.splashes = [];
    this.timer = 0;
    this.gap = 420;
    this.enter_ms = millis();
    for (let i = 0; i < 22; i++) {
      const wd = this.make_word();
      wd.y = random(0, this.pool.y - 40);
      wd.al *= 0.9;
      this.words.push(wd);
    }
    for (let i = 0; i < 3; i++) {
      this.ripples.push({
        x: this.pool.x + random(-this.pool.rx * 0.4, this.pool.rx * 0.4),
        y: this.pool.y,
        r: random(20, 90),
        a: random(0.06, 0.14),
        sp: random(0.28, 0.5)
      });
    }
  }

  make_word() {
    const s = this.word_pool[floor(random(this.word_pool.length))];
    const bias = random(-1, 1) + random(-1, 1) + random(-1, 1);
    const x = this.pool.x + bias * this.w * 0.10;
    return {
      s: s,
      x: constrain(x, this.w * 0.08, this.w * 0.92),
      y: -30,
      vy: random(0.5, 1.0),
      sz: random(this.w * 0.0074, this.w * 0.0162),
      al: random(52, 132),
      sw: random(TWO_PI),
      sws: random(0.004, 0.01)
    };
  }

  moved(mx, my) {
    if (dist(mx, my, this.last_mx, this.last_my) < 8) return;
    if (millis() - this.last_rip < 110) return;
    this.last_rip = millis();
    this.last_mx = mx;
    this.last_my = my;
    this.ripples.push({ x: mx, y: this.surface_y(mx), r: 5, a: 0.22, sp: 0.9 });
    if (this.ripples.length > 30) this.ripples.shift();
  }

  pressed() {}

  surface_y(x) {
    const dx = (x - this.pool.x) / this.pool.rx;
    if (abs(dx) >= 1) return this.pool.y;
    return this.pool.y - this.pool.ry * sqrt(1 - dx * dx);
  }

  spawn_word() {
    this.words.push(this.make_word());
  }

  update() {
    this.t += deltaTime;
    this.timer += deltaTime;
    if (this.timer > this.gap) {
      this.timer = 0;
      this.gap = random(130, 340);
      this.spawn_word();
      if (random() < 0.55) this.spawn_word();
    }

    for (let i = this.words.length - 1; i >= 0; i--) {
      const w = this.words[i];
      w.y += w.vy * (deltaTime / 16.67);
      w.x += sin(this.t * w.sws + w.sw) * 0.18;
      if (w.y >= this.surface_y(w.x) - 4) this.hit_water(w, i);
    }

    for (let i = this.refs.length - 1; i >= 0; i--) {
      this.refs[i].age += deltaTime;
      if (this.refs[i].age > this.refs[i].life) this.refs.splice(i, 1);
    }

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.r += r.sp * (deltaTime / 16.67);
      r.a -= 0.0016 * (deltaTime / 16.67);
      if (r.a <= 0) this.ripples.splice(i, 1);
    }

    for (let i = this.splashes.length - 1; i >= 0; i--) {
      const s = this.splashes[i];
      s.x += s.vx * (deltaTime / 16.67);
      s.y += s.vy * (deltaTime / 16.67);
      s.vy += 0.03 * (deltaTime / 16.67);
      s.life -= deltaTime;
      if (s.life <= 0) this.splashes.splice(i, 1);
    }
  }

  hit_water(w, i) {
    this.words.splice(i, 1);
    const ix = constrain(w.x, this.pool.x - this.pool.rx * 0.9, this.pool.x + this.pool.rx * 0.9);
    this.refs.push({
      s: w.s,
      x: ix,
      sz: w.sz,
      age: 0,
      life: random(6400, 9600),
      seed: random(TWO_PI),
      al: w.al * 0.62
    });
    this.ripples.push({ x: ix, y: this.surface_y(ix), r: 4, a: 0.24, sp: 0.62 });
    for (let k = 0; k < 7; k++) {
      this.splashes.push({
        x: ix + random(-10, 10),
        y: this.surface_y(ix) + random(-2, 3),
        vx: random(-1.2, 1.2),
        vy: random(-1.4, -0.2),
        life: random(420, 1000),
        max: 1000,
        sz: random(1, 2.4)
      });
    }
  }

  ripple_shift(x) {
    let off = 0;
    for (let i = 0; i < this.ripples.length; i++) {
      const r = this.ripples[i];
      const dx = x - r.x;
      const rr = max(10, r.r);
      if (abs(dx) < rr) {
        const f = 1 - abs(dx) / rr;
        off += sin(dx * 0.055 + this.t * 0.004 + i) * r.a * 52 * f * f;
      }
    }
    return off;
  }

  draw() {
    this.draw_bg();
    this.draw_pool();
    this.draw_refs();
    this.draw_mist();
    this.draw_ripples();
    this.draw_words();
    this.draw_splashes();
    this.draw_hint();
  }

  draw_bg() {
    const ctx = drawingContext;
    const g = ctx.createLinearGradient(0, 0, 0, this.h);
    g.addColorStop(0, '#080d11');
    g.addColorStop(0.45, '#101820');
    g.addColorStop(0.78, '#1a242c');
    g.addColorStop(1, '#141c23');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, this.w, this.h);

    const hz = ctx.createLinearGradient(0, this.h * 0.40, 0, this.h * 0.82);
    hz.addColorStop(0, 'rgba(96,126,146,0)');
    hz.addColorStop(0.75, 'rgba(104,136,156,0.09)');
    hz.addColorStop(1, 'rgba(104,136,156,0)');
    ctx.fillStyle = hz;
    ctx.fillRect(0, this.h * 0.40, this.w, this.h * 0.42);
  }

  draw_pool() {
    const p = this.pool;
    const ctx = drawingContext;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(1, p.ry / p.rx);
    ctx.beginPath();
    const steps = 96;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TWO_PI;
      const n = noise(cos(a) * 1.2 + 3.1, sin(a) * 1.2 + 7.4, 1.5);
      const r = p.rx * (0.85 + 0.28 * n);
      const x = cos(a) * r;
      const y = sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    const g = ctx.createRadialGradient(0, 0, p.rx * 0.04, 0, 0, p.rx);
    g.addColorStop(0, 'rgba(112,146,168,0.24)');
    g.addColorStop(0.5, 'rgba(86,116,136,0.18)');
    g.addColorStop(0.85, 'rgba(56,80,96,0.09)');
    g.addColorStop(1, 'rgba(36,52,64,0.012)');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = 'rgba(152,180,198,0.055)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.rx * 0.99, p.ry * 0.99, 0, 0, TWO_PI);
    ctx.clip();
    for (let i = 0; i < 20; i++) {
      const yy = p.y - p.ry + (i / 19) * p.ry * 2;
      const k = 1 - abs(yy - p.y) / p.ry;
      ctx.strokeStyle = 'rgba(162,192,210,' + (0.012 + 0.032 * k) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      let first = true;
      for (let x = p.x - p.rx * 1.05; x <= p.x + p.rx * 1.05; x += 14) {
        const wy = yy + sin(x * 0.019 + this.t * 0.0009 + i * 1.3) * (1.1 + k * 1.6);
        if (first) {
          ctx.moveTo(x, wy);
          first = false;
        } else {
          ctx.lineTo(x, wy);
        }
      }
      ctx.stroke();
    }
    const sheen = ctx.createLinearGradient(0, p.y - p.ry, 0, p.y);
    sheen.addColorStop(0, 'rgba(178,206,224,0.09)');
    sheen.addColorStop(1, 'rgba(178,206,224,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(p.x - p.rx, p.y - p.ry, p.rx * 2, p.ry);
    ctx.restore();
  }

  draw_mist() {
    const p = this.pool;
    const ctx = drawingContext;
    ctx.save();
    const g = ctx.createLinearGradient(0, p.y - p.ry * 1.8, 0, p.y + p.ry * 0.3);
    g.addColorStop(0, 'rgba(120,150,170,0)');
    g.addColorStop(0.55, 'rgba(124,154,172,0.075)');
    g.addColorStop(1, 'rgba(120,150,170,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, p.y - p.ry * 1.8, this.w, p.ry * 2.1);
    ctx.restore();
  }

  draw_refs() {
    push();
    textAlign(CENTER, BASELINE);
    for (let i = 0; i < this.refs.length; i++) {
      const r = this.refs[i];
      const k = r.age / r.life;
      let a = r.al * (1 - ease_in_out(k));
      if (k < 0.12) a *= k / 0.12;
      const shift = sin(this.t * 0.0013 + r.seed) * 5 + this.ripple_shift(r.x);
      const bob = sin(this.t * 0.0011 + r.seed) * 2;
      push();
      translate(r.x + shift * 0.7, this.surface_y(r.x) + 14 + bob + k * 16);
      scale(1, -0.62);
      textSize(r.sz * 0.92);
      noStroke();
      fill(176, 198, 214, a * 0.8);
      text(r.s, 0, -8);
      pop();
    }
    pop();
  }

  draw_ripples() {
    noFill();
    for (let i = 0; i < this.ripples.length; i++) {
      const r = this.ripples[i];
      const ry = r.r * 0.28;
      stroke(160, 190, 208, r.a * 210);
      strokeWeight(1);
      ellipse(r.x, r.y, r.r * 2, ry * 2);
      if (r.r > 30) {
        stroke(150, 182, 202, r.a * 90);
        ellipse(r.x, r.y, r.r * 1.4, ry * 1.4);
      }
    }
    noStroke();
  }

  draw_words() {
    push();
    textAlign(CENTER, BASELINE);
    noStroke();
    for (let i = 0; i < this.words.length; i++) {
      const w = this.words[i];
      const appear = constrain(w.y / 60, 0, 1);
      const above = constrain((this.surface_y(w.x) - w.y) / 160, 0, 1);
      textSize(w.sz);
      fill(198, 214, 226, w.al * appear * (0.32 + above * 0.68));
      text(w.s, w.x, w.y);
    }
    pop();
  }

  draw_splashes() {
    noStroke();
    for (let i = 0; i < this.splashes.length; i++) {
      const s = this.splashes[i];
      const f = constrain(s.life / s.max, 0, 1);
      fill(186, 208, 222, 140 * f);
      ellipse(s.x, s.y, s.sz, s.sz);
    }
  }

  draw_hint() {
    const t = constrain((millis() - this.enter_ms) / 1800, 0, 1);
    const ctx = drawingContext;
    ctx.save();
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(constrain(this.w * 0.0092, 10.5, 13));
    ctx.letterSpacing = '2.4px';
    fill(176, 192, 204, 118 * ease_out(t));
    text('Words dissolve into the void.', this.w / 2, this.h - 86);
    ctx.restore();
  }
}
