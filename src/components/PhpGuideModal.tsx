import React, { useState } from "react";
import { PHP_PROJECT_FILES } from "../data/phpGuideData";
import {
  BookOpen,
  Code2,
  Copy,
  Check,
  Download,
  FolderTree,
  Server,
  Cloud,
  FileSpreadsheet,
  Database,
  ExternalLink,
} from "lucide-react";

export const PhpGuideModal: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"steps" | "code" | "sheets" | "mysql">("steps");
  const [selectedFileIdx, setSelectedFileIdx] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);

  const currentFile = PHP_PROJECT_FILES[selectedFileIdx];

  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPhpFile = (filename: string, code: string) => {
    const element = document.createElement("a");
    const file = new Blob([code], { type: "text/plain;charset=utf-8" });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 rounded-lg bg-amber-50 text-amber-700">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Panduan Lengkap PHP, XAMPP & Google Sheets API
            </h2>
            <p className="text-xs text-slate-500">
              Dokumentasi komprehensif untuk mahasiswa Informatika & Admin LMA dalam implementasi backend PHP XAMPP.
            </p>
          </div>
        </div>

        {/* Tab Pills */}
        <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-slate-100">
          <button
            onClick={() => setActiveTab("steps")}
            className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
              activeTab === "steps"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <Cloud className="w-4 h-4" />
            <span>1. Langkah Setup Google Cloud & API</span>
          </button>

          <button
            onClick={() => setActiveTab("sheets")}
            className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
              activeTab === "sheets"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>2. Struktur Sheet Database</span>
          </button>

          <button
            onClick={() => setActiveTab("code")}
            className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
              activeTab === "code"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <Code2 className="w-4 h-4" />
            <span>3. Source Code PHP Lengkap</span>
          </button>

          <button
            onClick={() => setActiveTab("mysql")}
            className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
              activeTab === "mysql"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <Database className="w-4 h-4" />
            <span>4. Rencana Migrasi ke MySQL</span>
          </button>
        </div>
      </div>

      {/* TAB 1: STEPS SETUP GOOGLE CLOUD */}
      {activeTab === "steps" && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-6">
          <h3 className="text-base font-bold text-slate-900 pb-2 border-b border-slate-100">
            Panduan 8 Langkah Setup Google Sheets API & Service Account
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
            {/* Step 1 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-xs font-bold">
                Langkah 1
              </span>
              <h4 className="font-bold text-slate-900 text-sm">Buat Google Cloud Project</h4>
              <p className="text-slate-600">
                Buka <a href="https://console.cloud.google.com" target="_blank" rel="noreferrer" className="text-blue-600 underline font-medium">Google Cloud Console</a>. Klik tombol <strong>Select a Project → New Project</strong>. Beri nama project (contoh: <code>LMA-Pembelian-Material</code>) dan klik <strong>Create</strong>.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-xs font-bold">
                Langkah 2
              </span>
              <h4 className="font-bold text-slate-900 text-sm">Aktifkan Google Sheets API</h4>
              <p className="text-slate-600">
                Di menu sidebar kiri, buka <strong>APIs & Services → Library</strong>. Cari <strong>"Google Sheets API"</strong>, lalu klik tombol <strong>Enable</strong>.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-xs font-bold">
                Langkah 3
              </span>
              <h4 className="font-bold text-slate-900 text-sm">Buat Service Account</h4>
              <p className="text-slate-600">
                Buka <strong>APIs & Services → Credentials</strong>. Klik <strong>Create Credentials → Service Account</strong>. Masukkan nama: <code>lma-sheets-bot</code>, lalu klik <strong>Done</strong>.
              </p>
            </div>

            {/* Step 4 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-xs font-bold">
                Langkah 4
              </span>
              <h4 className="font-bold text-slate-900 text-sm">Generate Kunci JSON Credential</h4>
              <p className="text-slate-600">
                Klik akun Service Account yang baru dibuat → Masuk ke tab <strong>Keys → Add Key → Create New Key → JSON</strong>. File kunci <code>credentials.json</code> akan otomatis terdownload ke komputer Anda.
              </p>
            </div>

            {/* Step 5 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-xs font-bold">
                Langkah 5
              </span>
              <h4 className="font-bold text-slate-900 text-sm">Buat Google Spreadsheet & Share</h4>
              <p className="text-slate-600">
                Buat Google Spreadsheet baru di Google Drive Anda. Buka file JSON credential, salin email Service Account (contoh: <code>lma-bot@project.iam.gserviceaccount.com</code>). Klik tombol <strong>Share / Bagikan</strong> di spreadsheet dan beri akses sebagai <strong>Editor</strong>.
              </p>
            </div>

            {/* Step 6 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-xs font-bold">
                Langkah 6
              </span>
              <h4 className="font-bold text-slate-900 text-sm">Salin SPREADSHEET_ID</h4>
              <p className="text-slate-600">
                Ambil ID spreadsheet dari URL browser: <code>https://docs.google.com/spreadsheets/d/<strong>[SPREADSHEET_ID_DISINI]</strong>/edit</code>. Masukkan ID ini ke file <code>config/google_config.php</code>.
              </p>
            </div>

            {/* Step 7 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-xs font-bold">
                Langkah 7
              </span>
              <h4 className="font-bold text-slate-900 text-sm">Keamanan Kunci Credential</h4>
              <p className="text-slate-600">
                Letakkan <code>credentials.json</code> di dalam folder <code>config/</code> server PHP backend. <strong>JANGAN PERNAH</strong> menaruh JSON credential ini di folder publik JavaScript frontend atau mengunggahnya ke GitHub publik.
              </p>
            </div>

            {/* Step 8 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-xs font-bold">
                Langkah 8
              </span>
              <h4 className="font-bold text-slate-900 text-sm">Akses Multi-Device 10 User (XAMPP LAN)</h4>
              <p className="text-slate-600">
                Jalankan Apache di XAMPP. Cari IP lokal komputer server (misal: <code>192.168.1.50</code>). 10 pengguna di kantor dapat langsung membuka di browser HP / Laptop via: <code>http://192.168.1.50/lma-pembelian</code>.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SHEET STRUCTURE */}
      {activeTab === "sheets" && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-6">
          <h3 className="text-base font-bold text-slate-900 pb-2 border-b border-slate-100">
            Struktur 4 Sheet pada File Google Sheets Terpusat (Requirement #20)
          </h3>

          <div className="space-y-4 text-xs sm:text-sm">
            {/* Sheet 1 */}
            <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50">
              <h4 className="font-bold text-blue-900 text-sm mb-1">
                1. Sheet: <code>MASTER_PROJECT</code>
              </h4>
              <p className="text-slate-600 mb-2">Menyimpan daftar seluruh proyek LMA.</p>
              <div className="overflow-x-auto">
                <table className="table-auto w-full bg-white border border-slate-200 text-xs">
                  <thead className="bg-slate-100 font-bold">
                    <tr>
                      <th className="border p-2">A: id_project</th>
                      <th className="border p-2">B: nama_project</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border p-2">P001</td>
                      <td className="border p-2">Pembangunan Gudang</td>
                    </tr>
                    <tr>
                      <td className="border p-2">P002</td>
                      <td className="border p-2">Renovasi Kantor</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Sheet 2 */}
            <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50">
              <h4 className="font-bold text-emerald-900 text-sm mb-1">
                2. Sheet: <code>MASTER_SPK</code>
              </h4>
              <p className="text-slate-600 mb-2">Menyimpan daftar nomor SPK dan nama pekerjaan yang terhubung ke Project.</p>
              <div className="overflow-x-auto">
                <table className="table-auto w-full bg-white border border-slate-200 text-xs">
                  <thead className="bg-slate-100 font-bold">
                    <tr>
                      <th className="border p-2">A: id_spk</th>
                      <th className="border p-2">B: nomor_spk</th>
                      <th className="border p-2">C: nama_pekerjaan</th>
                      <th className="border p-2">D: id_project</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border p-2">S001</td>
                      <td className="border p-2">SPK-001</td>
                      <td className="border p-2">Pembangunan Gudang Utama</td>
                      <td className="border p-2">P001</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Sheet 3 */}
            <div className="p-4 rounded-xl border border-purple-200 bg-purple-50/50">
              <h4 className="font-bold text-purple-900 text-sm mb-1">
                3. Sheet: <code>MASTER_MATERIAL</code>
              </h4>
              <p className="text-slate-600 mb-2">Menyimpan daftar material untuk autocomplete dan harga default.</p>
              <div className="overflow-x-auto">
                <table className="table-auto w-full bg-white border border-slate-200 text-xs">
                  <thead className="bg-slate-100 font-bold">
                    <tr>
                      <th className="border p-2">A: id_material</th>
                      <th className="border p-2">B: nama_material</th>
                      <th className="border p-2">C: satuan</th>
                      <th className="border p-2">D: harga_satuan</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border p-2">M001</td>
                      <td className="border p-2">Semen</td>
                      <td className="border p-2">Sak</td>
                      <td className="border p-2">65000</td>
                    </tr>
                    <tr>
                      <td className="border p-2">M002</td>
                      <td className="border p-2">Pasir</td>
                      <td className="border p-2">m³</td>
                      <td className="border p-2">300000</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Sheet 4 */}
            <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50">
              <h4 className="font-bold text-amber-900 text-sm mb-1">
                4. Sheet: <code>PEMBELIAN</code>
              </h4>
              <p className="text-slate-600 mb-2">Tabel transaksi riil dengan harga independen per transaksi.</p>
              <div className="overflow-x-auto">
                <table className="table-auto w-full bg-white border border-slate-200 text-xs">
                  <thead className="bg-slate-100 font-bold">
                    <tr>
                      <th className="border p-2">id_pembelian</th>
                      <th className="border p-2">tanggal</th>
                      <th className="border p-2">id_project</th>
                      <th className="border p-2">nama_project</th>
                      <th className="border p-2">id_spk</th>
                      <th className="border p-2">nomor_spk</th>
                      <th className="border p-2">nama_pekerjaan</th>
                      <th className="border p-2">id_material</th>
                      <th className="border p-2">nama_material</th>
                      <th className="border p-2">jumlah</th>
                      <th className="border p-2">satuan</th>
                      <th className="border p-2">harga_satuan</th>
                      <th className="border p-2">total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border p-2">TRX-20260827-001</td>
                      <td className="border p-2">2026-08-27</td>
                      <td className="border p-2">P001</td>
                      <td className="border p-2">Pembangunan Gudang</td>
                      <td className="border p-2">S001</td>
                      <td className="border p-2">SPK-001</td>
                      <td className="border p-2">Pembangunan Gudang Utama</td>
                      <td className="border p-2">M001</td>
                      <td className="border p-2">Semen</td>
                      <td className="border p-2">20</td>
                      <td className="border p-2">Sak</td>
                      <td className="border p-2">65000</td>
                      <td className="border p-2">1300000</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PHP SOURCE CODE VIEWER */}
      {activeTab === "code" && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Source Code PHP Lengkap & Siap Pakai di XAMPP
              </h3>
              <p className="text-xs text-slate-500">
                Pilih file untuk melihat kode, salin (copy), atau download langsung.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyCode}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors border border-slate-300"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Tersalin!" : "Salin Kode"}</span>
              </button>

              <button
                onClick={() => handleDownloadPhpFile(currentFile.filename, currentFile.code)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download {currentFile.filename}</span>
              </button>
            </div>
          </div>

          {/* File Picker Buttons */}
          <div className="flex flex-wrap gap-2">
            {PHP_PROJECT_FILES.map((f, i) => (
              <button
                key={f.path}
                onClick={() => setSelectedFileIdx(i)}
                className={`px-3 py-1.5 text-xs font-mono rounded-lg border transition-colors ${
                  selectedFileIdx === i
                    ? "bg-blue-50 border-blue-400 text-blue-800 font-bold"
                    : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {f.path}
              </button>
            ))}
          </div>

          <div className="p-3 bg-slate-50 rounded-lg text-xs text-slate-600 border border-slate-200">
            <strong>Keterangan File:</strong> {currentFile.description}
          </div>

          {/* Code Viewer Container */}
          <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 font-mono text-xs text-slate-200 p-4 max-h-[480px] overflow-y-auto">
            <pre className="whitespace-pre">{currentFile.code}</pre>
          </div>
        </div>
      )}

      {/* TAB 4: MYSQL MIGRATION READY */}
      {activeTab === "mysql" && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-900 pb-2 border-b border-slate-100">
            Arsitektur Migrasi dari Google Sheets ke MySQL (Requirement #1)
          </h3>
          <p className="text-xs sm:text-sm text-slate-600">
            Aplikasi dirancang menggunakan pola <strong>API Service Layer</strong>. Ketika LMA ingin beralih dari Google Sheets ke database relational MySQL di masa depan, <strong>frontend HTML/JS tidak perlu diubah sama sekali</strong>. Cukup ubah query backend di file endpoint PHP.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm pt-2">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h4 className="font-bold text-slate-900 mb-2">Struktur Tabel SQL (DDL):</h4>
              <pre className="bg-slate-900 text-slate-200 p-3 rounded-lg text-[11px] font-mono overflow-x-auto">
{`CREATE TABLE master_project (
  id_project VARCHAR(20) PRIMARY KEY,
  nama_project VARCHAR(255) NOT NULL
);

CREATE TABLE master_spk (
  id_spk VARCHAR(20) PRIMARY KEY,
  nomor_spk VARCHAR(50) NOT NULL,
  nama_pekerjaan VARCHAR(255) NOT NULL,
  id_project VARCHAR(20),
  FOREIGN KEY (id_project) REFERENCES master_project(id_project)
);

CREATE TABLE master_material (
  id_material VARCHAR(20) PRIMARY KEY,
  nama_material VARCHAR(255) NOT NULL,
  satuan VARCHAR(50) NOT NULL,
  harga_satuan DECIMAL(15,2) NOT NULL
);

CREATE TABLE pembelian (
  id_pembelian VARCHAR(50) PRIMARY KEY,
  tanggal DATE NOT NULL,
  id_project VARCHAR(20),
  id_spk VARCHAR(20),
  nama_material VARCHAR(255) NOT NULL,
  jumlah DECIMAL(10,2) NOT NULL,
  satuan VARCHAR(50) NOT NULL,
  harga_satuan DECIMAL(15,2) NOT NULL,
  total DECIMAL(15,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`}
              </pre>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <h4 className="font-bold text-slate-900">Keuntungan Desain Ini:</h4>
              <ul className="list-disc pl-4 space-y-1.5 text-slate-600 text-xs">
                <li>
                  <strong>Decoupled Architecture:</strong> Frontend memanggil <code>api/pembelian.php</code> via JSON, tidak peduli apakah data diambil dari Google Sheets atau MySQL.
                </li>
                <li>
                  <strong>Transaksi Cepat & Bebas Quota:</strong> MySQL dapat menampung jutaan baris data pembelian material tanpa batasan rate-limit API.
                </li>
                <li>
                  <strong>ACID Compliance:</strong> Menjaga integritas data saat 10+ staf admin melakukan input bersamaan.
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
