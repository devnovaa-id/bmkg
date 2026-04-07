import assert from 'node:assert';
import { describe, it } from 'node:test';

// Import dari hasil build (dist)
import { 
  getProvinsi, 
  getKabupaten, 
  getKecamatan, 
  getDesa,
  configure,
  clearCache,
  BMKGError
} from '../dist/index.js';

import {
  getCuacaByAdm4,
  searchDesa,
  getCuacaByQuery
} from '../dist/cuaca/index.js';

import {
  getGempaTerkini,
  getGempaList,
  getGempaDirasakan,
  getGempaByMagnitude
} from '../dist/gempa/index.js';

describe('@devnovaa-id/bmkg - Real API Tests', () => {
  // Konfigurasi untuk test (matikan cache)
  configure({ enableCache: false, logErrors: false });

  // ========== WILAYAH ==========
  describe('Wilayah', () => {
    it('getProvinsi should return all provinces', async () => {
      const provinsi = await getProvinsi();
      assert.ok(Array.isArray(provinsi));
      assert.ok(provinsi.length >= 34);
      
      const aceh = provinsi.find(p => p.id === '11');
      assert.ok(aceh);
      assert.strictEqual(aceh.name, 'ACEH');
    });

    it('getKabupaten should return kabupaten for valid province', async () => {
      const kabupaten = await getKabupaten('18');
      assert.ok(Array.isArray(kabupaten));
      assert.ok(kabupaten.length > 10);
      
      const bandarLampung = kabupaten.find(k => k.id === '1871');
      assert.ok(bandarLampung);
      assert.strictEqual(bandarLampung.name, 'KOTA BANDAR LAMPUNG');
    });

    it('getKabupaten should throw error for invalid provinceId', async () => {
      let error: any;
      try {
        await getKabupaten('123');
      } catch (err) {
        error = err;
      }
      assert.ok(error);
      assert.ok(error.message.includes('Invalid provinceId'));
    });

    it('getKecamatan should return kecamatan for valid regency', async () => {
      const kecamatan = await getKecamatan('1808');
      assert.ok(Array.isArray(kecamatan));
      assert.ok(kecamatan.length > 10);
      
      const negaraBatin = kecamatan.find(k => k.id === '180811');
      assert.ok(negaraBatin);
      assert.strictEqual(negaraBatin.name, 'Negara Batin');
    });

    it('getDesa should return desa for valid district', async () => {
      const desa = await getDesa('180811');
      assert.ok(Array.isArray(desa));
      assert.ok(desa.length > 10);
      
      const margaJaya = desa.find(d => d.name === 'Marga Jaya');
      assert.ok(margaJaya);
      assert.strictEqual(margaJaya.adm4, '18.08.11.2009');
    });
  });

  // ========== CUACA ==========
  describe('Cuaca', () => {
    it('getCuacaByAdm4 should return weather data', async () => {
      const cuaca = await getCuacaByAdm4('18.08.11.2009');
      assert.ok(cuaca.success);
      assert.strictEqual(cuaca.data.lokasi.adm4, '18.08.11.2009');
      assert.strictEqual(cuaca.data.lokasi.desa, 'Marga Jaya');
      assert.ok(cuaca.data.data.length > 0);
      
      const firstDay = cuaca.data.data[0];
      assert.ok(firstDay.cuaca.length > 0);
      const firstForecast = firstDay.cuaca[0][0];
      assert.ok(typeof firstForecast.t === 'number');
      assert.ok(firstForecast.weather_desc);
    });

    it('searchDesa should find desa by keyword', async () => {
      const result = await searchDesa('marga jaya');
      assert.ok(result.success);
      assert.ok(result.total > 0);
      assert.ok(result.results.length > 0);
      
      const found = result.results.find(r => r.adm4 === '18.08.11.2009');
      assert.ok(found);
      assert.strictEqual(found.desa, 'Marga Jaya');
      assert.strictEqual(found.kabkot, 'KAB. WAY KANAN');
    });

    it('getCuacaByQuery should return weather for first matched desa', async () => {
      const cuaca = await getCuacaByQuery('marga jaya');
      assert.ok(cuaca.success);
      assert.ok(cuaca.data.lokasi.desa.includes('Marga Jaya'));
    });

    it('getCuacaByAdm4 should throw ValidationError for invalid format', async () => {
      let error: any;
      try {
        await getCuacaByAdm4('invalid');
      } catch (err) {
        error = err;
      }
      assert.ok(error);
      assert.ok(error.message.includes('Invalid adm4'));
    });

    it('getCuacaByAdm4 should throw error for non-existent adm4', async () => {
      let error: any;
      try {
        await getCuacaByAdm4('99.99.99.9999');
      } catch (err) {
        error = err;
      }
      assert.ok(error);
      // API returns HTTP 500 for invalid adm4
      assert.ok(error.message.includes('HTTP 500') || error.message.includes('not found'));
    });
  });

  // ========== GEMPA ==========
  describe('Gempa', () => {
    it('getGempaTerkini should return latest earthquake', async () => {
      const gempa = await getGempaTerkini();
      assert.ok(gempa.Tanggal);
      assert.ok(gempa.Jam);
      assert.ok(gempa.Magnitude);
      assert.ok(gempa.Wilayah);
      assert.ok(gempa.Kedalaman);
      
      if (gempa.shakemap_url) {
        assert.ok(gempa.shakemap_url.startsWith('https://'));
      }
    });

    it('getGempaList should return array of earthquakes', async () => {
      const list = await getGempaList();
      assert.ok(Array.isArray(list));
      assert.ok(list.length >= 5);
      
      const first = list[0];
      assert.ok(first.Tanggal);
      assert.ok(first.Magnitude);
      assert.ok(first.Wilayah);
    });

    it('getGempaDirasakan should return felt earthquakes', async () => {
      const dirasakan = await getGempaDirasakan();
      assert.ok(Array.isArray(dirasakan));
      
      if (dirasakan.length > 0) {
        assert.ok(dirasakan[0].Dirasakan);
      }
    });

    it('getGempaByMagnitude should filter correctly', async () => {
      const besar = await getGempaByMagnitude(5.0);
      assert.ok(Array.isArray(besar));
      
      for (const g of besar) {
        const mag = parseFloat(g.Magnitude);
        assert.ok(mag >= 5.0);
      }
      
      // Pastikan yang lebih kecil tidak termasuk
      const semua = await getGempaList();
      const kecil = semua.filter(g => parseFloat(g.Magnitude) < 5.0);
      const besarIds = new Set(besar.map(g => g.DateTime));
      for (const g of kecil) {
        assert.ok(!besarIds.has(g.DateTime));
      }
    });
  });

  // ========== EDGE CASES ==========
  describe('Error handling & configuration', () => {
    it('configure should work without errors', () => {
      configure({ timeout: 5000, retries: 2 });
      assert.ok(true);
    });

    it('clearCache should work without errors', () => {
      clearCache();
      assert.ok(true);
    });

    it('BMKGError class should be constructable', () => {
      const err = new BMKGError('Test error', 'TEST_CODE', 500);
      assert.ok(err instanceof Error);
      assert.strictEqual(err.name, 'BMKGError');
      assert.strictEqual(err.code, 'TEST_CODE');
      assert.strictEqual(err.status, 500);
    });
  });
});
