// ?thisnight: the city at evening, darkening toward midnight as the candle
// burns, and the candle itself, held low in the right hand with its own light.
// Applied after the day's own lighting each frame (the pride tint, the
// underground dimming), so it only shifts what is already there.
import * as THREE from 'three';

const DUSK = { sky: 0xf0a070, fog: 0xc88a64, sun: 0xff9a55, sunI: 1.3, hemi: 0xd8946a, hemiI: 0.7 };
const NIGHT = { sky: 0x182040, fog: 0x121827, sun: 0x5a6c9c, sunI: 0.12, hemi: 0x26304f, hemiI: 0.32 };
const c = (hex) => new THREE.Color(hex);
const mix = (a, b, t) => c(a).lerp(c(b), t);

export class Evening {
  constructor({ scene, camera, level }) {
    Object.assign(this, { scene, camera, level });
    this.sky = level.group.children.find((m) => m.isMesh && m.geometry?.parameters?.radius === 250) ?? null;
    this.t = 0;
    this.time = 0;

    // The candle: a beeswax stick in a small brass dish, a flame, and a warm light.
    const g = this.candle = new THREE.Group();
    g.position.set(0.3, -0.27, -0.62);
    g.rotation.set(0.12, -0.25, 0);
    const brass = new THREE.MeshStandardMaterial({ color: 0x9a7432, metalness: 0.7, roughness: 0.35 });
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.018, 16), brass);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.007, 6, 12), brass);
    ring.position.set(0.085, 0, 0); ring.rotation.x = Math.PI / 2;
    this.wax = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 1, 12),
      new THREE.MeshStandardMaterial({ color: 0xe9d9a6, roughness: 0.8, emissive: 0x3a2a10, emissiveIntensity: 0.4 }));
    this.flame = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.9 }));
    outer.scale.set(1, 2.2, 1);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff4d0 }));
    inner.scale.set(1, 1.8, 1); inner.position.y = -0.006;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture(), color: 0xffc070, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.scale.set(0.16, 0.16, 1);
    this.flame.add(outer, inner, halo);
    this.light = new THREE.PointLight(0xffb060, 6, 11, 1.6);
    this.flame.add(this.light);
    g.add(dish, ring, this.wax, this.flame);
    g.visible = false;
    camera.add(g);
  }

  /** `burnt` runs 0 (start) to 1 (midnight); `holding` is whether the street is on screen. */
  update(dt, burnt, holding) {
    this.time += dt;
    const t = this.t = Math.min(1, Math.max(0, burnt));
    const { scene, level } = this;
    const hemi = level.group.children.find((l) => l.isHemisphereLight);
    const sun = level.group.children.find((l) => l.isDirectionalLight);
    const under = !!level.streetLight;   // the cistern does its own dimming
    if (hemi) { hemi.color.lerp(mix(DUSK.hemi, NIGHT.hemi, t), 0.8); hemi.intensity *= DUSK.hemiI + (NIGHT.hemiI - DUSK.hemiI) * t; }
    if (sun && !under) { sun.color.copy(mix(DUSK.sun, NIGHT.sun, t)); sun.intensity = DUSK.sunI + (NIGHT.sunI - DUSK.sunI) * t; }
    const fogColor = mix(DUSK.fog, NIGHT.fog, t);
    if (scene.fog && !under) { scene.fog.color.copy(fogColor); scene.fog.near = 30 - 18 * t; scene.fog.far = 240 - 150 * t; }
    scene.background = fogColor;
    if (this.sky) this.sky.material.color.copy(mix(DUSK.sky, NIGHT.sky, t));

    // The candle shortens as the day goes, and flickers.
    const g = this.candle;
    g.visible = holding && t < 1;
    if (!g.visible) return;
    const h = 0.04 + 0.2 * (1 - t);
    this.wax.scale.y = h; this.wax.position.y = h / 2 + 0.009;
    const flick = 1 + Math.sin(this.time * 13) * 0.06 + Math.sin(this.time * 31 + 1) * 0.04;
    this.flame.position.set(Math.sin(this.time * 7) * 0.002, h + 0.03, 0);
    this.flame.scale.set(1, flick, 1);
    this.light.intensity = (5 + 4 * t) * flick;   // it matters more as the light goes
  }
}

function haloTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const ctx = cv.getContext('2d'), grd = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,220,150,0.9)'); grd.addColorStop(0.35, 'rgba(255,170,80,0.35)'); grd.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = grd; ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(cv);
}
