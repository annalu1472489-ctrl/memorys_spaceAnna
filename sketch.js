let scene_list = [];
let cur_i = 0;
let trans = { on: false, t: 0, phase: 0, next: 0, col: [238, 231, 218] };
let grain_list = [];
let grain_i = 0;
let frame_n = 0;
let grain_size = 190;

const SCENE_TINT = [
  [238, 231, 218],
  [70, 68, 63],
  [24, 31, 38]
];
const CHAP_IDX = ['I', 'II', 'III'];
const CHAP_TXT = ['Physical', 'Metaphor', 'Conceptual'];

function setup() {
  const c = createCanvas(windowWidth, windowHeight);
  c.parent('stage');
  pixelDensity(1);
  frameRate(60);
  noiseDetail(3, 0.5);
  textFont('Georgia');

  build_grain();

  scene_list = [new scene_physical(), new scene_metaphor(), new scene_conceptual()];
  for (let i = 0; i < scene_list.length; i++) {
    scene_list[i].resize(width, height);
  }
  scene_list[0].enter();
  apply_theme(0);
  update_chap(0);
  bind_ui();
}

function draw() {
  frame_n++;
  const s = scene_list[cur_i];
  s.update();
  s.draw();
  draw_grain();
  if (trans.on) step_trans();
  draw_trans_mask();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  for (let i = 0; i < scene_list.length; i++) {
    scene_list[i].resize(width, height);
  }
}

function mouseMoved() {
  if (mouseX < 0 || mouseY < 0 || mouseX > width || mouseY > height) return;
  scene_list[cur_i].moved(mouseX, mouseY);
}

function mouseDragged() {
  if (mouseX < 0 || mouseY < 0 || mouseX > width || mouseY > height) return;
  scene_list[cur_i].moved(mouseX, mouseY);
}

function mousePressed() {
  if (!is_canvas_event()) return;
  scene_list[cur_i].pressed(mouseX, mouseY);
}

function is_canvas_event() {
  if (mouseX < 0 || mouseY < 0 || mouseX > width || mouseY > height) return false;
  const el = document.elementFromPoint(mouseX, mouseY);
  return !!el && el.tagName === 'CANVAS';
}

function keyPressed() {
  if (keyCode === RIGHT_ARROW) go_scene((cur_i + 1) % 3);
  if (keyCode === LEFT_ARROW) go_scene((cur_i + 2) % 3);
}

function bind_ui() {
  const dots = document.querySelectorAll('.dot');
  for (let i = 0; i < dots.length; i++) {
    dots[i].addEventListener('click', function () {
      go_scene(parseInt(this.getAttribute('data-i'), 10));
    });
  }
  document.getElementById('prev').addEventListener('click', function () {
    go_scene((cur_i + 2) % 3);
  });
  document.getElementById('next').addEventListener('click', function () {
    go_scene((cur_i + 1) % 3);
  });
}

function go_scene(i) {
  if (trans.on || i === cur_i) return;
  trans.on = true;
  trans.t = 0;
  trans.phase = 0;
  trans.next = i;
  trans.col = SCENE_TINT[i];
}

function step_trans() {
  trans.t += deltaTime;
  if (trans.phase === 0) {
    if (trans.t >= 560) {
      cur_i = trans.next;
      scene_list[cur_i].enter();
      apply_theme(cur_i);
      update_chap(cur_i);
      trans.phase = 1;
      trans.t = 0;
    }
  } else if (trans.t >= 820) {
    trans.on = false;
    trans.t = 0;
  }
}

function draw_trans_mask() {
  if (!trans.on) return;
  let a = 0;
  if (trans.phase === 0) a = ease_in_out(constrain(trans.t / 560, 0, 1));
  else a = 1 - ease_in_out(constrain(trans.t / 820, 0, 1));
  const col = trans.col;
  noStroke();
  fill(col[0], col[1], col[2], a * 255);
  rect(0, 0, width, height);
}

function apply_theme(i) {
  const b = document.body;
  b.classList.remove('t_light');
  b.classList.remove('t_dark');
  b.classList.add(i === 0 ? 't_light' : 't_dark');
}

function update_chap(i) {
  document.getElementById('chap_idx').textContent = CHAP_IDX[i];
  document.getElementById('chap_txt').textContent = CHAP_TXT[i];
  const dots = document.querySelectorAll('.dot');
  for (let k = 0; k < dots.length; k++) {
    if (k === i) dots[k].classList.add('on');
    else dots[k].classList.remove('on');
  }
}

function build_grain() {
  grain_list = [];
  for (let k = 0; k < 4; k++) {
    const g = createGraphics(grain_size, grain_size);
    g.pixelDensity(1);
    g.loadPixels();
    for (let y = 0; y < grain_size; y++) {
      for (let x = 0; x < grain_size; x++) {
        const idx = 4 * (y * grain_size + x);
        const v = 128 + (random(-1, 1) * 34);
        g.pixels[idx] = v;
        g.pixels[idx + 1] = v;
        g.pixels[idx + 2] = v;
        g.pixels[idx + 3] = 118;
      }
    }
    g.updatePixels();
    grain_list.push(g);
  }
}

function draw_grain() {
  if (grain_list.length === 0) return;
  if (frame_n % 5 === 0) grain_i = (grain_i + 1) % grain_list.length;
  const g = grain_list[grain_i];
  const ctx = drawingContext;
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = 0.32;
  for (let y = 0; y < height; y += grain_size) {
    for (let x = 0; x < width; x += grain_size) {
      ctx.drawImage(g.canvas, x, y);
    }
  }
  ctx.restore();
}

function draw_cover(ctx, img, cw, ch) {
  const ir = img.width / img.height;
  const cr = cw / ch;
  let sw, sh, sx, sy;
  if (cr > ir) {
    sw = img.width;
    sh = sw / cr;
    sx = 0;
    sy = (img.height - sh) * 0.35;
  } else {
    sh = img.height;
    sw = sh * cr;
    sy = 0;
    sx = (img.width - sw) * 0.5;
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
}

function ease_in_out(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - pow(-2 * t + 2, 3) / 2;
}

function ease_out(t) {
  return 1 - pow(1 - t, 3);
}

function wrap_lines(str, maxw) {
  const out = [];
  const paras = str.split('\n');
  for (let i = 0; i < paras.length; i++) {
    const words = paras[i].split(' ');
    let line = '';
    for (let k = 0; k < words.length; k++) {
      const test = line.length ? line + ' ' + words[k] : words[k];
      if (textWidth(test) > maxw && line.length) {
        out.push(line);
        line = words[k];
      } else {
        line = test;
      }
    }
    if (line.length) out.push(line);
  }
  return out;
}

