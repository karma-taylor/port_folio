// Native WebGL abstract silk-light ambient shader for #home.
// Renders at native display sharpness (up to dpr 2 for 4K/Retina displays),
// responds subtly to pointer movement, pauses off-view / hidden / reduced-motion,
// and gracefully falls back to CSS .atmosphere if WebGL is unavailable.

const VERT = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;

// Smooth 2D value noise + domain-warped fBM for liquid-silk light ribbons
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += amp * noise(p);
    p = rot * p * 2.02 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res.xy) / min(u_res.x, u_res.y);

  // Subtle pointer influence (damped in JS)
  vec2 m = (u_mouse - 0.5) * vec2(u_res.x / max(u_res.y, 1.0), 1.0);
  float t = u_time * 0.16;

  // Two-stage domain warping for flowing architectural light silk
  vec2 q = vec2(
    fbm(p * 1.45 + vec2(t * 0.65, -t * 0.42)),
    fbm(p * 1.45 + vec2(-t * 0.52, t * 0.58) + vec2(5.2, 1.3))
  );

  vec2 r = vec2(
    fbm(p * 1.65 + 1.55 * q + vec2(1.7, 9.2) + t * 0.48 - m * 0.28),
    fbm(p * 1.65 + 1.55 * q + vec2(8.3, 2.8) - t * 0.36 + m * 0.24)
  );

  float f = fbm(p * 1.2 + 1.35 * r);

  // Specular caustic ridge for crisp high-DPI silk highlight
  float ridge = pow(clamp(1.0 - abs(sin((p.x * 1.6 + r.x * 2.6 + t * 0.8) * 2.2)), 0.0, 1.0), 5.0);
  float glow = smoothstep(0.18, 0.88, f);

  // Quiet-luxury palette: deep obsidian -> sapphire -> glacial teal -> restrained warm amber
  vec3 cDeep = vec3(0.024, 0.033, 0.062);
  vec3 cSapphire = vec3(0.065, 0.155, 0.295);
  vec3 cTeal = vec3(0.085, 0.330, 0.395);
  vec3 cIndigo = vec3(0.145, 0.190, 0.410);
  vec3 cAmber = vec3(0.680, 0.305, 0.180);

  vec3 col = mix(cDeep, cSapphire, smoothstep(0.10, 0.72, f));
  col = mix(col, cTeal, smoothstep(0.32, 0.86, q.x * 0.75 + glow * 0.35) * 0.65);
  col = mix(col, cIndigo, smoothstep(0.35, 0.92, r.y) * 0.55);

  // Subtle silk highlight + warm focal refraction near pointer
  float pointerHalo = exp(-dot(p - m * 0.65, p - m * 0.65) * 2.4);
  col += cTeal * ridge * 0.24;
  col += vec3(0.46, 0.70, 0.96) * ridge * pointerHalo * 0.22;
  col += cAmber * smoothstep(0.58, 0.95, r.x * q.y) * 0.28;

  // Edge vignette for crisp foreground legibility
  float vig = smoothstep(1.38, 0.22, length((uv - 0.5) * vec2(1.18, 1.05)));
  col *= mix(0.46, 1.04, vig);

  // Fine triangular dithering eliminates 8-bit dark gradient banding on 4K panels
  float dither = (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) / 255.0;
  col += dither;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

export function setupHeroAmbient() {
  const canvas = document.getElementById("heroAmbient");
  const hero = document.getElementById("home");
  const toggleBtn = document.getElementById("ambientToggle");
  if (!(canvas instanceof HTMLCanvasElement) || !hero) return;

  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "high-performance",
  });
  if (!gl) {
    canvas.hidden = true;
    if (toggleBtn) toggleBtn.hidden = true;
    return;
  }

  const compile = (type, src) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  };

  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) {
    canvas.hidden = true;
    if (toggleBtn) toggleBtn.hidden = true;
    return;
  }

  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    canvas.hidden = true;
    if (toggleBtn) toggleBtn.hidden = true;
    return;
  }

  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );

  const posLoc = gl.getAttribLocation(program, "a_pos");
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(program, "u_res");
  const uTime = gl.getUniformLocation(program, "u_time");
  const uMouse = gl.getUniformLocation(program, "u_mouse");

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let userPaused = prefersReduced;
  let rafId = 0;
  let elapsed = 4.2;
  let lastTs = 0;
  const targetMouse = { x: 0.54, y: 0.46 };
  const smoothMouse = { x: 0.54, y: 0.46 };

  const resize = () => {
    const rect = hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  };

  const drawFrame = () => {
    resize();
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, elapsed);
    gl.uniform2f(uMouse, smoothMouse.x, smoothMouse.y);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };

  const shouldRun = () =>
    !userPaused &&
    !document.hidden &&
    (document.body.dataset.view === "home" || !document.body.dataset.view);

  const loop = (ts) => {
    rafId = 0;
    if (!shouldRun()) return;
    if (lastTs) {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      elapsed += dt;
    }
    lastTs = ts;
    smoothMouse.x += (targetMouse.x - smoothMouse.x) * 0.045;
    smoothMouse.y += (targetMouse.y - smoothMouse.y) * 0.045;
    drawFrame();
    rafId = requestAnimationFrame(loop);
  };

  const syncPlayback = () => {
    if (toggleBtn) {
      toggleBtn.setAttribute("aria-pressed", String(userPaused));
      toggleBtn.textContent = userPaused ? "光影 · 已暂停" : "光影 · 运行中";
    }
    if (shouldRun()) {
      if (!rafId) {
        lastTs = 0;
        rafId = requestAnimationFrame(loop);
      }
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  hero.addEventListener("pointermove", (event) => {
    const rect = hero.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetMouse.x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    targetMouse.y = Math.min(1, Math.max(0, 1 - (event.clientY - rect.top) / rect.height));
  });

  hero.addEventListener("pointerleave", () => {
    targetMouse.x = 0.54;
    targetMouse.y = 0.46;
  });

  toggleBtn?.addEventListener("click", () => {
    userPaused = !userPaused;
    syncPlayback();
  });

  window.addEventListener("resize", drawFrame, { passive: true });
  document.addEventListener("visibilitychange", syncPlayback);

  const observer = new MutationObserver(syncPlayback);
  observer.observe(document.body, { attributes: true, attributeFilter: ["data-view"] });

  canvas.classList.add("is-ready");
  drawFrame();
  syncPlayback();
}
