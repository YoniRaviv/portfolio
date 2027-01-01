// Hero scene: one persistent full-viewport canvas that travels through every
// section. This file owns the three.js setup and the per-frame loop. What
// things look like lives elsewhere:
//   scene/rigs/<section>.ts  mask pose + lighting per section
//   scene/katana.ts          the katana's scroll choreography and impact
//   scene/environment.ts     the studio both models reflect
//   scene/post.ts            bloom + tone mapping
// Exports init(mount) so the island can hydrate lazily.

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

import { CAMERA_POS, MODEL_URL, SWORD_URL, TARGET_SIZE } from './scene/types';
import { cloneRig, lerpRig } from './scene/rig-math';
import { HERO_RIG, HERO_MASK_TARGET_VW, SECTION_RIGS_DESKTOP, SECTION_RIGS_MOBILE } from './scene/rigs';
import { computeTargetRig } from './scene/section-probe';
import { PLANT_LINE, createLayoutCache } from './scene/layout';
import { maskTurn } from './scene/turn';
import { createSparkSystem } from './scene/sparks';
import { createStudioEnvironment } from './scene/environment';
import { createPostPipeline } from './scene/post';
import { createEmbers } from './scene/embers';
import { createMaskFx } from './scene/mask-material';
import { createGlow } from './scene/glow';
import { KATANA_DESKTOP, KATANA_MOBILE, canvasToWorld, createKatana } from './scene/katana';
import { damp, dampFactor, easeOutExpo, progress, ramp } from './scene/easing';

export interface HeroSceneHandle {
    destroy: () => void;
}

// Follow rates (1/s). Higher = tighter to the scroll / cursor.
const RIG_FOLLOW = 7;
const KATANA_FOLLOW = 11;
const POINTER_FOLLOW = 5;

// Render at most this many pixels; large or dense screens scale down to it.
const PIXEL_BUDGET = { desktop: 3_200_000, mobile: 1_300_000 };

// Seconds the opening "wake up" takes once the mask has loaded.
const INTRO_SECONDS = 3.2;

// Cursor-on-blade sparks.
const BRUSH_BAND_PX = 26;

export function init(mount: HTMLElement): HeroSceneHandle {
    const mql = matchMedia('(max-width: 720px)');
    let isMobile = mql.matches;

    // iOS Safari changes innerHeight as the URL bar shows and hides. The scene
    // works from the canvas height instead: #stage is 100lvh, which is stable.
    const canvasHeight = (): number => mount.clientHeight || window.innerHeight;

    // ---------------------------------------------------------------- setup
    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(0x0a0a0a, HERO_RIG.fogDensity);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(CAMERA_POS.x, CAMERA_POS.y, CAMERA_POS.z);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();

    // MSAA happens in the post pipeline's buffer, not on the canvas.
    const renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
    });
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.opacity = '0';
    renderer.domElement.style.transition = 'opacity 0.9s cubic-bezier(.2,.7,.2,1)';
    mount.appendChild(renderer.domElement);
    const post = createPostPipeline(renderer, 4);

    const accentHex =
        getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#FF6F59';
    const ACCENT = new THREE.Color(accentHex);

    const studio = createStudioEnvironment(renderer, ACCENT);
    scene.environment = studio.texture;

    // Lights. All of them follow the current subject; intensities and the beam
    // come from the rig. (three.js lights cannot be limited to one mesh with
    // layers: a light outside the camera's layers is simply never rendered.)
    const hemi = new THREE.HemisphereLight(0xfff0e0, 0x1a0e10, 0);
    const key = new THREE.DirectionalLight(0xfff4ea, 0);
    key.position.set(3, 5, 4);
    const beam = new THREE.SpotLight(ACCENT, 0, 20, Math.PI / 5, 0.9, 1.5);
    // Self-shadowing from the beam is what makes the face read as sculpted: the
    // nose and brow block light instead of letting it through. It draws the mask
    // a second time, so phones skip it.
    beam.castShadow = !isMobile;
    beam.shadow.mapSize.set(1024, 1024);
    beam.shadow.radius = 5;
    beam.shadow.bias = -0.0006;
    beam.shadow.normalBias = 0.02;
    beam.shadow.camera.near = 1;
    beam.shadow.camera.far = 9;
    const rim = new THREE.PointLight(ACCENT, 0, 14, 1.5);
    const cool = new THREE.PointLight(0x3fc9ff, 0, 14, 1.5);
    // Flash at the blade: the plant impact and cursor sparks.
    const flash = new THREE.PointLight(ACCENT, 0, 7, 1.6);
    scene.add(hemi, key, beam, beam.target, rim, cool, flash);

    // ------------------------------------------------------------- subjects
    const maskGroup = new THREE.Group();
    // XYZ keeps cursor yaw + pitch from leaking into a head roll.
    maskGroup.rotation.order = 'XYZ';
    scene.add(maskGroup);

    const maskFx = createMaskFx(ACCENT);
    const katana = createKatana();
    scene.add(katana.group);

    const glow = createGlow(ACCENT);
    scene.add(glow.mesh);
    const embers = createEmbers({ count: isMobile ? 110 : 240, accent: ACCENT });
    scene.add(embers.points);
    const sparks = createSparkSystem({ isMobile, accent: ACCENT });
    scene.add(sparks.points);

    let maskLoaded = false;
    let introAge = Infinity;
    let warmKatana = false;

    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(
        MODEL_URL,
        (gltf) => {
            const model = gltf.scene;
            const box = new THREE.Box3().setFromObject(model);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());
            const s = TARGET_SIZE / (Math.max(size.x, size.y, size.z) || 1);
            model.position.sub(center).multiplyScalar(s);
            model.scale.setScalar(s);
            model.traverse((obj) => {
                obj.castShadow = obj.receiveShadow = true;
                const mat = (obj as THREE.Mesh).material as THREE.MeshPhysicalMaterial | undefined;
                if (!mat) return;
                // Gunmetal rather than soot, under a tighter lacquer coat so
                // the softboxes read as clean shapes on the face.
                mat.color.multiplyScalar(1.7);
                mat.clearcoat = 0.5;
                mat.clearcoatRoughness = 0.48;
                maskFx.apply(obj as THREE.Mesh);
                for (const t of [mat.map, mat.roughnessMap]) if (t) t.anisotropy = 8;
            });
            maskGroup.add(model);
            maskLoaded = true;

            // Arrive in the right state on deep links instead of flying there.
            snap();
            // The opening plays only if the visitor is actually at the top.
            introAge = window.scrollY < canvasHeight() * 0.5 ? 0 : Infinity;

            renderer.domElement.style.opacity = '1';
            mount.setAttribute('data-loaded', 'true');
            // Mirrored onto <html> so the HUD can gate its own entrance.
            document.documentElement.setAttribute('data-hero-loaded', 'true');
        },
        undefined,
        (err) => {
            console.error('Failed to load hero model', err);
            mount.setAttribute('data-load-error', 'true');
        },
    );
    loader.load(
        SWORD_URL,
        (gltf) => {
            katana.setModel(gltf.scene);
            placeKatana();
            warmKatana = true;
        },
        undefined,
        (err) => console.error('Failed to load katana model', err),
    );

    // --------------------------------------------------------------- layout
    const hostEl = document.getElementById('hero-scene-host');
    const moonEl = document.getElementById('moon');
    const scratch = new THREE.Vector3();

    const toCanvasPx = (v: THREE.Vector3): { x: number; y: number } => {
        const p = scratch.copy(v).project(camera);
        return {
            x: (p.x * 0.5 + 0.5) * mount.clientWidth,
            y: (-p.y * 0.5 + 0.5) * mount.clientHeight,
        };
    };

    // #stage is sticky inside the host, so the host's height decides when the
    // canvas stops being pinned and scrolls away with the page. The browser
    // does that on its compositor, which is what keeps the planted blade
    // locked to the cards without jitter on iOS.
    const layout = createLayoutCache({
        getCanvasHeight: canvasHeight,
        onChange: () => sizeHost(),
    });
    function sizeHost(): void {
        if (!hostEl) return;
        const { anchor } = layout.current();
        const height = `${(anchor ?? 0) + canvasHeight()}px`;
        if (hostEl.style.height !== height) hostEl.style.height = height;
    }

    function placeKatana(): void {
        katana.place(camera, isMobile ? KATANA_MOBILE : KATANA_DESKTOP);
        if (moonEl) {
            const c = toCanvasPx(katana.restCenter);
            moonEl.style.setProperty('--moon-cx', `${c.x}px`);
            moonEl.style.setProperty('--moon-cy', `${c.y}px`);
        }
    }

    // Steps down if the device can't hold the frame rate (see watchFrameRate).
    let quality = 1;
    function resize(): void {
        isMobile = mql.matches;
        const w = Math.max(1, mount.clientWidth);
        const h = Math.max(1, mount.clientHeight);
        const budget = isMobile ? PIXEL_BUDGET.mobile : PIXEL_BUDGET.desktop;
        const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(budget / (w * h)));
        renderer.setPixelRatio(ratio * quality);
        renderer.setSize(w, h, false);
        post.setSize(renderer.domElement.width, renderer.domElement.height);
        embers.setPixelRatio(renderer.domElement.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();

        // The HUD brackets sit at a fixed vw, so the mask's world x depends on
        // the aspect ratio.
        HERO_RIG.pos.x = canvasToWorld(camera, HERO_MASK_TARGET_VW / 100, 0.5, 0).x;
        placeKatana();
        layout.refresh();
    }
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);

    // -------------------------------------------------------------- pointer
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, px: -1, py: -1, lastPx: -1, lastPy: -1 };
    const onPointer = (e: PointerEvent): void => {
        pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
        pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
        pointer.px = e.clientX;
        pointer.py = e.clientY;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    const supportsHover = matchMedia('(hover: hover) and (pointer: fine)').matches;

    // ---------------------------------------------------------------- state
    const targetRig = () => {
        const probe = window.scrollY + canvasHeight() / 2;
        const rigs = isMobile ? SECTION_RIGS_MOBILE : SECTION_RIGS_DESKTOP;
        const target = computeTargetRig(rigs, layout.current(), probe);
        target.yawBias += maskTurn(layout.current(), probe, canvasHeight());
        return target;
    };
    let rig = cloneRig(HERO_RIG);
    let katanaScroll = window.scrollY;
    let armed = true;
    let brush = 0;
    let time = 0;

    function snap(): void {
        rig = targetRig();
        katanaScroll = window.scrollY;
    }

    const subject = new THREE.Vector3();
    const bladeA = new THREE.Vector3();
    const bladeB = new THREE.Vector3();
    const sprayDir = new THREE.Vector3();
    const flashPos = new THREE.Vector3();

    const hudYawEl = document.getElementById('hud-yaw');
    const hudPitchEl = document.getElementById('hud-pitch');
    const writeDegrees = (el: HTMLElement | null, rad: number): void => {
        if (!el) return;
        const deg = rad * (180 / Math.PI);
        const text = `${deg >= 0 ? '+' : '−'}${Math.abs(deg).toFixed(1)}°`;
        if (el.textContent !== text) el.textContent = text;
    };

    // ------------------------------------------------------------- per frame
    function updateMask(intro: number): void {
        const { x, y, z } = rig.pos;
        // The opening: the mask lifts its bowed head and settles forward.
        const wake = 1 - easeOutExpo(progress(intro, 0.15, 1));
        maskGroup.position.set(
            x + pointer.x * 0.12 * rig.parallaxStrength,
            y - pointer.y * 0.08 * rig.parallaxStrength + 0.018 * Math.sin(time * 0.8),
            z - wake * 1.1,
        );
        // Slow breath, so it is never a frozen render.
        maskGroup.scale.setScalar(rig.scale * (1 + 0.005 * Math.sin(time * 0.9)));

        // Look toward the cursor relative to where the mask is on screen, not
        // relative to the middle of the viewport.
        const ndc = scratch.set(x, y, z).project(camera);
        const yaw =
            (pointer.x - ndc.x) * rig.pointerYaw + rig.yawBias + 0.025 * Math.sin(time * 0.33) - wake * 0.5;
        const pitch =
            (pointer.y + ndc.y) * rig.pointerPitch + rig.pitchBias + 0.015 * Math.sin(time * 0.47) + wake * 0.75;
        maskGroup.rotation.set(pitch, yaw, rig.rollBias);

        if (window.scrollY < canvasHeight()) {
            writeDegrees(hudYawEl, yaw);
            writeDegrees(hudPitchEl, pitch);
        }
    }

    function updateLights(intro: number, lean: number): void {
        // The opening lights the mask the way a stage would: edges first, then
        // the beam sweeps across, then the room comes up.
        const edges = ramp(intro, 0, 0.35);
        const sweep = ramp(intro, 0.18, 0.75);
        const room = ramp(intro, 0.3, 1);

        renderer.toneMappingExposure = rig.exposure;
        fog.density = rig.fogDensity;
        scene.environmentIntensity = rig.envIntensity * room;
        scene.environmentRotation.y = rig.envYaw + 0.12 * Math.sin(time * 0.21) - (1 - room) * 0.9;
        hemi.intensity = rig.hemiIntensity * room;
        key.intensity = rig.keyIntensity * room;

        const orbit = rig.beamYawOffset - (1 - sweep) * 1.5;
        const c = Math.cos(orbit);
        const s = Math.sin(orbit);
        const o = rig.accentBeamPos;
        const d = rig.beamDrift;
        beam.position.set(
            subject.x + o.x * c - o.z * s + d * Math.cos(time * 0.35),
            subject.y + o.y + d * 0.6 * Math.sin(time * 0.27),
            subject.z + o.x * s + o.z * c + d * 0.35 * Math.sin(time * 0.22),
        );
        beam.target.position.set(
            subject.x + rig.accentBeamTarget.x,
            subject.y + rig.accentBeamTarget.y,
            subject.z + rig.accentBeamTarget.z,
        );
        beam.target.updateMatrixWorld();
        beam.intensity = rig.accentBeamIntensity * sweep * (1 + 0.08 * Math.sin(time * 0.71));

        rim.position.set(subject.x + 1.7, subject.y + 1.6, subject.z - 1.9);
        cool.position.set(subject.x - 1.9 - lean * 0.6, subject.y + 1, subject.z - 1.7);
        rim.intensity = rig.rimIntensity * edges;
        cool.intensity = rig.coolIntensity * edges;
    }

    // Sparks where a moving cursor grinds along the planted blade.
    function updateBrush(dt: number, planted: boolean): void {
        let grinding = false;
        if (planted && supportsHover && !isMobile && pointer.px >= 0) {
            katana.bladeSegment(bladeA, bladeB);
            const top = mount.getBoundingClientRect().top;
            const a = toCanvasPx(bladeA);
            const b = toCanvasPx(bladeB);
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const cy = pointer.py - top;
            const t = ((pointer.px - a.x) * dx + (cy - a.y) * dy) / (dx * dx + dy * dy || 1);
            const dist = Math.hypot(pointer.px - (a.x + t * dx), cy - (a.y + t * dy));
            const mx = pointer.px - pointer.lastPx;
            const my = pointer.py - pointer.lastPy;
            const speed = Math.hypot(mx, my);
            // t < 0.9: the last stretch is inside the cards.
            if (t > 0 && t < 0.9 && dist < BRUSH_BAND_PX && speed > 0.4 && pointer.lastPx >= 0) {
                flashPos.lerpVectors(bladeA, bladeB, t);
                sprayDir.set((mx / speed) * 0.8, 0.9, 1.1).normalize();
                sparks.emit(flashPos, sprayDir, Math.min(55, Math.max(6, Math.round(speed * 1.4))));
                grinding = true;
            }
        }
        pointer.lastPx = pointer.px;
        pointer.lastPy = pointer.py;
        brush = damp(brush, grinding ? 1 : 0, grinding ? 40 : 5, dt);
    }

    let moonShown = -1;
    let moonPulse = -1;
    let moonHorizon = -1;
    function updateMoon(plant: number, cardTop: number): void {
        if (!moonEl) return;
        // Rises behind the drawn blade and is in place before the strike.
        const shown = ramp(plant, 0.12, 0.72);
        if (shown !== moonShown) {
            moonEl.style.setProperty('--moon-rise', `${(1 - shown) * canvasHeight() * 0.3}px`);
            moonEl.style.opacity = String(shown);
            moonShown = shown;
        }
        // Sets behind the cards and must not reappear below them, so cut it just
        // under their top edge.
        const horizon = Math.round(cardTop) + 40;
        if (horizon !== moonHorizon) {
            moonEl.style.setProperty('--moon-horizon', `${horizon}px`);
            moonHorizon = horizon;
        }
        const pulse = Math.round(katana.impact * 1000) / 1000;
        if (pulse !== moonPulse) {
            moonEl.style.setProperty('--moon-pulse', String(pulse));
            moonPulse = pulse;
        }
    }

    // If frames run long for a couple of seconds, step down: resolution first,
    // which nobody notices on this scene, then resolution and shadows.
    let slow = 0;
    let steps = 0;
    function watchFrameRate(dt: number): void {
        if (steps >= 2 || time < 3 || dt > 0.25) return;
        slow = Math.max(0, slow + (dt > 1 / 42 ? 1 : -2));
        if (slow > 70) {
            slow = 0;
            steps++;
            quality *= 0.75;
            if (steps === 2) beam.castShadow = false;
            resize();
        }
    }

    // Signal glitch: short decaying bursts on the big beats, plus a small one
    // now and then so the picture never feels like a clean video.
    let burst = 0;
    let nextTwitch = 7;
    let lastZone = '';
    const glitch = (amount: number): void => {
        burst = Math.max(burst, amount);
    };

    const clock = new THREE.Clock();
    let raf = 0;
    function animate(): void {
        raf = requestAnimationFrame(animate);
        const rawDt = clock.getDelta();
        // Returning from a background tab must not fast-forward anything.
        const dt = Math.min(rawDt, 0.05);
        time += dt;

        const { tops, anchor } = layout.current();
        const scrollY = window.scrollY;
        const h = canvasHeight();

        // Nothing to draw while the opaque Where section covers the whole
        // viewport, or once the canvas has scrolled off the top.
        const covered = scrollY >= tops.where && scrollY + h <= tops.how;
        const gone = anchor !== null && scrollY > anchor + h;

        if (isMobile) {
            pointer.tx = 0.35 * Math.sin(time * 0.4);
            pointer.ty = 0.22 * Math.sin(time * 0.31 + 1.5);
        }
        pointer.x = damp(pointer.x, pointer.tx, POINTER_FOLLOW, dt);
        pointer.y = damp(pointer.y, pointer.ty, POINTER_FOLLOW, dt);

        rig = lerpRig(rig, targetRig(), dampFactor(RIG_FOLLOW, dt));
        katanaScroll = damp(katanaScroll, scrollY, KATANA_FOLLOW, dt);
        if (covered || gone) {
            katanaScroll = scrollY;
            return;
        }
        watchFrameRate(rawDt);

        if (introAge < INTRO_SECONDS) introAge += dt;
        const intro = progress(introAge, 0, INTRO_SECONDS);

        // The mask → katana swap happens while Where hides the canvas.
        const pose = katana.update({ scroll: katanaScroll, canvasHeight: h, layout: layout.current(), time, dt });
        const swordOn = scrollY + h > tops.how && katana.loaded;
        katana.group.visible = swordOn;
        maskGroup.visible = maskLoaded && scrollY + h <= tops.how;

        // Hologram front: builds the mask chin → crown in the opening.
        const scan = -0.05 + 1.3 * ramp(intro, 0.02, 0.62);
        maskFx.update({ time, neon: rig.neon * ramp(intro, 0.35, 0.9), scan });
        if (maskGroup.visible) updateMask(intro);
        subject.copy(swordOn ? katana.center : maskGroup.position);
        updateLights(intro, pose.lean);

        // Impact: once per plant, re-armed by pulling the blade back out.
        const planted = swordOn && pose.plant > 0.985;
        if (planted && armed) {
            armed = false;
            katana.strike();
            glitch(1);
            sparks.emit(katana.surface, sprayDir.set(-0.1, 1, 0.35).normalize(), isMobile ? 70 : 160, 1.5);
        } else if (pose.plant < 0.6) {
            armed = true;
        }

        updateBrush(dt, planted);
        const hit = swordOn ? katana.impact : 0;
        if (hit > brush) flashPos.copy(katana.surface).setZ(katana.surface.z + 0.5);
        flash.position.copy(flashPos);
        flash.intensity = brush * 30 + hit * 70;

        glow.update(
            camera,
            scratch.copy(maskGroup.position).setZ(maskGroup.position.z - 1.6),
            7.5 * rig.scale,
            maskGroup.visible ? rig.glowIntensity * ramp(intro, 0.25, 1) : 0,
            time,
        );
        embers.update(dt, {
            alpha: rig.particleAlpha * (maskLoaded ? 1 : 0),
            petals: ramp(pose.plant, 0.1, 0.8),
            scroll: Math.min(scrollY, anchor ?? scrollY),
        });
        sparks.update(dt, katana.surface.y);
        updateMoon(pose.plant, PLANT_LINE * h + Math.max(0, (anchor ?? 0) - scrollY));

        // Crossing from one mask section to the next jolts the signal.
        const mid = scrollY + h / 2;
        const zone = swordOn ? 'sword' : mid < tops.who ? 'hero' : mid < tops.what ? 'who' : 'what';
        if (zone !== lastZone) {
            if (lastZone) glitch(0.7);
            lastZone = zone;
        }
        if (time > nextTwitch) {
            glitch(0.4);
            nextTwitch = time + 6 + Math.random() * 7;
        }
        burst *= Math.exp(-6 * dt);
        const building = intro < 1 ? 0.28 * (1 - ramp(intro, 0.4, 0.7)) : 0;
        const signal = Math.max(burst < 0.03 ? 0 : burst, building);

        if (warmKatana) {
            // Compile the katana's shader and upload its textures now, rather
            // than as a hitch the first time How scrolls in.
            warmKatana = false;
            const was = katana.group.visible;
            katana.group.visible = true;
            post.render(scene, camera, rig.bloom, 0, time);
            katana.group.visible = was;
        }
        post.render(scene, camera, rig.bloom + hit * 0.8, signal, time);
    }
    raf = requestAnimationFrame(animate);

    return {
        destroy(): void {
            cancelAnimationFrame(raf);
            window.removeEventListener('pointermove', onPointer);
            resizeObserver.disconnect();
            layout.dispose();
            sparks.dispose();
            embers.dispose();
            glow.dispose();
            studio.dispose();
            post.dispose();
            renderer.dispose();
            if (moonEl) moonEl.style.opacity = '0';
            renderer.domElement.remove();
        },
    };
}
