import { request } from '../core/client.js';
import { ValidationError } from '../core/errors.js';
import { isValidProvinceId, isValidRegencyId, isValidDistrictId } from '../core/utils.js';
import type { Provinsi, Kabupaten, Kecamatan, Desa, WilayahResponse } from '../types.js';

/**
 * Mendapatkan daftar semua provinsi di Indonesia
 * @returns Promise dengan array provinsi
 * @example
 * const provinsi = await getProvinsi();
 * console.log(provinsi[0]); // { id: "11", name: "ACEH" }
 */
export async function getProvinsi(): Promise<Provinsi[]> {
  const res = await request<WilayahResponse<Provinsi>>('/wilayah', { level: 'provinsi' });
  return res.data;
}

/**
 * Mendapatkan daftar kabupaten/kota dalam suatu provinsi
 * @param provinceId - ID provinsi (2 digit, contoh: "18" untuk Lampung)
 * @returns Promise dengan array kabupaten
 * @throws {ValidationError} Jika format provinceId tidak valid
 */
export async function getKabupaten(provinceId: string): Promise<Kabupaten[]> {
  if (!isValidProvinceId(provinceId)) {
    throw new ValidationError(`Invalid provinceId format: ${provinceId}. Expected 2 digits.`);
  }
  const res = await request<WilayahResponse<Kabupaten>>('/wilayah', {
    level: 'kabupaten',
    parent_id: provinceId,
  });
  return res.data;
}

/**
 * Mendapatkan daftar kecamatan dalam suatu kabupaten
 * @param regencyId - ID kabupaten (4 digit, contoh: "1808")
 * @returns Promise dengan array kecamatan
 * @throws {ValidationError} Jika format regencyId tidak valid
 */
export async function getKecamatan(regencyId: string): Promise<Kecamatan[]> {
  if (!isValidRegencyId(regencyId)) {
    throw new ValidationError(`Invalid regencyId format: ${regencyId}. Expected 4 digits.`);
  }
  const res = await request<WilayahResponse<Kecamatan>>('/wilayah', {
    level: 'kecamatan',
    parent_id: regencyId,
  });
  return res.data;
}

/**
 * Mendapatkan daftar desa/kelurahan dalam suatu kecamatan
 * @param districtId - ID kecamatan (6 digit, contoh: "180811")
 * @returns Promise dengan array desa
 * @throws {ValidationError} Jika format districtId tidak valid
 */
export async function getDesa(districtId: string): Promise<Desa[]> {
  if (!isValidDistrictId(districtId)) {
    throw new ValidationError(`Invalid districtId format: ${districtId}. Expected 6 digits.`);
  }
  const res = await request<WilayahResponse<Desa>>('/wilayah', {
    level: 'desa',
    parent_id: districtId,
  });
  return res.data;
}
