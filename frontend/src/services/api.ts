import axios, { AxiosInstance } from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'

const api: AxiosInstance = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
})

export interface Expansion {
  id: string
  name: string
  category: string
  drum_sounds: string[]
  color_hex: string
  native_instruments_id?: string
}

export interface PatternRequest {
  prompt: string
  expansion_id: string
  bpm: number
  swing: number
}

export interface Pattern {
  id: string
  prompt: string
  expansion_id: string
  midi_data: {
    grid: boolean[][]
    rows: number
    cols: number
    style?: string
  }
  bpm: number
  swing: number
  created_at: string
  updated_at: string
}

export const apiService = {
  async listExpansions(limit: number = 50, skip: number = 0): Promise<Expansion[]> {
    const response = await api.get('/expansions', { params: { limit, skip } })
    return response.data
  },

  async getExpansion(id: string): Promise<Expansion> {
    const response = await api.get(`/expansions/${id}`)
    return response.data
  },

  async generatePattern(request: PatternRequest): Promise<Pattern> {
    const response = await api.post('/patterns/generate', request)
    return response.data
  },

  async getPattern(id: string): Promise<Pattern> {
    const response = await api.get(`/patterns/${id}`)
    return response.data
  },

  async exportPattern(id: string): Promise<Blob> {
    const response = await api.post(`/patterns/${id}/export`)
    const midiHex = response.data.midi_data
    const bytes = Buffer.from(midiHex, 'hex')
    return new Blob([bytes], { type: 'audio/midi' })
  },

  async savePattern(patternId: string, name: string, userId: string = 'default'): Promise<any> {
    const response = await api.post('/user/patterns/save', {
      pattern_id: patternId,
      name,
      user_id: userId,
    })
    return response.data
  },

  async getUserPatterns(userId: string = 'default'): Promise<Pattern[]> {
    const response = await api.get('/user/patterns', { params: { user_id: userId } })
    return response.data
  },
}

export default apiService
