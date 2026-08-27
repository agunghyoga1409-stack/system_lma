import React, { useState, useMemo } from "react";
import { Project, Pembelian } from "../types";
import { formatRupiah, formatTanggalIndo } from "../utils/formatters";
import { exportPembelianToExcel } from "../utils/exportExcel";
import { exportPembelianToPDF } from "../utils/exportPdf";
import {
  FileSpreadsheet,
  Download,
  Building,
  Layers,
  DollarSign,
  TrendingUp,
  BarChart3,
  CheckCircle2,
  Calendar,
} from "lucide-react";

interface LaporanViewProps {
  projects: Project[];
  pembelianList: Pembelian[];
}

export const LaporanView: React.FC<LaporanViewProps> = ({
  projects,
  pembelianList,
}) => {
  // Report Mode: "project" or "keseluruhan"
  const [reportType, setReportType] = useState<"project" | "keseluruhan">("keseluruhan");
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    projects[0]?.id_project || ""
  );

  // Filtered dataset for reporting
  const reportData = useMemo(() => {
    if (reportType === "project" && selectedProjectId) {
      return pembelianList.filter((p) => p.id_project === selectedProjectId);
    }
    return pembelianList;
  }, [reportType, selectedProjectId, pembelianList]);

  // Selected Project Object
  const currentProject = projects.find((p) => p.id_project === selectedProjectId);

  // Total Expenditure
  const totalPengeluaran = useMemo(() => {
    return reportData.reduce((acc, curr) => acc + Number(curr.total || 0), 0);
  }, [reportData]);

  // Project Breakdown Analytics
  const projectBreakdowns = useMemo(() => {
    const map: { [key: string]: { name: string; total: number; count: number } } = {};
    pembelianList.forEach((p) => {
      const projId = p.id_project || "UNKNOWN";
      if (!map[projId]) {
        map[projId] = {
          name: p.nama_project || projId,
          total: 0,
          count: 0,
        };
      }
      map[projId].total += Number(p.total || 0);
      map[projId].count += 1;
    });
    return Object.entries(map).sort((a, b) => b[1].total - a[1].total);
  }, [pembelianList]);

  // Top Material Expenditure
  const topMaterials = useMemo(() => {
    const map: { [key: string]: { total: number; count: number; satuan: string } } = {};
    reportData.forEach((p) => {
      const name = p.nama_material || "Lainnya";
      if (!map[name]) {
        map[name] = { total: 0, count: 0, satuan: p.satuan };
      }
      map[name].total += Number(p.total || 0);
      map[name].count += Number(p.jumlah || 0);
    });
    return Object.entries(map)
      .sort((a, b) => b[1].total - a[1].total)
      .slice(0, 5);
  }, [reportData]);

  const handleExportExcel = () => {
    if (reportType === "project") {
      exportPembelianToExcel(reportData, currentProject?.nama_project || "Project");
    } else {
      exportPembelianToExcel(reportData, null);
    }
  };

  const handleExportPDF = () => {
    if (reportType === "project") {
      exportPembelianToPDF(reportData, currentProject?.nama_project || "Project");
    } else {
      exportPembelianToPDF(reportData, null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Mode Switcher */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Laporan & Rekapitulasi Pengeluaran Material
            </h2>
            <p className="text-xs text-slate-500">
              Pilih jenis laporan untuk memonitor anggaran dan ekspor ke Excel (.xlsx) atau PDF resmi.
            </p>
          </div>

          {/* Export Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleExportExcel}
              className="flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>
                {reportType === "project" ? "EXPORT EXCEL PROJECT" : "EXPORT EXCEL KESELURUHAN"}
              </span>
            </button>

            <button
              onClick={handleExportPDF}
              className="flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors"
            >
              <Download className="w-4 h-4 text-rose-600" />
              <span>Export PDF</span>
            </button>
          </div>
        </div>

        {/* 2 Jenis Laporan Toggle Buttons (Requirement #17) */}
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex bg-slate-100 p-1 rounded-lg w-fit border border-slate-200">
            <button
              onClick={() => setReportType("keseluruhan")}
              className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-md transition-all ${
                reportType === "keseluruhan"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              B. Laporan Keseluruhan Project
            </button>
            <button
              onClick={() => setReportType("project")}
              className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-md transition-all ${
                reportType === "project"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              A. Laporan Sesuai Project
            </button>
          </div>

          {/* Project Selector when Mode = "project" */}
          {reportType === "project" && (
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-700 whitespace-nowrap">
                Pilih Project:
              </label>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="px-3 py-1.5 text-xs sm:text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-semibold bg-white text-slate-900"
              >
                {projects.map((p) => (
                  <option key={p.id_project} value={p.id_project}>
                    {p.id_project} - {p.nama_project}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* KPI Cards Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Card 1: Total Pengeluaran */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {reportType === "project" ? `Pengeluaran ${currentProject?.nama_project}` : "Total Seluruh Pengeluaran"}
            </span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 tracking-tight">
            {formatRupiah(totalPengeluaran)}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Total akumulasi biaya material tersimpan
          </p>
        </div>

        {/* Card 2: Jumlah Transaksi */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Volume Transaksi
            </span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 tracking-tight">
            {reportData.length} <span className="text-base font-medium text-slate-500">Transaksi</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Tercatat di sistem database terpusat
          </p>
        </div>

        {/* Card 3: Status Laporan */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Cakupan Laporan
            </span>
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <Building className="w-5 h-5" />
            </div>
          </div>
          <div className="text-base font-bold text-slate-900 truncate">
            {reportType === "project" ? (
              <span>{currentProject?.nama_project || "Project"}</span>
            ) : (
              <span>{projects.length} Project Aktif</span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Siap diekspor ke file .xlsx dan PDF
          </p>
        </div>
      </div>

      {/* Analytics Breakdown Visual */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Pengeluaran Berdasarkan Project */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Komposisi Pengeluaran per Project
              </h3>
            </div>
            <span className="text-[11px] text-slate-400">Peringkat Tertinggi</span>
          </div>

          <div className="space-y-3">
            {projectBreakdowns.map(([projId, data]) => {
              const percentage = totalPengeluaran > 0 ? (data.total / totalPengeluaran) * 100 : 0;
              return (
                <div key={projId} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-800">
                      {projId} - {data.name} ({data.count} trx)
                    </span>
                    <span className="font-bold text-slate-900">
                      {formatRupiah(data.total)}
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-blue-600 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, Math.max(5, percentage))}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Top 5 Material by Value */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-900">
                5 Material dengan Nilai Pembelian Terbesar
              </h3>
            </div>
            <span className="text-[11px] text-slate-400">Filter Aktif</span>
          </div>

          <div className="space-y-2.5">
            {topMaterials.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">Belum ada data material</p>
            ) : (
              topMaterials.map(([matName, data], i) => (
                <div
                  key={matName}
                  className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-[10px]">
                      {i + 1}
                    </span>
                    <div>
                      <span className="font-bold text-slate-800">{matName}</span>
                      <span className="text-[11px] text-slate-500 block">
                        Volume: {data.count} {data.satuan}
                      </span>
                    </div>
                  </div>
                  <div className="font-bold text-slate-900">
                    {formatRupiah(data.total)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Laporan Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              Rincian Tabel Laporan Transaksi
            </h3>
            <p className="text-xs text-slate-500">
              Format siap cetak dan diekspor ke Excel (.xlsx)
            </p>
          </div>
          <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-bold rounded-full">
            {reportData.length} Baris Data
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm text-slate-700">
            <thead className="bg-slate-900 text-white uppercase text-[11px] tracking-wider">
              <tr>
                <th className="px-3.5 py-3 text-center w-12">No</th>
                <th className="px-3.5 py-3">Tanggal</th>
                <th className="px-3.5 py-3">Project</th>
                <th className="px-3.5 py-3">SPK</th>
                <th className="px-3.5 py-3">Nama Pekerjaan</th>
                <th className="px-3.5 py-3">Nama Material</th>
                <th className="px-3.5 py-3 text-right">Jumlah</th>
                <th className="px-3.5 py-3 text-center">Satuan</th>
                <th className="px-3.5 py-3 text-right">Harga Satuan</th>
                <th className="px-3.5 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {reportData.map((item, idx) => (
                <tr key={item.id_pembelian} className="hover:bg-slate-50">
                  <td className="px-3.5 py-2.5 text-center text-slate-400">{idx + 1}</td>
                  <td className="px-3.5 py-2.5 whitespace-nowrap font-medium text-slate-800">
                    {formatTanggalIndo(item.tanggal)}
                  </td>
                  <td className="px-3.5 py-2.5 font-semibold text-slate-900">{item.nama_project}</td>
                  <td className="px-3.5 py-2.5 font-medium text-blue-700">{item.nomor_spk}</td>
                  <td className="px-3.5 py-2.5 text-slate-600">{item.nama_pekerjaan}</td>
                  <td className="px-3.5 py-2.5 font-bold text-slate-900">{item.nama_material}</td>
                  <td className="px-3.5 py-2.5 text-right font-medium">{item.jumlah}</td>
                  <td className="px-3.5 py-2.5 text-center">{item.satuan}</td>
                  <td className="px-3.5 py-2.5 text-right text-slate-600">
                    {formatRupiah(item.harga_satuan)}
                  </td>
                  <td className="px-3.5 py-2.5 text-right font-bold text-slate-900 bg-slate-50/50">
                    {formatRupiah(item.total)}
                  </td>
                </tr>
              ))}
            </tbody>
            {/* Total Footer Row inside Table */}
            <tfoot className="bg-slate-100 border-t-2 border-slate-300 font-bold">
              <tr>
                <td colSpan={9} className="px-4 py-3 text-right text-slate-900">
                  TOTAL PENGELUARAN:
                </td>
                <td className="px-3.5 py-3 text-right text-blue-900 text-sm font-black whitespace-nowrap">
                  {formatRupiah(totalPengeluaran)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
