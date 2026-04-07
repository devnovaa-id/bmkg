import { request } from '../core/client.js';
import type { GempaResponse, GempaTerkini, GempaListItem, GempaDirasakan } from '../types.js';

/**
 * Mendapatkan informasi gempa bumi terkini (terbaru)
 * @returns Gempa terkini dengan detail lengkap termasuk shakemap jika ada
 */
export async function getGempaTerkini(): Promise<GempaTerkini> {
  const res = await request<GempaResponse<GempaTerkini>>('/gempa', { type: 'terkini' });
  return res.data;
}

/**
 * Mendapatkan daftar 15-20 gempa terbaru (tanpa filter dirasakan)
 * @returns Array gempa terbaru
 */
export async function getGempaList(): Promise<GempaListItem[]> {
  const res = await request<GempaResponse<GempaListItem[]>>('/gempa', { type: 'list' });
  return res.data;
}

/**
 * Mendapatkan daftar gempa yang dirasakan oleh masyarakat
 * @returns Array gempa yang dirasakan, lengkap dengan skala MMI
 */
export async function getGempaDirasakan(): Promise<GempaDirasakan[]> {
  const res = await request<GempaResponse<GempaDirasakan[]>>('/gempa', { type: 'dirasakan' });
  return res.data;
}

/**
 * Mendapatkan semua data gempa sekaligus (terkini, list, dirasakan)
 * @returns Object dengan tiga properti: terkini, list, dirasakan
 */
export async function getAllGempa() {
  const [terkini, list, dirasakan] = await Promise.all([
    getGempaTerkini(),
    getGempaList(),
    getGempaDirasakan(),
  ]);
  return { terkini, list, dirasakan };
}

/**
 * Filter gempa berdasarkan magnitude minimum
 * @param magnitude - Nilai magnitude minimum (contoh: 5.0)
 * @param source - Sumber data: 'list' atau 'dirasakan'
 * @returns Array gempa yang memenuhi kriteria
 */
export async function getGempaByMagnitude(magnitude: number, source: 'list' | 'dirasakan' = 'list'): Promise<GempaListItem[]> {
  const data = source === 'list' ? await getGempaList() : await getGempaDirasakan();
  return data.filter(g => parseFloat(g.Magnitude) >= magnitude);
}

export * from '../types.js';
