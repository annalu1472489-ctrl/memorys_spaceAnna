const LETTER_P1 = 'Dear family,\nI have been carrying a quiet gap inside me for a long time.\nI live far from the warm light of our dining table, far from the ordinary daily trivialities that I once took for granted. In a foreign city, everything is new, fast, and unfamiliar. I grow independent, calm, and quiet, but I also grow empty.';
const LETTER_P2 = 'I miss the ordinary warmth that no longer surrounds me.\nI miss the sound of daily conversation, the soft light at dusk, the simple peace of being accompanied. These gentle moments cannot be brought with me, they can only be kept in memory.\nTime moves forward, but my longing stays in the past.';
const LETTER_P3 = 'This letter is all my unspoken words, my untold tenderness, and the empty space I cannot fill.\nI burn this letter not to forget, but to let my longing turn into light and ash, floating gently in the gap between distance and home.\nWith all my softest thoughts\n—— Your child';
const BURN_MS = 26000;

class scene_metaphor {
  constructor() {
    this.w = 0;
    this.h = 0;
    this.paras = [LETTER_P1, LETTER_P2, LETTER_P3];
    this.rows = [];
    this.enter_ms = millis();
    this.ig = false;
    this.burn_ms = 0;
    this.burn_r = 0;
    this.max_r = 900;
    this.sparks = [];
    this.ash = [];
    this.done = false;
    this.done_ms = 0;
    this.sheet_g = null;
    this.img = new Image();
    this.img_ok = false;
    this.img.onload = () => { this.img_ok = true; };
    this.img.src = 'images/jia_ting_zhao_pian.jpg';
  }

  resize(w, h) {
    this.w = w;
    this.h = h;
    this.sw = w * 0.66;
    this.sh = h * 0.80;
    this.sx = w * 0.5;
    this.sy = h * 0.475;
    this.pad = this.sw * 0.078;
    this.fx = w * 0.5;
    this.fy = h * 0.452;
    const c1 = dist(this.fx, this.fy, 0, 0);
    const c2 = dist(this.fx, this.fy, w, 0);
    const c3 = dist(this.fx, this.fy, 0, h);
    const c4 = dist(this.fx, this.fy, w, h);
    this.max_r = max(max(c1, c2), max(c3, c4)) * 1.06;
    this.photo = { x: w * 0.752, y: h * 0.802, w: w * 0.16, h: h * 0.19, rot: -8 };
    this.build_clip();
    this.build_sheet();
  }

  build_clip() {
    const path = new Path2D();
    const add_rect = (cx, cy, wid, hei, deg) => {
      const a = radians(deg);
      const ca = cos(a);
      const sa = sin(a);
      const hw = wid / 2;
      const hh = hei / 2;
      const cs = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]];
      for (let i = 0; i < 4; i++) {
        const x = cx + cs[i][0] * ca - cs[i][1] * sa;
        const y = cy + cs[i][0] * sa + cs[i][1] * ca;
        if (i === 0) path.moveTo(x, y);
        else path.lineTo(x, y);
      }
      path.closePath();
    };
    add_rect(this.sx, this.sy, this.sw, this.sh, -1.2);
    add_rect(this.photo.x, this.photo.y, this.photo.w, this.photo.h, this.photo.rot);
    this.clip_path = path;
  }

  build_sheet() {
    this.sheet_g = createGraphics(max(2, round(this.sw)), max(2, round(this.sh)));
    this.sheet_g.pixelDensity(1);
    const g = this.sheet_g;
    const gw = g.width;
    const gh = g.height;
    const pad = this.pad;
    const avail_w = gw - pad * 2;
    const avail_h = gh - pad * 2;
    let fs = 30;
    let rows = [];
    for (let k = 0; k < 14; k++) {
      g.textSize(fs);
      g.textFont('Georgia');
      rows = [];
      for (let i = 0; i < this.paras.length; i++) {
        const part = wrap_rows(g, this.paras[i], avail_w);
        for (let j = 0; j < part.length; j++) rows.push(part[j]);
        rows.push({ s: '', last: true });
      }
      if (rows.length * fs * 1.95 <= avail_h) break;
      fs *= 0.94;
    }
    const lead = min(avail_h / rows.length, fs * 2.5);
    this.fs = fs;
    this.lead = lead;

    g.background(233, 224, 207);
    const ctx = g.drawingContext;
    ctx.save();
    const grd = ctx.createLinearGradient(0, 0, gw, gh);
    grd.addColorStop(0, 'rgba(255,250,238,0.34)');
    grd.addColorStop(0.55, 'rgba(255,250,238,0)');
    grd.addColorStop(1, 'rgba(180,160,128,0.24)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, gw, gh);
    ctx.restore();

    for (let i = 0; i < 6; i++) {
      const n1 = noise(i * 3.3, 1.7);
      const n2 = noise(i * 5.1, 6.2);
      g.noStroke();
      g.fill(172, 148, 114, 7 + n1 * 8);
      g.ellipse(n1 * gw, n2 * gh, 70 + n1 * 210, 46 + n2 * 140);
    }

    g.noStroke();
    g.fill(54, 43, 32, 228);
    g.textAlign(LEFT, TOP);
    g.textSize(fs);
    for (let i = 0; i < rows.length; i++) {
      if (!rows[i].s.length) continue;
      draw_justified(g, rows[i].s, pad, pad + i * lead, avail_w, !rows[i].last);
    }

    g.noFill();
    g.stroke(176, 156, 124, 80);
    g.strokeWeight(1);
    g.rect(0.5, 0.5, gw - 1, gh - 1);
    g.noStroke();
  }

  enter() {
    this.enter_ms = millis();
    this.ig = false;
    this.burn_ms = 0;
    this.burn_r = 0;
    this.sparks = [];
    this.ash = [];
    this.done = false;
    this.done_ms = 0;
  }

  moved() {}

  pressed() {
    if (!this.ig) {
      this.ig = true;
      this.burn_ms = 0;
    }
  }

  update() {
    if (this.ig && !this.done) {
      this.burn_ms += deltaTime;
      const p = constrain(this.burn_ms / BURN_MS, 0, 1);
      this.burn_r = this.max_r * pow(p, 1.32);
      for (let i = 0; i < 4; i++) this.spawn_spark();
      if (this.burn_r >= this.max_r * 0.995) {
        this.done = true;
        this.done_ms = millis();
      }
    }
    if (this.done && this.burn_r < this.max_r * 1.5) this.burn_r += deltaTime * 0.35;

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx + sin(s.ph + frameCount * 0.02) * 0.22;
      s.y += s.vy;
      s.vy -= 0.0035;
      s.life -= deltaTime;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }
    for (let i = this.ash.length - 1; i >= 0; i--) {
      const a = this.ash[i];
      a.x += a.vx + sin(a.ph + frameCount * 0.012) * 0.3;
      a.y += a.vy;
      a.life -= deltaTime;
      if (a.life <= 0) this.ash.splice(i, 1);
    }
    if (this.ig && !this.done && random() < 0.4) this.spawn_ash();
  }

  rim_point(ang, t) {
    const n1 = noise(cos(ang) * 2.2 + 4.2, sin(ang) * 2.2 + 8.7, t * 0.0032);
    const n2 = noise(cos(ang) * 4.4 + 11.3, sin(ang) * 4.4 + 2.9, t * 0.008);
    const n3 = noise(cos(ang) * 9.2 + 21.7, sin(ang) * 9.2 + 5.1, t * 0.014);
    const asym = 1 + 0.10 * sin(ang * 1.7 + 1.2) + 0.055 * sin(ang * 3.1 - 0.7);
    return this.burn_r * asym * (0.82 + 0.22 * n1 + 0.095 * n2 + 0.045 * n3);
  }

  spawn_spark() {
    if (this.sparks.length > 420 || this.burn_r < 8) return;
    const ang = random(TWO_PI);
    const rr = this.rim_point(ang, frameCount) * random(0.35, 0.97);
    this.sparks.push({
      x: this.fx + cos(ang) * rr,
      y: this.fy + sin(ang) * rr,
      vx: random(-0.16, 0.16),
      vy: random(-0.85, -0.2),
      s: random(0.8, 2.3),
      life: random(1400, 4200),
      max: 4200,
      ph: random(TWO_PI)
    });
  }

  spawn_ash() {
    if (this.ash.length > 120 || this.burn_r < 8) return;
    const ang = random(TWO_PI);
    const rr = this.rim_point(ang, frameCount);
    this.ash.push({
      x: this.fx + cos(ang) * rr,
      y: this.fy + sin(ang) * rr,
      vx: random(-0.28, 0.28),
      vy: random(-0.7, -0.2),
      s: random(1.6, 4.2),
      life: random(3000, 8000),
      max: 8000,
      ph: random(TWO_PI)
    });
  }

  draw() {
    const t = millis() - this.enter_ms;
    this.draw_bg();
    this.draw_sheet();
    this.draw_photo();
    this.draw_match(t);
    this.draw_burn();
    if (this.ig) this.draw_flame();
    this.draw_ash();
    this.draw_sparks();
    if (this.done) this.draw_final();
    this.draw_hint();
  }

  draw_bg() {
    const ctx = drawingContext;
    const g = ctx.createRadialGradient(this.w * 0.5, this.h * 0.44, 60, this.w * 0.5, this.h * 0.44, max(this.w, this.h) * 0.78);
    g.addColorStop(0, 'rgba(92,88,82,1)');
    g.addColorStop(0.52, 'rgba(60,58,54,1)');
    g.addColorStop(1, 'rgba(20,19,18,1)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, this.w, this.h);
  }

  draw_sheet() {
    push();
    translate(this.sx, this.sy);
    rotate(radians(-1.2));
    noStroke();
    fill(0, 0, 0, 78);
    rect(-this.sw / 2 + 10, -this.sh / 2 + 15, this.sw, this.sh, 2);
    if (this.sheet_g) image(this.sheet_g, -this.sw / 2, -this.sh / 2, this.sw, this.sh);
    pop();
  }

  draw_photo() {
    const pw = this.photo.w;
    const ph = this.photo.h;
    const px = this.photo.x;
    const py = this.photo.y;
    push();
    translate(px, py);
    rotate(radians(this.photo.rot));
    noStroke();
    fill(0, 0, 0, 90);
    rect(-pw / 2 + 7, -ph / 2 + 12, pw, ph, 1);
    fill(232, 226, 214);
    rect(-pw / 2, -ph / 2, pw, ph, 1);
    const pad = pw * 0.055;
    if (this.img_ok) {
      const ctx = drawingContext;
      ctx.save();
      ctx.filter = 'saturate(0.26) brightness(1.04) contrast(0.86)';
      ctx.drawImage(this.img, -pw / 2 + pad, -ph / 2 + pad, pw - pad * 2, ph - pad * 2.5);
      ctx.restore();
      fill(198, 176, 142, 34);
      rect(-pw / 2 + pad, -ph / 2 + pad, pw - pad * 2, ph - pad * 2.5);
    } else {
      fill(140, 134, 126);
      rect(-pw / 2 + pad, -ph / 2 + pad, pw - pad * 2, ph - pad * 2.5);
    }
    fill(86, 70, 54, 150);
    textAlign(CENTER, BOTTOM);
    textSize(constrain(pw * 0.062, 8, 11));
    ctx_letter('1.6px');
    text('2009', 0, ph / 2 - pad * 0.5);
    ctx_letter('0px');
    pop();
  }

  draw_match(t) {
    const fall = ease_out(constrain(t / 2100, 0, 1));
    const hx = this.fx;
    const hy = lerp(-this.h * 0.2, this.fy, fall) + sin(frameCount * 0.017) * 2;
    this.hx = hx;
    this.hy = hy;
    push();
    translate(hx, hy);
    rotate(-0.28);
    noStroke();
    fill(0, 0, 0, 55);
    rect(-3.2 + 6, -this.h * 0.13 + 7, 6.4, this.h * 0.13, 2);
    fill(186, 160, 122);
    rect(-3.2, -this.h * 0.13, 6.4, this.h * 0.13, 2);
    fill(204, 181, 147);
    rect(-1, -this.h * 0.13, 1.2, this.h * 0.13, 1);
    fill(112, 52, 38);
    ellipse(0, 0, 11, 14);
    fill(150, 78, 56);
    ellipse(-1, -3, 5.5, 6.5);
    pop();
  }

  build_rim_points() {
    const pts = [];
    const steps = 176;
    for (let i = 0; i <= steps; i++) {
      const ang = (i / steps) * TWO_PI;
      const rr = this.rim_point(ang, frameCount);
      pts.push([this.fx + cos(ang) * rr, this.fy + sin(ang) * rr]);
    }
    return pts;
  }

  path_rim(pts) {
    const ctx = drawingContext;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }

  draw_burn() {
    if (this.burn_r < 4) return;
    const ctx = drawingContext;
    const pts = this.build_rim_points();
    const last = pts.length - 1;

    ctx.save();
    if (this.clip_path) ctx.clip(this.clip_path);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const lr = this.burn_r * 1.42 + 90;
    const lg = ctx.createRadialGradient(this.fx, this.fy, this.burn_r * 0.96, this.fx, this.fy, lr);
    lg.addColorStop(0, 'rgba(255,110,26,0.055)');
    lg.addColorStop(0.45, 'rgba(255,92,18,0.022)');
    lg.addColorStop(1, 'rgba(255,80,10,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, this.w, this.h);
    ctx.restore();

    ctx.save();
    this.path_rim(pts);
    for (let k = 0; k < 16; k++) {
      const wdt = 4 + k * 8.4;
      const a = 0.046 * (1 - k / 17);
      ctx.strokeStyle = 'rgba(54,31,15,' + a + ')';
      ctx.lineWidth = wdt;
      ctx.stroke();
    }
    for (let i = 0; i < 30; i++) {
      const p = pts[floor((i / 30) * last)];
      const dx = p[0] - this.fx;
      const dy = p[1] - this.fy;
      const len = max(1, sqrt(dx * dx + dy * dy));
      const out = noise(i * 1.9, 2.3) * 92 - 10;
      const rr = 34 + noise(i * 3.1, 7.7) * 76;
      const a = 0.02 + noise(i * 0.9, frameCount * 0.011) * 0.042;
      const bx = p[0] + (dx / len) * out;
      const by = p[1] + (dy / len) * out;
      const bgr = ctx.createRadialGradient(bx, by, 1, bx, by, rr);
      bgr.addColorStop(0, 'rgba(52,31,15,' + a + ')');
      bgr.addColorStop(1, 'rgba(52,31,15,0)');
      ctx.fillStyle = bgr;
      ctx.beginPath();
      ctx.arc(bx, by, rr, 0, TWO_PI);
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    this.path_rim(pts);
    ctx.fillStyle = 'rgba(11,8,7,0.985)';
    ctx.fill();
    ctx.lineWidth = 9;
    ctx.strokeStyle = 'rgba(56,26,10,0.62)';
    ctx.stroke();
    ctx.restore();

    ctx.save();
    this.path_rim(pts);
    ctx.clip();
    const igr = ctx.createRadialGradient(this.fx, this.fy, this.burn_r * 0.4, this.fx, this.fy, this.burn_r * 1.1);
    igr.addColorStop(0, 'rgba(46,24,10,0)');
    igr.addColorStop(0.68, 'rgba(44,22,9,0.14)');
    igr.addColorStop(0.92, 'rgba(64,28,7,0.34)');
    igr.addColorStop(1, 'rgba(88,34,6,0.5)');
    ctx.fillStyle = igr;
    ctx.fillRect(0, 0, this.w, this.h);
    ctx.restore();

    ctx.save();
    for (let i = 0; i < 150; i++) {
      const p = pts[floor((i / 150) * last)];
      const dx = p[0] - this.fx;
      const dy = p[1] - this.fy;
      const len = max(1, sqrt(dx * dx + dy * dy));
      const inward = 8 + noise(i * 2.4, 5.5) * 86;
      const rr = 1.6 + noise(i * 4.7, 1.2) * 8;
      const a = 0.015 + noise(i * 1.1, frameCount * 0.009) * 0.05;
      ctx.fillStyle = 'rgba(96,84,72,' + a + ')';
      ctx.beginPath();
      ctx.arc(p[0] - (dx / len) * inward, p[1] - (dy / len) * inward, rr, 0, TWO_PI);
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    this.path_rim(pts);
    ctx.lineWidth = 46;
    ctx.strokeStyle = 'rgba(74,16,3,0.12)';
    ctx.stroke();

    this.path_rim(pts);
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = 'rgba(255,108,26,0.40)';
    ctx.shadowColor = 'rgba(255,88,12,0.9)';
    ctx.shadowBlur = 24;
    ctx.stroke();
    ctx.shadowBlur = 0;

    for (let i = 0; i < 132; i++) {
      const i0 = floor((i / 132) * last);
      const i1 = min(last, i0 + 2);
      const nA = noise(i * 0.37, frameCount * 0.045);
      const a = nA * nA * 0.72;
      ctx.strokeStyle = 'rgba(255,' + round(128 + nA * 120) + ',' + round(38 + nA * 104) + ',' + a + ')';
      ctx.lineWidth = 1.4 + nA * 1.8;
      ctx.beginPath();
      ctx.moveTo(pts[i0][0], pts[i0][1]);
      ctx.lineTo(pts[i1][0], pts[i1][1]);
      ctx.stroke();
    }

    for (let i = 0; i < 54; i++) {
      const p = pts[floor(noise(i * 3.3, 1.7) * last)];
      const nA = noise(i * 1.7, frameCount * 0.06);
      if (nA < 0.42) continue;
      ctx.fillStyle = 'rgba(255,238,204,' + ((nA - 0.42) * 1.4) + ')';
      ctx.beginPath();
      ctx.arc(p[0], p[1], 0.7 + nA * 1.5, 0, TWO_PI);
      ctx.fill();
    }

    for (let i = 0; i < 26; i++) {
      const ang = noise(i * 2.9, frameCount * 0.006) * TWO_PI;
      const n = noise(i * 1.4, frameCount * 0.05);
      const rr = this.rim_point(ang, frameCount);
      const tx = this.fx + cos(ang) * rr;
      const ty = this.fy + sin(ang) * rr;
      const rad = 16 + n * 58;
      const gr = ctx.createRadialGradient(tx, ty, 1, tx, ty, rad);
      gr.addColorStop(0, 'rgba(255,172,92,' + (0.10 + n * 0.20) + ')');
      gr.addColorStop(0.45, 'rgba(255,104,26,' + (0.04 + n * 0.08) + ')');
      gr.addColorStop(1, 'rgba(255,76,14,0)');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(tx, ty, rad, 0, TWO_PI);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  }

  draw_flame() {
    const x = this.hx;
    const y = this.hy;
    const fade = this.done ? constrain(1 - (millis() - this.done_ms) / 2400, 0, 1) : constrain(1 - this.burn_ms / 9000, 0, 1);
    if (fade <= 0.01) return;
    const ctx = drawingContext;
    const fl = 0.9 + noise(frameCount * 0.035) * 0.24;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const gr = ctx.createRadialGradient(x, y - 16, 2, x, y - 16, 130 * fl);
    gr.addColorStop(0, 'rgba(255,198,132,' + (0.40 * fade) + ')');
    gr.addColorStop(0.34, 'rgba(255,142,64,' + (0.15 * fade) + ')');
    gr.addColorStop(1, 'rgba(255,110,40,0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(x, y - 16, 130 * fl, 0, TWO_PI);
    ctx.fill();
    ctx.restore();

    blendMode(ADD);
    noStroke();
    for (let i = 0; i < 9; i++) {
      const p = i / 8;
      const wob = (noise(i * 0.8, frameCount * 0.05) - 0.5) * 13 * p;
      const yy = y - 4 - p * 34 * fl;
      const ww = 17 * (1 - p * 0.6) * (0.82 + noise(i * 2.1, frameCount * 0.028) * 0.5);
      fill(255, 212 - p * 94, 156 - p * 116, (42 - p * 13) * fade);
      ellipse(x + wob, yy, ww, ww * 0.92);
    }
    fill(255, 243, 218, 58 * fade);
    ellipse(x + sin(frameCount * 0.05) * 1.1, y - 12, 9, 17);
    blendMode(BLEND);
  }

  draw_sparks() {
    if (!this.sparks.length) return;
    blendMode(ADD);
    noStroke();
    for (let i = 0; i < this.sparks.length; i++) {
      const s = this.sparks[i];
      const f = constrain(s.life / s.max, 0, 1);
      const tw = 0.55 + 0.45 * sin(frameCount * 0.09 + s.ph);
      fill(255, 168, 76, 205 * f * tw);
      ellipse(s.x, s.y, s.s, s.s);
      if (s.s > 1.6) {
        fill(255, 226, 170, 90 * f * tw);
        ellipse(s.x, s.y, s.s * 0.5, s.s * 0.5);
      }
    }
    blendMode(BLEND);
  }

  draw_ash() {
    if (!this.ash.length) return;
    noStroke();
    for (let i = 0; i < this.ash.length; i++) {
      const a = this.ash[i];
      const f = constrain(a.life / a.max, 0, 1);
      fill(122, 112, 100, 62 * f);
      ellipse(a.x, a.y, a.s, a.s * 0.72);
    }
  }

  draw_final() {
    const a = constrain((millis() - this.done_ms) / 3200, 0, 1);
    noStroke();
    fill(4, 4, 4, 255 * ease_out(a));
    rect(0, 0, this.w, this.h);
  }

  draw_hint() {
    const t = constrain((millis() - this.enter_ms) / 1800, 0, 1);
    const ctx = drawingContext;
    ctx.save();
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(constrain(this.w * 0.0092, 10.5, 13));
    ctx.letterSpacing = '2.4px';
    if (this.done) {
      const k = constrain(1 - (millis() - this.done_ms) / 5200, 0.14, 1);
      fill(148, 138, 126, 62 * k);
    } else {
      ctx.shadowColor = 'rgba(12,10,8,0.8)';
      ctx.shadowBlur = 10;
      fill(222, 212, 196, 150 * ease_out(t));
    }
    text('Longing turns into ash.', this.w / 2, this.h - 86);
    ctx.restore();
  }
}

function ctx_letter(v) {
  if (drawingContext && 'letterSpacing' in drawingContext) drawingContext.letterSpacing = v;
}

function wrap_rows(g, str, maxw) {
  const out = [];
  const paras = str.split('\n');
  for (let i = 0; i < paras.length; i++) {
    const words = paras[i].split(' ');
    let line = '';
    for (let k = 0; k < words.length; k++) {
      const test = line.length ? line + ' ' + words[k] : words[k];
      if (g.textWidth(test) > maxw && line.length) {
        out.push({ s: line, last: false });
        line = words[k];
      } else {
        line = test;
      }
    }
    if (line.length) out.push({ s: line, last: true });
  }
  return out;
}

function draw_justified(g, str, x, y, maxw, justify) {
  const words = str.split(' ');
  if (!justify || words.length < 2) {
    g.text(str, x, y);
    return;
  }
  let wsum = 0;
  for (let i = 0; i < words.length; i++) wsum += g.textWidth(words[i]);
  const gap = (maxw - wsum) / (words.length - 1);
  let cx = x;
  for (let i = 0; i < words.length; i++) {
    g.text(words[i], cx, y);
    cx += g.textWidth(words[i]) + gap;
  }
}
