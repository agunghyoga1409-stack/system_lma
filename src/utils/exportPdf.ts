import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { Pembelian } from "../types";
import { formatRupiah, formatTanggalIndo } from "./formatters";

export function exportPembelianToPDF(
  items: Pembelian[],
  projectName: string | null = null
) {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  // Header Title
  doc.setFontSize(16);
  doc.setTextColor(30, 41, 59);
  doc.text("PT LMA - SISTEM PEMBELIAN MATERIAL", 14, 15);

  doc.setFontSize(11);
  doc.setTextColor(100, 116, 139);
  const subtitle = projectName
    ? `Laporan Pembelian Material - Project: ${projectName}`
    : "Laporan Pembelian Material - Seluruh Project";
  doc.text(subtitle, 14, 22);

  doc.setFontSize(9);
  doc.text(`Dicetak pada: ${new Date().toLocaleString("id-ID")}`, 14, 28);

  let grandTotal = 0;
  const tableRows = items.map((item, index) => {
    grandTotal += Number(item.total || 0);
    return [
      (index + 1).toString(),
      formatTanggalIndo(item.tanggal),
      item.nama_project || "-",
      item.nomor_spk || "-",
      item.nama_pekerjaan || "-",
      item.nama_material || "-",
      `${item.jumlah} ${item.satuan}`,
      formatRupiah(item.harga_satuan),
      formatRupiah(item.total),
    ];
  });

  // Render Table
  autoTable(doc, {
    startY: 33,
    head: [
      [
        "No",
        "Tanggal",
        "Project",
        "SPK",
        "Nama Pekerjaan",
        "Nama Material",
        "Jumlah",
        "Harga Satuan",
        "Total",
      ],
    ],
    body: tableRows,
    foot: [
      [
        {
          content: `TOTAL PENGELUARAN (${items.length} Transaksi)`,
          colSpan: 8,
          styles: { halign: "right", fontStyle: "bold", textColor: [30, 41, 59] },
        },
        {
          content: formatRupiah(grandTotal),
          styles: { fontStyle: "bold", textColor: [15, 23, 42], halign: "right" },
        },
      ],
    ],
    theme: "grid",
    headStyles: {
      fillColor: [15, 23, 42], // Slate 900
      textColor: [255, 255, 255],
      fontSize: 9,
      fontStyle: "bold",
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: [51, 65, 85],
    },
    footStyles: {
      fillColor: [241, 245, 249],
      fontSize: 9.5,
    },
    columnStyles: {
      0: { cellWidth: 10, halign: "center" },
      1: { cellWidth: 22, halign: "center" },
      2: { cellWidth: 40 },
      3: { cellWidth: 22, halign: "center" },
      4: { cellWidth: 48 },
      5: { cellWidth: 38 },
      6: { cellWidth: 20, halign: "center" },
      7: { cellWidth: 30, halign: "right" },
      8: { cellWidth: 35, halign: "right" },
    },
  });

  let filename = "Pembelian_Material_LMA_Seluruh_Project.pdf";
  if (projectName) {
    const cleanProj = projectName.replace(/[^a-zA-Z0-9]/g, "_");
    filename = `Pembelian_Project_${cleanProj}.pdf`;
  }

  doc.save(filename);
}
