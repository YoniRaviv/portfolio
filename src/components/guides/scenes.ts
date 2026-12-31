// term → [M, SC, FXV] defines for scenes.frag. FXV -1 lets the divider switch the effect.
const SCENES = {
  'procedural-noise': [0, 0, -1],
  'normal-mapping': [1, 1, -1],
  'roughness-map': [2, 2, -1],
  'ambient-occlusion': [3, 3, -1],
  'soft-directional-shadows': [4, 4, -1],
  'subsurface-scattering': [5, 5, -1],
  'planar-reflection': [6, 6, -1],
  'water-caustics': [7, 7, -1],
  'fresnel-rim-light': [8, 8, -1],
  'volumetric-fog': [9, 9, -1],
  'emissive-and-bloom': [10, 10, -1],
  'metalness': [11, 11, -1],
  'global-illumination': [12, 12, -1],
  'screen-space-reflections': [13, 13, -1],
  'ray-tracing': [14, 14, -1],
  'decals': [15, 1, 1],
  'fur-shells': [16, 6, 0],
  'level-of-detail': [17, 17, -1],
  'key-fill-and-rim-light': [18, 6, 0],
  'silhouette-and-value-contrast': [19, 8, 0],
  'atmospheric-perspective': [20, 20, -1],
  'depth-of-field': [21, 21, -1],
  'tone-mapping': [22, 13, 0],
  'colour-grading': [23, 14, 0],
  'film-grain-and-vignette': [24, 6, 0],
  'leading-lines': [25, 25, -1],
  'signal-colour': [26, 26, -1],
  'landmark': [27, 27, -1],
  'light-as-a-guide': [28, 28, -1],
  'shape-language': [29, 29, -1],
  'telegraphing': [30, 30, -1],
  'squash-and-stretch': [31, 31, -1],
  'impact-particles': [32, 32, -1],
  'toon-shading': [33, 6, 0],
  'highlight-outline': [34, 34, -1],
} as const;

export type SceneId = keyof typeof SCENES;
export const SCENE_IDS = Object.keys(SCENES) as [SceneId, ...SceneId[]];
export const sceneDefines = (id: SceneId) => {
  const [m, sc, fxv] = SCENES[id];
  return `#define M ${m}\n#define SC ${sc}\n#define FXV ${fxv}\n`;
};

// Scenes that already fill the frame. Slide stills zoom in on all the others.
const FULL_FRAME: SceneId[] = [
  'volumetric-fog', 'screen-space-reflections', 'atmospheric-perspective',
  'depth-of-field', 'planar-reflection', 'tone-mapping', 'ray-tracing', 'colour-grading',
  'roughness-map', 'leading-lines', 'signal-colour', 'landmark', 'telegraphing', 'squash-and-stretch', 'soft-directional-shadows',
];
export const stillZoom = (id: SceneId) => (FULL_FRAME.includes(id) ? 1 : 1.35);
