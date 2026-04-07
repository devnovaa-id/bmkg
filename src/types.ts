// ========== Wilayah ==========
export interface Provinsi {
  id: string;
  name: string;
}

export interface Kabupaten {
  id: string;
  province_id: string;
  name: string;
}

export interface Kecamatan {
  id: string;
  regency_id: string;
  name: string;
}

export interface Desa {
  id: string;
  district_id: string;
  name: string;
  adm4: string;
}

export interface WilayahResponse<T> {
  success: boolean;
  level: string;
  parent_id?: string;
  data: T[];
}

// ========== Cuaca ==========
export interface LokasiCuaca {
  adm1: string;
  adm2: string;
  adm3: string;
  adm4: string;
  provinsi: string;
  kotkab: string;
  kecamatan: string;
  desa: string;
  lon: number;
  lat: number;
  timezone: string;
}

export interface CuacaItem {
  datetime: string;
  t: number;
  tcc: number;
  tp: number;
  weather: number;
  weather_desc: string;
  weather_desc_en: string;
  wd_deg: number;
  wd: string;
  wd_to: string;
  ws: number;
  hu: number;
  vs: number;
  vs_text: string;
  time_index: string;
  analysis_date: string;
  image: string;
  utc_datetime: string;
  local_datetime: string;
}

export interface DataCuacaPerLokasi {
  lokasi: LokasiCuaca & { type?: string };
  cuaca: CuacaItem[][];
}

export interface CuacaResponse {
  success: boolean;
  source: string;
  data: {
    lokasi: LokasiCuaca;
    data: DataCuacaPerLokasi[];
  };
}

export interface SearchDesaResult {
  adm4: string;
  provinsi: string;
  kabkot: string;
  kecamatan: string;
  desa: string;
}

export interface SearchDesaResponse {
  success: boolean;
  source: string;
  query: string;
  total: number;
  results: SearchDesaResult[];
}

// ========== Gempa ==========
export interface GempaTerkini {
  Tanggal: string;
  Jam: string;
  DateTime: string;
  Coordinates: string;
  Lintang: string;
  Bujur: string;
  Magnitude: string;
  Kedalaman: string;
  Wilayah: string;
  Potensi: string;
  Dirasakan?: string;
  Shakemap?: string;
  shakemap_url?: string;
}

export interface GempaListItem {
  Tanggal: string;
  Jam: string;
  DateTime: string;
  Coordinates: string;
  Lintang: string;
  Bujur: string;
  Magnitude: string;
  Kedalaman: string;
  Wilayah: string;
  Potensi: string;
}

export interface GempaDirasakan extends GempaListItem {
  Dirasakan: string;
}

export interface GempaResponse<T> {
  success: boolean;
  source: string;
  type: string;
  data: T;
  count?: number;
}
