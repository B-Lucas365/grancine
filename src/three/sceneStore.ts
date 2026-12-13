import { create } from 'zustand'

/**
 * intro    → câmera desce do teto até a visão geral
 * overview → visão geral da sala, marcando poltronas
 * focus    → voo até a poltrona (close), emenda no pov
 * pov      → vista da tela a partir da poltrona, em tela cheia
 * show     → ingresso confirmado: luzes apagam e o filme começa
 */
export type SceneMode = 'intro' | 'overview' | 'focus' | 'pov' | 'show'

interface SceneState {
  mode: SceneMode
  focusSeat: string | null
  hovered: string | null
  lights: number
  playing: boolean
  showNumbers: boolean
  /** modo "vista da tela": clicar numa poltrona leva a câmera até ela, em primeira pessoa */
  preview: boolean
  setMode: (mode: SceneMode) => void
  focus: (seat: string) => void
  setHovered: (seat: string | null) => void
  setLights: (v: number) => void
  setPlaying: (v: boolean) => void
  toggleNumbers: () => void
  setPreview: (v: boolean) => void
  resetScene: () => void
}

export const useScene = create<SceneState>()((set) => ({
  mode: 'intro',
  focusSeat: null,
  hovered: null,
  lights: 1,
  playing: false,
  showNumbers: false,
  preview: false,
  setMode: (mode) => set({ mode }),
  focus: (seat) => set({ focusSeat: seat, mode: 'focus', hovered: null }),
  setHovered: (hovered) => set({ hovered }),
  setLights: (lights) => set({ lights }),
  setPlaying: (playing) => set({ playing }),
  toggleNumbers: () => set((s) => ({ showNumbers: !s.showNumbers })),
  setPreview: (preview) => set({ preview }),
  resetScene: () =>
    set({ mode: 'intro', focusSeat: null, hovered: null, lights: 1, playing: false, preview: false }),
}))

/** Valores suavizados por frame, lidos pelos materiais sem causar re-render no React. */
export const sceneLevel = { lights: 1, screen: 0 }
