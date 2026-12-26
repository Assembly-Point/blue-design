/**
 * index.ts: the public door of @blue-design/three. Apps import 3D pieces only from here.
 *
 * Where it lives: packages/three, the package root. Every component, hook and pure helper the apps
 * need is re-exported below, so a file inside the package can move without breaking an app.
 *
 * What it gives you, grouped: the scene and its lights and effects (Scene, Lighting, Effects), the
 * blueberry objects (Blueberry, BlueberryBush, OrchardRows, PieHero, HarvestCrate, the heroes, MapExtrusion),
 * the floor and the picker, the quality system (hooks, QualityPanel
 * and its tiers), the geometry helpers (geo) and the perf overlay (stats).
 *
 * Worth knowing: add new exports here. demos.tsx is deliberately left out, because production code
 * must not depend on demo data. variants is exported for the wiki only.
 */
export * from './anim';
export * from './applyLayers';
export * from './Blueberry';
export * from './BlueberryBush';
export * from './berries';
export * from './bushModel';
export { useT as useThreeT } from './catalog';
export type { DisplayLayerBarProps } from './DisplayLayerBar';
export { DisplayLayerBar } from './DisplayLayerBar';
export * from './displayLayers';
export * from './Effects';
export * from './geo';
export * from './HarvestCrate';
export * from './heroes';
export * from './hooks';
export * from './Lighting';
export { MapExtrusion } from './MapExtrusion';
export * from './OrchardRows';
export * from './PhysicsBodies';
export * from './Picker';
export * from './PieHero';
export * from './physics';
export * from './QualityPanel';
export * from './quality';
export * from './qualityPrefs';
export * from './qualityStore';
export type { SceneEnv, SceneProps } from './Scene';
export { Scene, SceneLights, useSceneEnv } from './Scene';
export * from './StudioFloor';
export * from './showcase';
export * from './stats';
export * from './textures';
export * from './timeline';
export * from './tokens';
export * from './useDisplayLayers';
export * from './usePbr';
export { ViewCube, type ViewCubeProps } from './ViewCube';
export type { Viewport3DProps } from './Viewport3D';
export { Viewport3D } from './Viewport3D';
export type { VariantMeta } from './variants';
export { variants } from './variants';
export * from './view-cube';
