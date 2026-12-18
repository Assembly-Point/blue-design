/**
 * Picker.tsx: lets a person click, hover and select 3D objects, with an outline and optional gizmo.
 *
 * Where it lives: packages/three. A scene wraps its objects in PickerProvider, and each clickable
 * object uses Pickable. Demos and the builder use it to pick a shape and edit it.
 *
 * What it gives you: PickerProvider keeps the selected and hovered ids in React state, usePicker()
 * reads and changes them, and Pickable makes any object selectable by id. SelectionOutline draws
 * the highlight around the selected object (drei's Outlines). TransformControls (drei's move gizmo)
 * is imported here for editing.
 *
 * Worth knowing: the selection is plain React state, not part of the scene graph, so an app can
 * store or sync it like any other value.
 */
import { Outlines, TransformControls } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import { createContext, type ReactNode, useContext, useMemo, useState } from 'react';
import type * as THREE from 'three';
import { useSceneEnv } from './Scene';

interface PickerState {
  selected: string | null;
  hovered: string | null;
  select: (id: string | null) => void;
  hover: (id: string | null) => void;
}

const PickerCtx = createContext<PickerState | null>(null);

/**
 * Selection state for a set of <Pickable> meshes. Click empty space (via onMiss) to clear.
 * Pass `selected` to control the selection from outside (a hierarchy list, for example); leave it
 * out and the provider keeps its own state, as before.
 */
export function PickerProvider({
  children,
  initial = null,
  selected: controlled,
  onChange,
}: {
  children: ReactNode;
  initial?: string | null;
  selected?: string | null;
  onChange?: (id: string | null) => void;
}) {
  const [internal, setInternal] = useState<string | null>(initial);
  const [hovered, hover] = useState<string | null>(null);
  const selected = controlled === undefined ? internal : controlled;
  const value = useMemo<PickerState>(
    () => ({
      selected,
      hovered,
      hover,
      select: (id) => {
        setInternal(id);
        onChange?.(id);
      },
    }),
    [selected, hovered, onChange],
  );
  return (
    <PickerCtx.Provider value={value}>
      {/* invisible backdrop clears the selection when empty space is clicked */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: three.js mesh, not DOM */}
      <mesh
        position={[0, -0.01, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
        userData={{ apdsKeep: true }}
        onClick={() => value.select(null)}
      >
        <planeGeometry args={[200, 200]} />
      </mesh>
      {children}
    </PickerCtx.Provider>
  );
}

export function usePicker(): PickerState {
  const v = useContext(PickerCtx);
  if (!v) throw new Error('usePicker must be used inside <PickerProvider>');
  return v;
}

/**
 * Makes an object pickable: hover shows an outline in the muted token, selection in the accent
 * token. Children is a render function that gets the outline element: put it inside the mesh,
 * for example `<Pickable id="a">{(outline) => <mesh><boxGeometry />{outline}</mesh>}</Pickable>`.
 */
export function Pickable({
  id,
  children,
  position,
  gizmo,
}: {
  id: string;
  children: (outline: ReactNode) => ReactNode;
  position?: [number, number, number];
  /** Attach a transform gizmo while selected. */
  gizmo?: 'translate' | 'rotate' | 'scale';
}) {
  const { tokens } = useSceneEnv();
  const { selected, hovered, select, hover } = usePicker();
  const [group, setGroup] = useState<THREE.Group | null>(null);
  const isSel = selected === id;
  const isHover = hovered === id && !isSel;

  const stop = (e: ThreeEvent<MouseEvent>) => e.stopPropagation();
  return (
    <>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: three.js group, not DOM */}
      <group
        ref={setGroup}
        position={position}
        onClick={(e) => {
          stop(e);
          select(id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          hover(id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          hover(null);
          document.body.style.cursor = '';
        }}
      >
        {children(
          isSel || isHover ? (
            <SelectionOutline
              color={isSel ? tokens.acc : tokens.mute}
              thickness={isSel ? 4 : 2.5}
            />
          ) : null,
        )}
      </group>
      {isSel && gizmo && group && <TransformGizmo target={group} mode={gizmo} />}
    </>
  );
}

/**
 * Outline for the mesh it is placed inside. Use directly in a mesh when you do not need
 * the full Pickable wrapper. `thickness` is in screen pixels (drei's Outlines with screenspace off:
 * the old 0.05 default was a twentieth of a pixel, so no outline showed at all).
 */
export function SelectionOutline({ color, thickness = 3 }: { color: string; thickness?: number }) {
  return <Outlines thickness={thickness} color={color} screenspace={false} angle={Math.PI} />;
}

/**
 * Move/rotate/scale gizmo for an object. With <OrbitControls makeDefault /> the camera
 * controls pause while a handle is dragged.
 */
export function TransformGizmo({
  target,
  mode = 'translate',
}: {
  target: THREE.Object3D;
  mode?: 'translate' | 'rotate' | 'scale';
}) {
  return <TransformControls object={target} mode={mode} size={0.8} />;
}
