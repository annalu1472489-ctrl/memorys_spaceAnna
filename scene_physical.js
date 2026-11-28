class scene_physical {
  constructor() {
    this.w = 0;
    this.h = 0;
    this.img = new Image();
    this.img_ok = false;
    this.base = null;
    this.spot = null;
    this.pw = 0;
    this.ph = 0;
    this.px = 0;
    this.py = 0;
    this.sgw = 0;
    this.sgh = 0;
    this.tx = 0;
    this.ty = 0;
    this.sx = 0;
    this.sy = 0;
    this.rad = 150;
    this.t0 = 0;
    this.img.onload = () => {
      this.img_ok = true;
      this.build();
    };
    this.img.src = 'images/jia_ting_zhao_pian.jpg';
    this.people = [
      { nm: 'Lu xiaohang', yr: '1971', nx: 0.142, ny: 0.356 },
      { nm: 'Tao zhi qiang', yr: '1960', nx: 0.432, ny: 0.312 },
      { nm: 'Lei qiang', yr: '1960', nx: 0.556, ny: 0.278 },
      { nm: 'Tao jian cong', yr: '1995', nx: 0.372, ny: 0.418 },
      { nm: 'Lei yan fang', yr: '2020', nx: 0.250, ny: 0.452 },
      { nm: 'wu yan', yr: '1970', nx: 0.500, ny: 0.462 },
      { nm: 'Chen jian cong', yr: '1995', nx: 0.470, ny: 0.636 },
      { nm: 'Chen zhao rong', yr: '2024', nx: 0.618, ny: 0.478 },
      { nm: 'Lei Yong ming', yr: '2021', nx: 0.878, ny: 0.380 },
      { nm: 'Lei xue Xiong', yr: '1969', nx: 0.722, ny: 0.460 },
      { nm: 'Xu Xiang', yr: '2004', nx: 0.398, ny: 0.700 },
      { nm: 'Lei Xing', yr: '2001', nx: 0.556, ny: 0.742 },
      { nm: 'Lu Tianen', yr: '2006', nx: 0.622, ny: 0.712 }
    ];
    for (let i = 0; i < this.people.length; i++) this.people[i].a = 0;
  }

  resize(w, h) {
    this.w = w;
    this.h = h;
    this.tx = w * 0.5;
    this.ty = h * 0.45;
    this.sx = this.tx;
    this.sy = this.ty;
    this.rad = min(w, h) * 0.17;
    if (this.img_ok) this.build();
  }

  enter() {
    this.t0 = millis();
    for (let i = 0; i < this.people.length; i++) this.people[i].a = 0;
    this.sx = this.w * 0.5;
    this.sy = this.h * 0.45;
    this.tx = this.sx;
    this.ty = this.sy;
  }

  build() {
    if (!this.img_ok) return;
    const ir = this.img.width / this.img.height;
    this.pw = min(this.w * 0.96, this.h * 0.94 * ir);
    this.ph = this.pw / ir;
    this.px = (this.w - this.pw) / 2;
    this.py = (this.h - this.ph) / 2;

    this.base = createGraphics(max(2, round(this.w)), max(2, round(this.h)));
    this.base.pixelDensity(1);
    const bc = this.base.drawingContext;
    bc.clearRect(0, 0, this.w, this.h);
    bc.save();
    bc.filter = 'blur(42px) saturate(0.72) brightness(1.0)';
    draw_cover(bc, this.img, this.w, this.h);
    bc.restore();
    bc.filter = 'none';
    bc.fillStyle = 'rgba(72,55,39,0.14)';
    bc.fillRect(0, 0, this.w, this.h);

    bc.save();
    bc.filter = 'blur(' + (this.ph * 0.012).toFixed(1) + 'px) saturate(0.86) brightness(0.90)';
    bc.drawImage(this.img, this.px, this.py, this.pw, this.ph);
    bc.restore();
    bc.filter = 'none';
    bc.fillStyle = 'rgba(196,166,124,0.07)';
    bc.fillRect(this.px, this.py, this.pw, this.ph);

    const cx = this.w / 2;
    const cy = this.h / 2;
    const vg = bc.createRadialGradient(cx, cy * 0.92, min(this.w, this.h) * 0.30, cx, cy, max(this.w, this.h) * 0.80);
    vg.addColorStop(0, 'rgba(60,44,30,0)');
    vg.addColorStop(0.60, 'rgba(52,38,26,0.10)');
    vg.addColorStop(1, 'rgba(40,28,18,0.44)');
    bc.fillStyle = vg;
    bc.fillRect(0, 0, this.w, this.h);

    bc.fillStyle = 'rgba(240,224,199,0.055)';
    bc.fillRect(0, 0, this.w, this.h);

    const s = 0.85;
    this.sgw = max(2, round(this.pw * s));
    this.sgh = max(2, round(this.ph * s));
    this.spot = createGraphics(this.sgw, this.sgh);
    this.spot.pixelDensity(1);
  }

  moved(mx, my) {
    this.tx = mx;
    this.ty = my;
  }

  pressed(mx, my) {
    this.tx = mx;
    this.ty = my;
  }

  update() {
    this.sx = lerp(this.sx, this.tx, 0.085);
    this.sy = lerp(this.sy, this.ty, 0.085);
  }

  draw() {
    background(38, 31, 25);
    if (!this.img_ok || this.base === null) {
      fill(214, 200, 180, 120);
      textAlign(CENTER, CENTER);
      textSize(14);
      text('loading', this.w / 2, this.h / 2);
      return;
    }

    image(this.base, 0, 0, this.w, this.h);

    const breath = this.rad * (1 + sin(frameCount * 0.012) * 0.025);
    const g = this.spot;
    const ctx = g.drawingContext;
    const k = this.sgw / this.pw;
    const lx = (this.sx - this.px) * k;
    const ly = (this.sy - this.py) * k;
    const lr = breath * k;

    ctx.save();
    ctx.clearRect(0, 0, this.sgw, this.sgh);
    ctx.filter = 'contrast(1.08) saturate(1.08) brightness(1.06)';
    ctx.drawImage(this.img, 0, 0, this.sgw, this.sgh);
    ctx.filter = 'none';
    ctx.globalCompositeOperation = 'destination-in';
    const grd = ctx.createRadialGradient(lx, ly, lr * 0.30, lx, ly, lr);
    grd.addColorStop(0, 'rgba(0,0,0,1)');
    grd.addColorStop(0.52, 'rgba(0,0,0,0.97)');
    grd.addColorStop(0.80, 'rgba(0,0,0,0.42)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, this.sgw, this.sgh);
    ctx.globalCompositeOperation = 'source-over';
    ctx.restore();

    image(g, this.px, this.py, this.pw, this.ph);

    noFill();
    stroke(255, 246, 230, 16);
    strokeWeight(1);
    ellipse(this.sx, this.sy, breath * 2, breath * 2);
    stroke(255, 246, 230, 9);
    ellipse(this.sx, this.sy, breath * 2.14, breath * 2.14);
    noStroke();

    this.draw_people();
    this.draw_hint();
  }

  draw_people() {
    const fs = constrain(this.w * 0.0112, 11, 16);
    const ctx = drawingContext;
    push();
    textAlign(CENTER, BASELINE);
    for (let i = 0; i < this.people.length; i++) {
      const p = this.people[i];
      const px = this.px + p.nx * this.pw;
      const py = this.py + p.ny * this.ph;
      const d = dist(this.sx, this.sy, px, py);
      let target = 0;
      if (d < this.rad * 1.02) {
        target = map(d, this.rad * 1.02, this.rad * 0.55, 0.55, 1, true);
      }
      p.a = lerp(p.a, target, 0.045);
      if (p.a < 0.012) continue;

      const lift = (1 - p.a) * 9;
      ctx.save();
      ctx.shadowColor = 'rgba(26,18,12,0.85)';
      ctx.shadowBlur = 12;
      noStroke();
      fill(250, 244, 232, 240 * p.a);
      textSize(fs);
      text(p.nm, px, py - 58 - lift);
      fill(240, 229, 211, 176 * p.a);
      textSize(fs * 0.86);
      text(p.yr, px, py - 40 - lift);
      ctx.restore();
    }
    pop();
  }

  draw_hint() {
    const ctx = drawingContext;
    const t = constrain((millis() - this.t0) / 1800, 0, 1);
    ctx.save();
    ctx.letterSpacing = '2.4px';
    ctx.shadowColor = 'rgba(34,23,14,0.62)';
    ctx.shadowBlur = 12;
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(constrain(this.w * 0.0092, 10.5, 13));
    fill(250, 242, 228, 176 * ease_out(t));
    text('Move closer to remember.', this.w / 2, this.h - 96);
    ctx.restore();
  }
}
