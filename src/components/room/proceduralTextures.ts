import * as THREE from 'three';

/**
 * Procedural Canvas Texture Generators
 * All textures are 100% procedurally drawn in memory — zero 404 dependencies.
 */

/**
 * Creates dark cyber floor tiles with glowing seam lines
 */
export function createFloorTexture(accentColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Base dark metal tile
  ctx.fillStyle = '#0a0d17';
  ctx.fillRect(0, 0, 1024, 1024);

  // Sub-grid pattern
  const tileSize = 128;
  for (let x = 0; x < 1024; x += tileSize) {
    for (let y = 0; y < 1024; y += tileSize) {
      // Subtle gradient on each tile
      const grad = ctx.createLinearGradient(x, y, x + tileSize, y + tileSize);
      grad.addColorStop(0, '#101524');
      grad.addColorStop(1, '#080b14');
      ctx.fillStyle = grad;
      ctx.fillRect(x + 2, y + 2, tileSize - 4, tileSize - 4);

      // Corner technical marks
      ctx.fillStyle = '#1e263d';
      ctx.fillRect(x + 4, y + 4, 6, 2);
      ctx.fillRect(x + 4, y + 4, 2, 6);
    }
  }

  // Accent grid lines
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = 0.25;

  ctx.beginPath();
  for (let i = 0; i <= 1024; i += 256) {
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
  }
  ctx.stroke();

  // Subtle circular center accent
  ctx.globalAlpha = 0.12;
  ctx.beginPath();
  ctx.arc(512, 512, 380, 0, Math.PI * 2);
  ctx.arc(512, 512, 240, 0, Math.PI * 2);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(12, 12);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Creates acoustic cyber wall panels with brushed metal texture and hex accents
 */
export function createWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0f1422';
  ctx.fillRect(0, 0, 512, 512);

  // Vertical slat lines
  for (let x = 0; x < 512; x += 32) {
    ctx.fillStyle = '#141b2d';
    ctx.fillRect(x, 0, 28, 512);
    ctx.fillStyle = '#080b12';
    ctx.fillRect(x + 28, 0, 4, 512);
  }

  // Horizontal structural seam
  ctx.fillStyle = '#06080e';
  ctx.fillRect(0, 250, 512, 12);
  ctx.fillStyle = '#263450';
  ctx.fillRect(0, 254, 512, 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Creates panoramic cyber city skyline view for the main window
 */
export function createSkylineTexture(
  theme: 'cyber-city' | 'nebula' | 'deep-night',
  accentColor: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 512);
  if (theme === 'nebula') {
    skyGrad.addColorStop(0, '#0c051a');
    skyGrad.addColorStop(0.4, '#240b3b');
    skyGrad.addColorStop(0.8, '#100520');
    skyGrad.addColorStop(1, '#05020c');
  } else if (theme === 'deep-night') {
    skyGrad.addColorStop(0, '#03050c');
    skyGrad.addColorStop(0.7, '#070c1a');
    skyGrad.addColorStop(1, '#04060d');
  } else {
    // Cyber city
    skyGrad.addColorStop(0, '#040714');
    skyGrad.addColorStop(0.5, '#0b132b');
    skyGrad.addColorStop(0.85, '#162347');
    skyGrad.addColorStop(1, '#090e1f');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 1024, 512);

  // Stars
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 240; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * (theme === 'cyber-city' ? 320 : 480);
    const r = Math.random() * 1.5 + 0.5;
    ctx.globalAlpha = Math.random() * 0.7 + 0.3;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1.0;

  // Distant Cyber Skyscrapers if theme is cyber-city
  if (theme === 'cyber-city') {
    // Back layer of towers
    ctx.fillStyle = '#080d1e';
    for (let x = 0; x < 1024; x += 40 + Math.random() * 40) {
      const w = 30 + Math.random() * 50;
      const h = 140 + Math.random() * 180;
      ctx.fillRect(x, 512 - h, w, h);
    }

    // Front layer of towers with lighted windows
    for (let x = 10; x < 1024; x += 55 + Math.random() * 45) {
      const w = 35 + Math.random() * 50;
      const h = 200 + Math.random() * 220;
      const topY = 512 - h;

      // Building silhouette
      ctx.fillStyle = '#0c1328';
      ctx.fillRect(x, topY, w, h);

      // Antenna / Spire
      if (Math.random() > 0.4) {
        ctx.fillStyle = '#1c2847';
        ctx.fillRect(x + w / 2 - 1.5, topY - 35, 3, 35);
        ctx.fillStyle = '#ff3366';
        ctx.fillRect(x + w / 2 - 2, topY - 37, 4, 4);
      }

      // Windows
      ctx.fillStyle = accentColor;
      for (let wy = topY + 20; wy < 480; wy += 14) {
        for (let wx = x + 6; wx < x + w - 6; wx += 10) {
          if (Math.random() > 0.45) {
            ctx.globalAlpha = Math.random() * 0.6 + 0.3;
            ctx.fillRect(wx, wy, 4, 6);
          }
        }
      }
      ctx.globalAlpha = 1.0;
    }

    // Glowing horizon fog
    const fogGrad = ctx.createLinearGradient(0, 420, 0, 512);
    fogGrad.addColorStop(0, 'rgba(0, 240, 255, 0)');
    fogGrad.addColorStop(1, 'rgba(0, 240, 255, 0.15)');
    ctx.fillStyle = fogGrad;
    ctx.fillRect(0, 420, 1024, 92);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Creates dynamic telemetry screen canvas for Workstation displays
 */
export function createScreenCanvas(): { canvas: HTMLCanvasElement; texture: THREE.CanvasTexture; update: () => void } {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 300;
  const ctx = canvas.getContext('2d')!;

  let tick = 0;

  const update = () => {
    tick++;
    ctx.fillStyle = '#060a16';
    ctx.fillRect(0, 0, 512, 300);

    // Header bar
    ctx.fillStyle = '#0d152a';
    ctx.fillRect(0, 0, 512, 36);

    ctx.fillStyle = '#00f0ff';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('VYSHU AI CORE // AUTONOMOUS OPERATOR', 16, 24);

    ctx.fillStyle = '#10b981';
    ctx.font = '11px monospace';
    ctx.fillText('STATUS: ONLINE [NEURAL SYNC 99.8%]', 300, 24);

    // Left pane: Agent topology nodes
    ctx.fillStyle = '#0c1224';
    ctx.fillRect(12, 48, 236, 238);

    ctx.strokeStyle = '#1e2d50';
    ctx.strokeRect(12, 48, 236, 238);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px monospace';
    ctx.fillText('COGNITIVE AGENT MATRIX', 22, 66);

    const agents = ['PLANNER', 'ACCESSIBILITY', 'MEMORY', 'TASK EXEC', 'SPEECH', 'VISION'];
    agents.forEach((ag, i) => {
      const y = 88 + i * 28;
      ctx.fillStyle = i === (Math.floor(tick / 30) % agents.length) ? '#00f0ff' : '#334155';
      ctx.fillRect(24, y - 8, 8, 8);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(ag, 40, y);

      // Activity bar
      const barLen = Math.sin((tick + i * 20) * 0.05) * 25 + 45;
      ctx.fillStyle = '#00f0ff44';
      ctx.fillRect(130, y - 7, barLen, 6);
    });

    // Right pane: Real-time telemetry waveform
    ctx.fillStyle = '#0c1224';
    ctx.fillRect(260, 48, 240, 110);
    ctx.strokeStyle = '#1e2d50';
    ctx.strokeRect(260, 48, 240, 110);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px monospace';
    ctx.fillText('NEURAL LATENCY SPECTRUM', 270, 66);

    ctx.beginPath();
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 2;
    for (let x = 0; x < 220; x += 4) {
      const py = 115 + Math.sin((x + tick * 4) * 0.08) * 20 + Math.cos((x * 0.04) + tick * 0.02) * 12;
      if (x === 0) ctx.moveTo(270 + x, py);
      else ctx.lineTo(270 + x, py);
    }
    ctx.stroke();

    // Right bottom: Memory & Task queue
    ctx.fillStyle = '#0c1224';
    ctx.fillRect(260, 168, 240, 118);
    ctx.strokeStyle = '#1e2d50';
    ctx.strokeRect(260, 168, 240, 118);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px monospace';
    ctx.fillText('AUTONOMOUS TASK QUEUE', 270, 186);

    ctx.fillStyle = '#38bdf8';
    ctx.fillText('> Step 1: Observe Screen Context [DONE]', 270, 208);
    ctx.fillText('> Step 2: Plan Intent Sequence   [DONE]', 270, 226);
    ctx.fillStyle = '#34d399';
    ctx.fillText('> Step 3: Agent Tool Execution  [READY]', 270, 244);
    ctx.fillStyle = '#a855f7';
    ctx.fillText(`> Brain Pulse Cycle: ${tick * 12} ms`, 270, 266);

    texture.needsUpdate = true;
  };

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  update();

  return { canvas, texture, update };
}

/**
 * Creates equalizer display texture for the Music / Audio Terminal
 */
export function createEqualizerCanvas(): { texture: THREE.CanvasTexture; update: (isPlaying: boolean) => void } {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  let t = 0;

  const update = (isPlaying: boolean) => {
    t += 0.08;
    ctx.fillStyle = '#05070e';
    ctx.fillRect(0, 0, 256, 128);

    ctx.fillStyle = isPlaying ? '#10b981' : '#64748b';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(isPlaying ? 'AUDIO: AMBIENT 432Hz ACTIVE' : 'AUDIO TERMINAL: STANDBY', 14, 22);

    const bars = 18;
    const barWidth = 10;
    const spacing = 3;

    for (let i = 0; i < bars; i++) {
      const height = isPlaying
        ? Math.abs(Math.sin(t + i * 0.45) * 55 + Math.cos(t * 1.5 + i) * 20) + 10
        : 6;

      const grad = ctx.createLinearGradient(0, 110 - height, 0, 110);
      grad.addColorStop(0, '#00f0ff');
      grad.addColorStop(0.6, '#3b82f6');
      grad.addColorStop(1, '#8b5cf6');

      ctx.fillStyle = isPlaying ? grad : '#1e293b';
      ctx.fillRect(14 + i * (barWidth + spacing), 110 - height, barWidth, height);
    }

    texture.needsUpdate = true;
  };

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  update(false);

  return { texture, update };
}

/**
 * Creates a high-end holographic avatar projection texture with capsule masking,
 * luminescent edge rim, scanlines, and cybernetic telemetry HUD overlays.
 */
export function createHologramAvatarTexture(
  imageSrc: string,
  accentColor: string,
  onReady: (tex: THREE.CanvasTexture) => void
): void {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1536;
  const ctx = canvas.getContext('2d')!;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    ctx.clearRect(0, 0, 1024, 1536);

    // 1. Draw rounded capsule clipping path with smooth corners
    const r = 120;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.lineTo(1024 - r, 0);
    ctx.quadraticCurveTo(1024, 0, 1024, r);
    ctx.lineTo(1024, 1536 - r);
    ctx.quadraticCurveTo(1024, 1536, 1024 - r, 1536);
    ctx.lineTo(r, 1536);
    ctx.quadraticCurveTo(0, 1536, 0, 1536 - r);
    ctx.lineTo(0, r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.closePath();
    ctx.clip();

    // 2. Draw user reference image
    ctx.drawImage(img, 0, 0, 1024, 1536);

    // 3. Subtle holographic color wash & scanlines
    ctx.fillStyle = 'rgba(0, 240, 255, 0.05)';
    ctx.fillRect(0, 0, 1024, 1536);

    // Fine holographic scanlines
    for (let y = 0; y < 1536; y += 4) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
      ctx.fillRect(0, y, 1024, 1.5);
    }

    // Vignette falloff towards edges
    const vigGrad = ctx.createRadialGradient(512, 768, 400, 512, 768, 800);
    vigGrad.addColorStop(0, 'rgba(0,0,0,0)');
    vigGrad.addColorStop(0.7, 'rgba(6, 11, 26, 0.2)');
    vigGrad.addColorStop(1, 'rgba(4, 7, 18, 0.85)');
    ctx.fillStyle = vigGrad;
    ctx.fillRect(0, 0, 1024, 1536);

    // Bottom gradient fade out
    const bottomFade = ctx.createLinearGradient(0, 1200, 0, 1536);
    bottomFade.addColorStop(0, 'rgba(4, 7, 18, 0)');
    bottomFade.addColorStop(1, 'rgba(4, 7, 18, 0.95)');
    ctx.fillStyle = bottomFade;
    ctx.fillRect(0, 1200, 1024, 336);

    ctx.restore();

    // 4. Glowing holographic border and corner HUD brackets
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.85;

    // Outer subtle border
    ctx.beginPath();
    ctx.roundRect(16, 16, 1024 - 32, 1536 - 32, 100);
    ctx.stroke();

    // Corner tech brackets
    ctx.lineWidth = 8;
    ctx.globalAlpha = 1.0;
    // Top-left
    ctx.beginPath();
    ctx.moveTo(30, 90);
    ctx.lineTo(30, 30);
    ctx.lineTo(90, 30);
    ctx.stroke();

    // Top-right
    ctx.beginPath();
    ctx.moveTo(1024 - 90, 30);
    ctx.lineTo(1024 - 30, 30);
    ctx.lineTo(1024 - 30, 90);
    ctx.stroke();

    // Bottom-left
    ctx.beginPath();
    ctx.moveTo(30, 1536 - 90);
    ctx.lineTo(30, 1536 - 30);
    ctx.lineTo(90, 1536 - 30);
    ctx.stroke();

    // Bottom-right
    ctx.beginPath();
    ctx.moveTo(1024 - 90, 1536 - 30);
    ctx.lineTo(1024 - 30, 1536 - 30);
    ctx.lineTo(1024 - 30, 1536 - 90);
    ctx.stroke();

    // 5. Technical metadata typography
    ctx.fillStyle = accentColor;
    ctx.font = 'bold 22px monospace';
    ctx.fillText('VYSHU AI // NEURAL PROJECTION', 50, 68);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '18px monospace';
    ctx.fillText('STATE: COGNITIVE AGENT LIVE', 50, 96);
    ctx.fillText('LATENCY: 12ms', 1024 - 240, 68);
    ctx.fillText('CORE: v2.5 FLASH', 1024 - 240, 96);

    // Audio spectrum bar on bottom
    ctx.fillStyle = accentColor;
    ctx.fillText('RESONANCE SYNC [ONLINE]', 50, 1536 - 60);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    onReady(texture);
  };
  img.src = imageSrc;
}

