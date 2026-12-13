import { seededRandom } from '../lib/format'

/** Planta da sala (unidades em metros). A tela fica em z≈-0.9 e as fileiras sobem em +z. */
export const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'] as const
export const SEATS_PER_ROW = 12
export const SEAT_GAP = 0.95
export const ROW_DEPTH = 1.4
export const ROW_RISE = 0.42
export const FIRST_ROW_Z = 6.5

export const ROOM = {
  halfWidth: 8,
  platformHalfWidth: 6.1,
  front: -1,
  back: FIRST_ROW_Z + ROWS.length * ROW_DEPTH + 0.8,
  height: 11,
}

export const SCREEN = { width: 13, height: 5.44, y: 4.7, z: -0.9 }

export interface SeatInfo {
  id: string
  row: string
  number: number
  index: number
  position: [number, number, number]
}

export const rowZ = (i: number) => FIRST_ROW_Z + i * ROW_DEPTH
export const rowY = (i: number) => i * ROW_RISE

export const SEATS: SeatInfo[] = ROWS.flatMap((row, r) =>
  Array.from({ length: SEATS_PER_ROW }, (_, n) => ({
    id: `${row}${n + 1}`,
    row,
    number: n + 1,
    index: r * SEATS_PER_ROW + n,
    position: [(n - (SEATS_PER_ROW - 1) / 2) * SEAT_GAP, rowY(r), rowZ(r) + 0.12] as [number, number, number],
  })),
)

export const SEAT_BY_ID = new Map(SEATS.map((s) => [s.id, s]))

/** Altura do piso em um ponto z da sala (degraus). */
export function floorAt(z: number) {
  const i = Math.floor((z - (FIRST_ROW_Z - ROW_DEPTH / 2)) / ROW_DEPTH)
  return Math.max(0, Math.min(ROWS.length - 1, i)) * ROW_RISE
}

/**
 * Ocupação simulada e determinística por sessão: o centro e o fundo enchem
 * primeiro, como numa sala de verdade.
 */
export function occupiedSeats(sessionId: string): Set<string> {
  const rand = seededRandom(sessionId)
  const fill = 0.22 + rand() * 0.25
  const out = new Set<string>()
  for (const s of SEATS) {
    const r = ROWS.indexOf(s.row as (typeof ROWS)[number])
    const center = 1 - Math.abs(s.number - (SEATS_PER_ROW + 1) / 2) / (SEATS_PER_ROW / 2)
    const depth = Math.sin((r / (ROWS.length - 1)) * Math.PI * 0.85 + 0.3)
    const p = fill * (0.35 + 0.9 * center * depth)
    if (rand() < p) out.add(s.id)
  }
  return out
}
