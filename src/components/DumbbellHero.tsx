import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface DumbbellHeroProps {
  ariaLabel: string;
}

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createKnurlTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#c8c8c8';
    ctx.lineWidth = 2;
    for (let x = -128; x < 384; x += 10) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 128, 128);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 128, 0);
      ctx.lineTo(x, 128);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 14, 128, 128, 120);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.52)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.22)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function DumbbellHero({ ariaLabel }: DumbbellHeroProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
    camera.position.set(0, 0.4, 8.8);

    // Dramatic key light + deep black/crimson Sting-Energy rim lighting
    const hemi = new THREE.HemisphereLight(0xff4553, 0x09090d, 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimRedLeft = new THREE.DirectionalLight(0xff1a2c, 2.4);
    rimRedLeft.position.set(-5, 2.5, -3.5);
    scene.add(rimRedLeft);

    const rimRedRight = new THREE.DirectionalLight(0xe60012, 1.8);
    rimRedRight.position.set(4.5, -2.5, -3.5);
    scene.add(rimRedRight);

    // Composite KR GYM dumbbell group (chrome knurled handle, collars, Blaugrana chamfered plates, gold end caps)
    const group = new THREE.Group();
    const knurlTex = createKnurlTexture();
    knurlTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xc8ccd4,
      metalness: 0.94,
      roughness: 0.2,
    });
    const gripMat = new THREE.MeshStandardMaterial({
      color: 0x2a2a32,
      metalness: 0.85,
      roughness: 0.42,
      bumpMap: knurlTex,
      bumpScale: 0.05,
    });
    const blueRubberMat = new THREE.MeshStandardMaterial({
      color: 0x111116,
      metalness: 0.16,
      roughness: 0.56,
    });
    const garnetRubberMat = new THREE.MeshStandardMaterial({
      color: 0xc90012,
      metalness: 0.22,
      roughness: 0.42,
      emissive: 0x3b0006,
      emissiveIntensity: 0.6,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xff1a2c,
      metalness: 0.72,
      roughness: 0.2,
      emissive: 0xff1a2c,
      emissiveIntensity: 0.78,
    });

    const geometries: THREE.BufferGeometry[] = [];
    const addCyl = (
      rTop: number,
      rBot: number,
      len: number,
      x: number,
      mat: THREE.Material,
      segs = 32
    ) => {
      const geo = new THREE.CylinderGeometry(rTop, rBot, len, segs);
      geometries.push(geo);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.z = Math.PI / 2;
      mesh.position.x = x;
      group.add(mesh);
      return mesh;
    };

    const addRing = (r: number, tube: number, x: number, mat: THREE.Material) => {
      const geo = new THREE.TorusGeometry(r, tube, 14, 36);
      geometries.push(geo);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.y = Math.PI / 2;
      mesh.position.x = x;
      group.add(mesh);
      return mesh;
    };

    // Main shaft & knurled grip
    addCyl(0.22, 0.22, 5.2, 0, chromeMat, 28);
    addCyl(0.245, 0.245, 2.35, 0, gripMat, 28);

    // Symmetrical sleeves, inner collars, Blaugrana chamfered plates & gold end caps
    for (const s of [-1, 1]) {
      // Inner lock collar
      addCyl(0.46, 0.46, 0.22, s * 1.32, chromeMat, 24);
      addRing(0.46, 0.04, s * 1.42, goldMat);

      // Large inner Blue plate
      addCyl(1.42, 1.42, 0.46, s * 1.72, blueRubberMat, 36);
      addRing(1.32, 0.05, s * 1.96, chromeMat);

      // Mid Garnet plate
      addCyl(1.22, 1.22, 0.42, s * 2.22, garnetRubberMat, 36);
      addRing(1.06, 0.045, s * 2.44, goldMat);

      // Outer compact plate + gold end cap
      addCyl(0.86, 0.86, 0.22, s * 2.58, blueRubberMat, 32);
      addCyl(0.48, 0.56, 0.16, s * 2.75, goldMat, 28);
    }

    scene.add(group);

    // Soft contact shadow grounded underneath the hovering dumbbell
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(6.8, 2.6);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -2.05;
    scene.add(shadowPlane);

    let rotY = 0.58;
    let rotX = 0.22;
    let targetRotY = rotY;
    let targetRotX = rotX;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let frameId = 0;
    let disposed = false;

    const resize = () => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      camera.aspect = w / h;
      camera.position.z = camera.aspect < 1.15 ? 10.6 : 8.8;
      camera.updateProjectionMatrix();
    };
    resize();

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      container.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      targetRotY += (e.clientX - lastX) * 0.01;
      targetRotX = Math.max(-0.7, Math.min(0.85, targetRotX + (e.clientY - lastY) * 0.008));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerUp = () => {
      dragging = false;
    };

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', resize);

    let lastTime = performance.now();

    function renderFrame() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!prefersReduced && !dragging) {
        targetRotY += dt * 0.36;
      }
      const damp = 1 - Math.exp(-8 * dt);
      rotY += (targetRotY - rotY) * damp;
      rotX += (targetRotX - rotX) * damp;

      group.rotation.set(rotX, rotY, 0.2);
      const bob = prefersReduced ? 0 : Math.sin(now * 0.0016) * 0.11;
      group.position.y = bob;
      shadowPlane.scale.setScalar(1 - bob * 0.18);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (typeof gl.fenceSync === 'function') {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (disposed) {
              if (sync) gl.deleteSync(sync);
              return;
            }
            const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
            if (status === gl.UNSIGNALED) {
              frameId = window.setTimeout(poll, 8);
            } else {
              if (sync) gl.deleteSync(sync);
              frameId = window.setTimeout(renderFrame, 120);
            }
          };
          frameId = window.setTimeout(poll, 8);
        } else {
          frameId = window.setTimeout(renderFrame, 120);
        }
      } else {
        frameId = requestAnimationFrame(renderFrame);
      }
    }

    renderFrame();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', resize);
      geometries.forEach((g) => g.dispose());
      shadowGeo.dispose();
      [chromeMat, gripMat, blueRubberMat, garnetRubberMat, goldMat, shadowMat].forEach((m) =>
        m.dispose()
      );
      knurlTex.dispose();
      shadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  if (fallback) {
    return (
      <div
        className="flex h-72 w-full items-center justify-center rounded-2xl border border-[#ff1a2c]/30 bg-[#0d0d12] text-sm text-zinc-300 md:h-[25rem]"
        role="img"
        aria-label={ariaLabel}
      >
        KR GYM
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="dumbbell-canvas"
      role="img"
      aria-label={ariaLabel}
      className="h-72 w-full cursor-grab active:cursor-grabbing md:h-[25rem]"
      style={{ touchAction: 'pan-y' }}
    />
  );
}
