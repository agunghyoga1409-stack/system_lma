export interface Project {
  id_project: string;
  nama_project: string;
}

export interface SPK {
  id_spk: string;
  nomor_spk: string;
  nama_pekerjaan: string;
  id_project: string;
}

export interface Material {
  id_material: string;
  nama_material: string;
  satuan: string;
  harga_satuan: number;
}

export interface Pembelian {
  id_pembelian: string;
  tanggal: string; // YYYY-MM-DD
  id_project: string;
  nama_project: string;
  id_spk: string;
  nomor_spk: string;
  nama_pekerjaan: string;
  id_material: string;
  nama_material: string;
  jumlah: number;
  satuan: string;
  harga_satuan: number;
  total: number;
  created_at: string;
  keterangan?: string;
}

export interface AppData {
  projects: Project[];
  spkList: SPK[];
  materials: Material[];
  pembelianList: Pembelian[];
}
