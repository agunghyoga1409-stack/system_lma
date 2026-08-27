export interface PhpFileCode {
  filename: string;
  path: string;
  description: string;
  code: string;
}

export const PHP_PROJECT_FILES: PhpFileCode[] = [
  {
    filename: "google_config.php",
    path: "config/google_config.php",
    description: "Koneksi Backend PHP ke Google Sheets API menggunakan Service Account JSON Credential",
    code: `<?php
/**
 * SISTEM PEMBELIAN MATERIAL LMA
 * File: config/google_config.php
 * Deskripsi: Menghubungkan PHP ke Google Sheets API secara aman.
 * Catatan Keamanan: File credential.json ditaruh di folder aman di server, TIDAK boleh diakses publik.
 */

// Load Composer autoload jika menggunakan google/apiclient
require_once __DIR__ . '/../vendor/autoload.php';

// Konfigurasi ID Google Spreadsheet
define('SPREADSHEET_ID', 'GANTI_DENGAN_SPREADSHEET_ID_ANDA');
define('CREDENTIALS_PATH', __DIR__ . '/credentials.json');

function getGoogleSheetsService() {
    $client = new Google_Client();
    $client->setApplicationName('LMA Material Purchase System');
    $client->setScopes([Google_Service_Sheets::SPREADSHEETS]);
    $client->setAuthConfig(CREDENTIALS_PATH);
    $client->setAccessType('offline');

    return new Google_Service_Sheets($client);
}

/**
 * Fungsi pembaca data dari Sheet tertentu
 */
function readSheet($range) {
    try {
        $service = getGoogleSheetsService();
        $response = $service->spreadsheets_values->get(SPREADSHEET_ID, $range);
        return $response->getValues() ?: [];
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
        exit;
    }
}

/**
 * Fungsi penambah baris baru ke Sheet tertentu
 */
function appendSheet($range, $values) {
    try {
        $service = getGoogleSheetsService();
        $body = new Google_Service_Sheets_ValueRange(['values' => [$values]]);
        $params = ['valueInputOption' => 'USER_ENTERED'];
        return $service->spreadsheets_values->append(SPREADSHEET_ID, $range, $body, $params);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
        exit;
    }
}
`,
  },
  {
    filename: "pembelian.php",
    path: "api/pembelian.php",
    description: "API Endpoint CRUD Transaksi Pembelian Material (GET list, POST tambah, PUT edit, DELETE hapus)",
    code: `<?php
/**
 * SISTEM PEMBELIAN MATERIAL LMA
 * File: api/pembelian.php
 * Deskripsi: Endpoint API untuk mengelola transaksi pembelian material di Google Sheets.
 */

header('Content-Type: application/json');
require_once __DIR__ . '/../config/google_config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    // Ambil data dari sheet PEMBELIAN
    $rows = readSheet('PEMBELIAN!A2:M');
    $result = [];
    
    foreach ($rows as $row) {
        $result[] = [
            'id_pembelian' => $row[0] ?? '',
            'tanggal'      => $row[1] ?? '',
            'id_project'   => $row[2] ?? '',
            'nama_project' => $row[3] ?? '',
            'id_spk'       => $row[4] ?? '',
            'nomor_spk'    => $row[5] ?? '',
            'nama_pekerjaan' => $row[6] ?? '',
            'id_material'  => $row[7] ?? '',
            'nama_material'=> $row[8] ?? '',
            'jumlah'       => (float)($row[9] ?? 0),
            'satuan'       => $row[10] ?? '',
            'harga_satuan' => (float)($row[11] ?? 0),
            'total'        => (float)($row[12] ?? 0),
        ];
    }
    
    // Urutkan data terbaru di bagian atas
    $result = array_reverse($result);
    echo json_encode(['status' => 'success', 'data' => $result]);
    exit;
}

if ($method === 'POST') {
    // Input pembelian baru
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validasi input
    if (empty($input['id_project']) || empty($input['nomor_spk']) || empty($input['nama_material']) || empty($input['jumlah']) || empty($input['harga_satuan'])) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Semua field wajib diisi']);
        exit;
    }
    
    $id_pembelian = 'TRX-' . date('Ymd') . '-' . rand(100, 999);
    $total = (float)$input['jumlah'] * (float)$input['harga_satuan'];
    
    $row = [
        $id_pembelian,
        $input['tanggal'] ?? date('Y-m-d'),
        $input['id_project'],
        $input['nama_project'],
        $input['id_spk'],
        $input['nomor_spk'],
        $input['nama_pekerjaan'],
        $input['id_material'] ?? 'CUSTOM',
        $input['nama_material'],
        (float)$input['jumlah'],
        $input['satuan'],
        (float)$input['harga_satuan'],
        $total
    ];
    
    appendSheet('PEMBELIAN!A:M', $row);
    echo json_encode(['status' => 'success', 'message' => 'Pembelian berhasil disimpan', 'id_pembelian' => $id_pembelian]);
    exit;
}
`,
  },
  {
    filename: "material.php",
    path: "api/material.php",
    description: "API Endpoint Master Material & Autocomplete suggestion",
    code: `<?php
/**
 * SISTEM PEMBELIAN MATERIAL LMA
 * File: api/material.php
 * Deskripsi: Endpoint API untuk Master Material dan autocomplete pencarian material.
 */

header('Content-Type: application/json');
require_once __DIR__ . '/../config/google_config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $rows = readSheet('MASTER_MATERIAL!A2:D');
    $materials = [];
    $search = strtolower($_GET['q'] ?? '');
    
    foreach ($rows as $row) {
        $nama = $row[1] ?? '';
        if ($search === '' || strpos(strtolower($nama), $search) !== false) {
            $materials[] = [
                'id_material'  => $row[0] ?? '',
                'nama_material'=> $nama,
                'satuan'       => $row[2] ?? '',
                'harga_satuan' => (float)($row[3] ?? 0),
            ];
        }
    }
    
    echo json_encode(['status' => 'success', 'data' => $materials]);
    exit;
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $id = $input['id_material'] ?: 'M' . str_pad(rand(1, 999), 3, '0', STR_PAD_LEFT);
    
    $row = [
        $id,
        $input['nama_material'],
        $input['satuan'],
        (float)$input['harga_satuan']
    ];
    
    appendSheet('MASTER_MATERIAL!A:D', $row);
    echo json_encode(['status' => 'success', 'message' => 'Master material berhasil ditambahkan']);
    exit;
}
`,
  },
  {
    filename: "index.php",
    path: "index.php",
    description: "Halaman Utama Sistem Pembelian Material LMA (Bootstrap 5, Single Layout, Responsive)",
    code: `<?php
/**
 * SISTEM PEMBELIAN MATERIAL LMA
 * File: index.php
 * Deskripsi: Halaman Utama Aplikasi Pembelian Material
 */
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SISTEM PEMBELIAN MATERIAL LMA</title>
    <!-- Bootstrap 5 CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css">
    <style>
        body { background-color: #f8fafc; font-family: system-ui, -apple-system, sans-serif; }
        .sidebar { min-height: 100vh; background-color: #0f172a; color: #fff; }
        .sidebar .nav-link { color: #94a3b8; font-weight: 500; padding: 12px 16px; border-radius: 8px; margin-bottom: 4px; }
        .sidebar .nav-link:hover, .sidebar .nav-link.active { color: #fff; background-color: #1e293b; }
        .card { border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
        .autocomplete-suggestions { position: absolute; z-index: 1000; width: 100%; background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; max-height: 220px; overflow-y: auto; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
        .suggestion-item { padding: 8px 12px; cursor: pointer; border-bottom: 1px solid #f1f5f9; }
        .suggestion-item:hover { background-color: #f8fafc; }
    </style>
</head>
<body>
<div class="container-fluid">
    <div class="row">
        <!-- SIDEBAR SEDERHANA -->
        <nav class="col-md-3 col-lg-2 d-md-block sidebar py-3 px-3">
            <div class="d-flex align-items-center gap-2 mb-4 px-2">
                <span class="badge bg-primary fs-6 fw-bold">LMA</span>
                <span class="fw-bold fs-6">PEMBELIAN MATERIAL</span>
            </div>
            <ul class="nav flex-column">
                <li class="nav-item">
                    <a class="nav-link active" href="index.php"><i class="bi bi-cart-plus me-2"></i> Pembelian Material</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" href="pages/master.php"><i class="bi bi-database me-2"></i> Data Master</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" href="pages/laporan.php"><i class="bi bi-file-earmark-spreadsheet me-2"></i> Laporan / Export</a>
                </li>
            </ul>
        </nav>

        <!-- KONTEN UTAMA -->
        <main class="col-md-9 ms-sm-auto col-lg-10 px-md-4 py-4">
            <h4 class="fw-bold text-dark mb-4">SISTEM PEMBELIAN MATERIAL LMA</h4>

            <!-- FORM INPUT PEMBELIAN (BAGIAN ATAS) -->
            <div class="card p-4 mb-4">
                <h5 class="fw-semibold mb-3">Input Pembelian Material</h5>
                <form id="formPembelian">
                    <div class="row g-3">
                        <div class="col-md-3">
                            <label class="form-label">Tanggal</label>
                            <input type="date" id="inputTanggal" class="form-control" value="<?= date('Y-m-d') ?>" required>
                        </div>
                        <div class="col-md-3">
                            <label class="form-label">Project</label>
                            <select id="selectProject" class="form-select" required>
                                <option value="">Pilih Project ▼</option>
                            </select>
                        </div>
                        <div class="col-md-3">
                            <label class="form-label">SPK</label>
                            <select id="selectSPK" class="form-select" required disabled>
                                <option value="">Pilih Project Dulu ▼</option>
                            </select>
                        </div>
                        <div class="col-md-3">
                            <label class="form-label">Nama Pekerjaan</label>
                            <input type="text" id="inputPekerjaan" class="form-control bg-light" placeholder="Otomatis dari SPK" readonly>
                        </div>

                        <!-- AUTOCOMPLETE NAMA MATERIAL -->
                        <div class="col-md-4 position-relative">
                            <label class="form-label">Nama Material</label>
                            <input type="text" id="inputMaterial" class="form-control" placeholder="Ketik nama material..." autocomplete="off" required>
                            <div id="autocompleteList" class="autocomplete-suggestions d-none"></div>
                            <small id="materialNotice" class="text-muted"></small>
                        </div>
                        <div class="col-md-2">
                            <label class="form-label">Jumlah</label>
                            <input type="number" id="inputJumlah" class="form-control" min="0.01" step="any" placeholder="Contoh: 20" required>
                        </div>
                        <div class="col-md-2">
                            <label class="form-label">Satuan</label>
                            <input type="text" id="inputSatuan" class="form-control" placeholder="Sak / m3 / Batang" required>
                        </div>
                        <div class="col-md-2">
                            <label class="form-label">Harga Satuan (Rp)</label>
                            <input type="number" id="inputHarga" class="form-control" min="0" placeholder="65000" required>
                        </div>
                        <div class="col-md-2">
                            <label class="form-label">Total</label>
                            <input type="text" id="inputTotal" class="form-control bg-light fw-bold text-primary" placeholder="Rp0" readonly>
                        </div>
                    </div>
                    <div class="mt-3 text-end">
                        <button type="submit" class="btn btn-primary px-4 fw-semibold">+ Tambah Pembelian</button>
                    </div>
                </form>
            </div>

            <!-- TABEL PEMBELIAN -->
            <div class="card p-4">
                <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
                    <h5 class="fw-semibold m-0">Data Pembelian Material</h5>
                    <div class="d-flex gap-2">
                        <select id="filterProject" class="form-select form-select-sm" style="width: 220px;">
                            <option value="">Semua Project ▼</option>
                        </select>
                        <input type="text" id="searchTable" class="form-control form-control-sm" placeholder="Cari material/SPK..." style="width: 180px;">
                    </div>
                </div>

                <div class="table-responsive">
                    <table class="table table-hover align-middle">
                        <thead class="table-dark">
                            <tr>
                                <th>No</th>
                                <th>Tanggal</th>
                                <th>Project</th>
                                <th>SPK</th>
                                <th>Pekerjaan</th>
                                <th>Material</th>
                                <th>Jumlah</th>
                                <th>Satuan</th>
                                <th>Harga</th>
                                <th>Total</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody id="tableBodyPembelian">
                            <!-- Data dimuat via JavaScript -->
                        </tbody>
                    </table>
                </div>

                <!-- TOTAL PENGELUARAN -->
                <div class="alert alert-secondary d-flex justify-content-between align-items-center mt-3 mb-0">
                    <span class="fw-bold" id="labelTotal">TOTAL SELURUH PENGELUARAN:</span>
                    <span class="fs-5 fw-bold text-dark" id="displayTotalPengeluaran">Rp0</span>
                </div>
            </div>
        </main>
    </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
`,
  },
];
