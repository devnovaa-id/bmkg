import { request } from '../core/client.js';
import { ValidationError, NotFoundError } from '../core/errors.js';
import { isValidAdm4 } from '../core/utils.js';
import type { CuacaResponse, SearchDesaResponse, SearchDesaResult } from '../types.js';

/**
 * Mendapatkan prakiraan cuaca berdasarkan kode ADM4 (desa)
 * @param adm4 - Kode ADM4 (format: xx.xx.xx.xxxx, contoh: "18.08.11.2009")
 * @returns Data cuaca lengkap untuk lokasi tersebut
 * @throws {ValidationError} Jika format adm4 tidak valid
 * @throws {NotFoundError} Jika data tidak ditemukan
 */
export async function getCuacaByAdm4(adm4: string): Promise<CuacaResponse> {
  if (!isValidAdm4(adm4)) {
    throw new ValidationError(`Invalid adm4 format: ${adm4}. Expected format: XX.XX.XX.XXXX`);
  }
  const response = await request<CuacaResponse>('/cuaca', { adm4 });
  if (!response.success || !response.data) {
    throw new NotFoundError(`Cuaca for adm4 ${adm4}`);
  }
  return response;
}

/**
 * Mencari desa berdasarkan nama atau kata kunci
 * @param query - Nama desa, kecamatan, atau kabupaten (contoh: "marga jaya")
 * @returns Daftar desa yang cocok dengan informasi lokasi
 */
export async function searchDesa(query: string): Promise<SearchDesaResponse> {
  if (!query || query.trim().length === 0) {
    throw new ValidationError('Query cannot be empty');
  }
  return request<SearchDesaResponse>('/cuaca', { q: query });
}

/**
 * Mendapatkan prakiraan cuaca dengan pencarian otomatis (mengambil hasil pertama)
 * @param query - Nama desa atau kata kunci
 * @returns Data cuaca untuk desa pertama yang ditemukan
 * @throws {NotFoundError} Jika tidak ada desa yang cocok
 */
export async function getCuacaByQuery(query: string): Promise<CuacaResponse> {
  const searchResult = await searchDesa(query);
  if (!searchResult.results || searchResult.results.length === 0) {
    throw new NotFoundError(`No desa found for query: ${query}`);
  }
  const firstResult = searchResult.results[0];
  return getCuacaByAdm4(firstResult.adm4);
}

/**
 * Mendapatkan prakiraan cuaca untuk beberapa hari ke depan
 * @param adm4 - Kode ADM4
 * @returns Array data cuaca per hari (masing-masing berisi array per 3 jam)
 */
export async function getCuacaForecast(adm4: string): Promise<CuacaResponse['data']['data'][0]['cuaca']> {
  const response = await getCuacaByAdm4(adm4);
  return response.data.data[0].cuaca;
}

/**
 * Mendapatkan semua kemungkinan desa berdasarkan pencarian
 * @param query - Kata kunci
 * @returns Array hasil pencarian (tanpa memanggil cuaca)
 */
export async function suggestDesa(query: string): Promise<SearchDesaResult[]> {
  const response = await searchDesa(query);
  return response.results;
}

export * from '../types.js';
