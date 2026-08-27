import * as XLSX from "xlsx";
import { Pembelian } from "../types";
import { formatTanggalIndo } from "./formatters";

export function exportPembelianToExcel(
  items: Pembelian[],
  projectName: string | null = null
) {
  const title = projectName
    ? `LAPORAN PEMBELIAN MATERIAL - PROJECT: ${projectName.toUpperCase()}`
    : `LAPORAN PEMBELIAN MATERIAL LMA - KESELURUHAN PROJECT`;

  const aoa: any[][] = [
    ["PT LMA - SISTEM PEMBELIAN MATERIAL"],
    [title],
    [`Tanggal Cetak: ${new Date().toLocaleDateString("id-ID")}`],
    [], // empty spacer row
    [
      "No",
      "Tanggal",
      "Project",
      "SPK",
      "Nama Pekerjaan",
      "Nama Material",
      "Jumlah",
      "Satuan",
      "Harga Satuan (Rp)",
      "Total (Rp)",
    ],
  ];

  let grandTotal = 0;
  items.forEach((item, index) => {
    grandTotal += Number(item.total || 0);
    aoa.push([
      index + 1,
      formatTanggalIndo(item.tanggal),
      item.nama_project || "-",
      item.nomor_spk || "-",
      item.nama_pekerjaan || "-",
      item.nama_material || "-",
      Number(item.jumlah || 0),
      item.satuan || "-",
      Number(item.harga_satuan || 0),
      Number(item.total || 0),
    ]);
  });

  // Append Total Summary Row
  aoa.push([]);
  aoa.push([
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "TOTAL PENGELUARAN:",
    grandTotal,
  ]);

  const worksheet = XLSX.utils.aoa_to_sheet(aoa);

  // Set column widths
  worksheet["!cols"] = [
    { wch: 6 },  // No
    { wch: 14 }, // Tanggal
    { wch: 28 }, // Project
    { wch: 14 }, // SPK
    { wch: 32 }, // Pekerjaan
    { wch: 26 }, // Material
    { wch: 10 }, // Jumlah
    { wch: 10 }, // Satuan
    { wch: 20 }, // Harga Satuan
    { wch: 22 }, // Total
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Pembelian_Material");

  // Naming according to prompt #18:
  let filename = "Pembelian_Material_LMA_Seluruh_Project.xlsx";
  if (projectName) {
    const cleanProj = projectName.replace(/[^a-zA-Z0-9]/g, "_");
    filename = `Pembelian_Project_${cleanProj}.xlsx`;
  }

  XLSX.writeFile(workbook, filename);
}
