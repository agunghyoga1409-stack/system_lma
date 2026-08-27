import React, { useState, useMemo } from "react";
import { Pembelian, Project, SPK } from "../types";
import { formatRupiah, formatTanggalIndo } from "../utils/formatters";
import {
  Search,
  Filter,
  Trash2,
  Edit,
  FileSpreadsheet,
  Download,
  Calendar,
  XCircle,
  Building2,
  Package,
} from "lucide-react";
import { exportPembelianToExcel } from "../utils/exportExcel";
import { exportPembelianToPDF } from "../utils/exportPdf";

interface PembelianTableProps {
  items: Pembelian[];
  projects: Project[];
  spkList: SPK[];
  onEdit: (item: Pembelian) => void;
  onDelete: (id_pembelian: string) => void;
}

export const PembelianTable: React.FC<PembelianTableProps> = ({
  items,
  projects,
  spkList,
  onEdit,
  onDelete,
}) => {
  // Filter States
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [selectedSpkId, setSelectedSpkId] = useState<string>("");
  const [filterStartDate, setFilterStartDate] = useState<string>("");
  const [filterEndDate, setFilterEndDate] = useState<string>("");

  // Confirmation modal for delete
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Available SPKs filtered by selected project
  const availableSPKs = useMemo(() => {
    if (!selectedProjectId) return spkList;
    return spkList.filter((s) => s.id_project === selectedProjectId);
  }, [spkList, selectedProjectId]);

  // Filtered Items logic
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      // 1. Search term
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matchName = item.nama_material.toLowerCase().includes(q);
        const matchProj = (item.nama_project || "").toLowerCase().includes(q);
        const matchSpk = (item.nomor_spk || "").toLowerCase().includes(q);
        const matchPek = (item.nama_pekerjaan || "").toLowerCase().includes(q);
        const matchId = (item.id_pembelian || "").toLowerCase().includes(q);
        if (!matchName && !matchProj && !matchSpk && !matchPek && !matchId) {
          return false;
        }
      }

      // 2. Filter Project
      if (selectedProjectId && item.id_project !== selectedProjectId) {
        return false;
      }

      // 3. Filter SPK
      if (selectedSpkId && item.id_spk !== selectedSpkId) {
        return false;
      }

      // 4. Date Range
      if (filterStartDate && item.tanggal < filterStartDate) {
        return false;
      }
      if (filterEndDate && item.tanggal > filterEndDate) {
        return false;
      }

      return true;
    });
  }, [items, searchTerm, selectedProjectId, selectedSpkId, filterStartDate, filterEndDate]);

  // Calculate Total from displayed data
  const totalDisplayedPengeluaran = useMemo(() => {
    return filteredItems.reduce((acc, curr) => acc + (Number(curr.total) || 0), 0);
  }, [filteredItems]);

  const activeProject = projects.find((p) => p.id_project === selectedProjectId);

  const handleClearFilters = () => {
    setSearchTerm("");
    setSelectedProjectId("");
    setSelectedSpkId("");
    setFilterStartDate("");
    setFilterEndDate("");
  };

  const hasActiveFilters =
    Boolean(searchTerm) ||
    Boolean(selectedProjectId) ||
    Boolean(selectedSpkId) ||
    Boolean(filterStartDate) ||
    Boolean(filterEndDate);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Table Header & Filters */}
      <div className="p-4 sm:p-6 border-b border-slate-200 bg-slate-50/50">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Data Pembelian Material
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                {filteredItems.length} transaksi
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Data transaksi terpusat. Urutan data terbaru berada di baris teratas.
            </p>
          </div>

          {/* Quick Export Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => exportPembelianToExcel(filteredItems, activeProject?.nama_project || null)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-lg transition-colors"
              title="Download format Excel (.xlsx)"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Export Excel ({filteredItems.length})</span>
            </button>

            <button
              onClick={() => exportPembelianToPDF(filteredItems, activeProject?.nama_project || null)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-300 rounded-lg transition-colors"
              title="Download format PDF"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export PDF</span>
            </button>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="mt-4 pt-4 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          {/* 1. Search Box */}
          <div className="lg:col-span-3 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari material, SPK, project..."
              className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
            />
          </div>

          {/* 2. Filter Project */}
          <div className="lg:col-span-3">
            <select
              value={selectedProjectId}
              onChange={(e) => {
                setSelectedProjectId(e.target.value);
                setSelectedSpkId("");
              }}
              className="w-full px-3 py-1.5 text-xs sm:text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white font-medium text-slate-800"
            >
              <option value="">Semua Project (Keseluruhan) ▼</option>
              {projects.map((p) => (
                <option key={p.id_project} value={p.id_project}>
                  {p.id_project} - {p.nama_project}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Filter SPK */}
          <div className="lg:col-span-3">
            <select
              value={selectedSpkId}
              onChange={(e) => setSelectedSpkId(e.target.value)}
              className="w-full px-3 py-1.5 text-xs sm:text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white text-slate-800"
            >
              <option value="">Semua SPK ▼</option>
              {availableSPKs.map((spk) => (
                <option key={spk.id_spk} value={spk.id_spk}>
                  {spk.nomor_spk} ({spk.nama_pekerjaan})
                </option>
              ))}
            </select>
          </div>

          {/* 4. Filter Tanggal */}
          <div className="lg:col-span-2 flex items-center gap-1.5">
            <div className="relative w-full">
              <input
                type="date"
                value={filterStartDate}
                onChange={(e) => setFilterStartDate(e.target.value)}
                placeholder="Dari tgl"
                className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                title="Filter Tanggal Mulai"
              />
            </div>
            <span className="text-slate-400 text-xs">-</span>
            <div className="relative w-full">
              <input
                type="date"
                value={filterEndDate}
                onChange={(e) => setFilterEndDate(e.target.value)}
                placeholder="Sampai tgl"
                className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                title="Filter Tanggal Akhir"
              />
            </div>
          </div>

          {/* 5. Clear Filters Button */}
          {hasActiveFilters && (
            <div className="lg:col-span-1 flex items-center">
              <button
                onClick={handleClearFilters}
                className="w-full flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-200"
                title="Hapus semua filter"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Table Data */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm text-slate-700">
          <thead className="bg-slate-900 text-slate-100 uppercase text-[11px] tracking-wider">
            <tr>
              <th className="px-3.5 py-3 text-center w-12 font-bold">No</th>
              <th className="px-3.5 py-3 whitespace-nowrap font-bold">Tanggal</th>
              <th className="px-3.5 py-3 font-bold">Project</th>
              <th className="px-3.5 py-3 font-bold">SPK</th>
              <th className="px-3.5 py-3 font-bold">Pekerjaan</th>
              <th className="px-3.5 py-3 font-bold">Material</th>
              <th className="px-3.5 py-3 text-right font-bold">Jumlah</th>
              <th className="px-3.5 py-3 text-center font-bold">Satuan</th>
              <th className="px-3.5 py-3 text-right font-bold">Harga Satuan</th>
              <th className="px-3.5 py-3 text-right font-bold">Total</th>
              <th className="px-3.5 py-3 text-center font-bold w-24">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={11} className="px-4 py-12 text-center text-slate-400">
                  <Package className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                  <p className="font-semibold text-slate-600 text-sm">
                    Tidak ada data pembelian yang sesuai filter
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Silakan ubah kata kunci pencarian atau tambah pembelian baru di atas.
                  </p>
                </td>
              </tr>
            ) : (
              filteredItems.map((item, idx) => (
                <tr
                  key={item.id_pembelian}
                  className="hover:bg-blue-50/40 transition-colors group"
                >
                  <td className="px-3.5 py-3 text-center text-slate-500 font-medium">
                    {idx + 1}
                  </td>
                  <td className="px-3.5 py-3 whitespace-nowrap font-medium text-slate-900">
                    {formatTanggalIndo(item.tanggal)}
                  </td>
                  <td className="px-3.5 py-3">
                    <span className="font-semibold text-slate-900">
                      {item.nama_project || "-"}
                    </span>
                    <span className="block text-[11px] text-slate-400">
                      {item.id_project}
                    </span>
                  </td>
                  <td className="px-3.5 py-3 whitespace-nowrap font-medium text-blue-700">
                    {item.nomor_spk || "-"}
                  </td>
                  <td className="px-3.5 py-3 text-slate-600 max-w-[180px] truncate" title={item.nama_pekerjaan}>
                    {item.nama_pekerjaan || "-"}
                  </td>
                  <td className="px-3.5 py-3">
                    <span className="font-bold text-slate-800">
                      {item.nama_material}
                    </span>
                    {item.id_material === "CUSTOM" && (
                      <span className="ml-1.5 inline-block px-1.5 py-0.2 bg-amber-100 text-amber-800 text-[10px] rounded font-medium">
                        Custom
                      </span>
                    )}
                  </td>
                  <td className="px-3.5 py-3 text-right font-semibold text-slate-800">
                    {item.jumlah}
                  </td>
                  <td className="px-3.5 py-3 text-center">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs font-medium">
                      {item.satuan}
                    </span>
                  </td>
                  <td className="px-3.5 py-3 text-right text-slate-700 font-medium whitespace-nowrap">
                    {formatRupiah(item.harga_satuan)}
                  </td>
                  <td className="px-3.5 py-3 text-right font-bold text-blue-900 whitespace-nowrap bg-blue-50/20">
                    {formatRupiah(item.total)}
                  </td>
                  <td className="px-3.5 py-3 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => onEdit(item)}
                        className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-md transition-colors"
                        title="Edit Transaksi"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeletingId(item.id_pembelian)}
                        className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-100 rounded-md transition-colors"
                        title="Hapus Transaksi"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* TOTAL PENGELUARAN BANNER (Requirement #16) */}
      <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 to-slate-800 text-white border-t border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div>
          <span className="text-xs uppercase tracking-wider text-slate-300 font-bold block">
            {selectedProjectId && activeProject
              ? `TOTAL PENGELUARAN PROJECT: ${activeProject.nama_project.toUpperCase()}`
              : "TOTAL SELURUH PENGELUARAN MATERIAL:"}
          </span>
          <span className="text-xs text-slate-400">
            Dihitung otomatis dari {filteredItems.length} transaksi yang ditampilkan
          </span>
        </div>

        <div className="text-right">
          <div className="text-xl sm:text-2xl font-black text-amber-400 tracking-tight">
            {formatRupiah(totalDisplayedPengeluaran)}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 border border-slate-200">
            <h4 className="text-base font-bold text-slate-900 mb-2">
              Konfirmasi Hapus Transaksi
            </h4>
            <p className="text-sm text-slate-600 mb-5">
              Apakah Anda yakin ingin menghapus data transaksi ini? Data yang dihapus tidak dapat dikembalikan.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  onDelete(deletingId);
                  setDeletingId(null);
                }}
                className="px-4 py-2 text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
