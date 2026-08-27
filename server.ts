import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "database.json");

// Initial Seed Data
const initialData = {
  projects: [
    { id_project: "P001", nama_project: "Pembangunan Gudang" },
    { id_project: "P002", nama_project: "Renovasi Kantor" },
    { id_project: "P003", nama_project: "Pembangunan Jalan" },
    { id_project: "P004", nama_project: "Pembangunan Gedung A" },
  ],
  spkList: [
    {
      id_spk: "S001",
      nomor_spk: "SPK-001",
      nama_pekerjaan: "Pembangunan Gudang Utama",
      id_project: "P001",
    },
    {
      id_spk: "S002",
      nomor_spk: "SPK-002",
      nama_pekerjaan: "Pekerjaan Struktur Gudang",
      id_project: "P001",
    },
    {
      id_spk: "S003",
      nomor_spk: "SPK-003",
      nama_pekerjaan: "Renovasi Ruang Kantor Lt. 1",
      id_project: "P002",
    },
    {
      id_spk: "S004",
      nomor_spk: "SPK-004",
      nama_pekerjaan: "Pengaspalan & Saluran Jalan",
      id_project: "P003",
    },
    {
      id_spk: "S005",
      nomor_spk: "SPK-005",
      nama_pekerjaan: "Pekerjaan Struktur",
      id_project: "P004",
    },
  ],
  materials: [
    { id_material: "M001", nama_material: "Semen", satuan: "Sak", harga_satuan: 65000 },
    { id_material: "M002", nama_material: "Pasir", satuan: "m³", harga_satuan: 300000 },
    { id_material: "M003", nama_material: "Batu Split", satuan: "m³", harga_satuan: 350000 },
    { id_material: "M004", nama_material: "Besi 10 mm", satuan: "Batang", harga_satuan: 85000 },
    { id_material: "M005", nama_material: "Besi 12 mm", satuan: "Batang", harga_satuan: 115000 },
    { id_material: "M006", nama_material: "Cat Tembok Putih", satuan: "Pail", harga_satuan: 450000 },
    { id_material: "M007", nama_material: "Bata Ringan / Hebel", satuan: "m³", harga_satuan: 620000 },
    { id_material: "M008", nama_material: "Semen Mortar", satuan: "Sak", harga_satuan: 78000 },
    { id_material: "M009", nama_material: "Pipa PVC 3 inch", satuan: "Batang", harga_satuan: 95000 },
    { id_material: "M010", nama_material: "Kawat Bendrat", satuan: "Kg", harga_satuan: 22000 },
  ],
  pembelianList: [
    {
      id_pembelian: "TRX-20260825-001",
      tanggal: "2026-08-25",
      id_project: "P004",
      nama_project: "Pembangunan Gedung A",
      id_spk: "S005",
      nomor_spk: "SPK-005",
      nama_pekerjaan: "Pekerjaan Struktur",
      id_material: "M001",
      nama_material: "Semen",
      jumlah: 20,
      satuan: "Sak",
      harga_satuan: 65000,
      total: 1300000,
      created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id_pembelian: "TRX-20260826-002",
      tanggal: "2026-08-26",
      id_project: "P001",
      nama_project: "Pembangunan Gudang",
      id_spk: "S001",
      nomor_spk: "SPK-001",
      nama_pekerjaan: "Pembangunan Gudang Utama",
      id_material: "M002",
      nama_material: "Pasir",
      jumlah: 10,
      satuan: "m³",
      harga_satuan: 300000,
      total: 3000000,
      created_at: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id_pembelian: "TRX-20260826-003",
      tanggal: "2026-08-26",
      id_project: "P001",
      nama_project: "Pembangunan Gudang",
      id_spk: "S002",
      nomor_spk: "SPK-002",
      nama_pekerjaan: "Pekerjaan Struktur Gudang",
      id_material: "M004",
      nama_material: "Besi 10 mm",
      jumlah: 50,
      satuan: "Batang",
      harga_satuan: 85000,
      total: 4250000,
      created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
    },
    {
      id_pembelian: "TRX-20260827-004",
      tanggal: "2026-08-27",
      id_project: "P002",
      nama_project: "Renovasi Kantor",
      id_spk: "S003",
      nomor_spk: "SPK-003",
      nama_pekerjaan: "Renovasi Ruang Kantor Lt. 1",
      id_material: "CUSTOM",
      nama_material: "Cat Epoxy",
      jumlah: 5,
      satuan: "Kaleng",
      harga_satuan: 185000,
      total: 925000,
      created_at: new Date().toISOString(),
    },
  ],
};

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), "utf-8");
  }
}

function loadData() {
  ensureDataFile();
  try {
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading database file, returning default data", err);
    return initialData;
  }
}

function saveData(data: typeof initialData) {
  ensureDataFile();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Endpoints
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // Get full app data
  app.get("/api/data", (_req, res) => {
    const data = loadData();
    res.json({ success: true, data });
  });

  // Reset database to initial sample data
  app.post("/api/reset-data", (_req, res) => {
    saveData(initialData);
    res.json({ success: true, data: initialData });
  });

  // --- PEMBELIAN CRUD ---
  app.post("/api/pembelian", (req, res) => {
    const data = loadData();
    const newItem = req.body;
    
    if (!newItem.id_pembelian) {
      const todayStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      newItem.id_pembelian = `TRX-${todayStr}-${Math.floor(100 + Math.random() * 900)}`;
    }
    if (!newItem.created_at) {
      newItem.created_at = new Date().toISOString();
    }
    newItem.total = Number(newItem.jumlah) * Number(newItem.harga_satuan);

    // Prepend to top so newest is always first
    data.pembelianList.unshift(newItem);
    saveData(data);
    res.status(201).json({ success: true, item: newItem, data });
  });

  app.put("/api/pembelian/:id", (req, res) => {
    const { id } = req.params;
    const data = loadData();
    const index = data.pembelianList.findIndex((p: any) => p.id_pembelian === id);
    
    if (index === -1) {
      return res.status(404).json({ success: false, message: "Pembelian tidak ditemukan" });
    }

    const updated = {
      ...data.pembelianList[index],
      ...req.body,
      id_pembelian: id,
    };
    updated.total = Number(updated.jumlah) * Number(updated.harga_satuan);
    data.pembelianList[index] = updated;
    saveData(data);
    res.json({ success: true, item: updated, data });
  });

  app.delete("/api/pembelian/:id", (req, res) => {
    const { id } = req.params;
    const data = loadData();
    data.pembelianList = data.pembelianList.filter((p: any) => p.id_pembelian !== id);
    saveData(data);
    res.json({ success: true, data });
  });

  // --- MASTER PROJECT CRUD ---
  app.post("/api/project", (req, res) => {
    const data = loadData();
    const { id_project, nama_project } = req.body;
    
    if (!id_project || !nama_project) {
      return res.status(400).json({ success: false, message: "ID Project dan Nama Project wajib diisi" });
    }

    if (data.projects.some((p: any) => p.id_project.toLowerCase() === id_project.toLowerCase())) {
      return res.status(400).json({ success: false, message: `ID Project "${id_project}" sudah digunakan` });
    }

    const newProject = { id_project, nama_project };
    data.projects.push(newProject);
    saveData(data);
    res.status(201).json({ success: true, item: newProject, data });
  });

  app.put("/api/project/:id", (req, res) => {
    const { id } = req.params;
    const { nama_project } = req.body;
    const data = loadData();
    
    const proj = data.projects.find((p: any) => p.id_project === id);
    if (!proj) {
      return res.status(404).json({ success: false, message: "Project tidak ditemukan" });
    }

    proj.nama_project = nama_project;
    // Also update project names in SPK and Pembelian for consistency
    data.pembelianList.forEach((p: any) => {
      if (p.id_project === id) {
        p.nama_project = nama_project;
      }
    });

    saveData(data);
    res.json({ success: true, item: proj, data });
  });

  app.delete("/api/project/:id", (req, res) => {
    const { id } = req.params;
    const data = loadData();
    data.projects = data.projects.filter((p: any) => p.id_project !== id);
    // Remove or keep cascade
    saveData(data);
    res.json({ success: true, data });
  });

  // --- MASTER SPK CRUD ---
  app.post("/api/spk", (req, res) => {
    const data = loadData();
    const { id_spk, nomor_spk, nama_pekerjaan, id_project } = req.body;

    if (!nomor_spk || !nama_pekerjaan || !id_project) {
      return res.status(400).json({ success: false, message: "Nomor SPK, Nama Pekerjaan, dan Project wajib diisi" });
    }

    const genId = id_spk || `S${String(data.spkList.length + 1).padStart(3, "0")}`;
    const newSPK = { id_spk: genId, nomor_spk, nama_pekerjaan, id_project };
    data.spkList.push(newSPK);
    saveData(data);
    res.status(201).json({ success: true, item: newSPK, data });
  });

  app.put("/api/spk/:id", (req, res) => {
    const { id } = req.params;
    const { nomor_spk, nama_pekerjaan, id_project } = req.body;
    const data = loadData();

    const spk = data.spkList.find((s: any) => s.id_spk === id);
    if (!spk) {
      return res.status(404).json({ success: false, message: "SPK tidak ditemukan" });
    }

    spk.nomor_spk = nomor_spk;
    spk.nama_pekerjaan = nama_pekerjaan;
    spk.id_project = id_project;

    // Update in Pembelian records if needed
    data.pembelianList.forEach((p: any) => {
      if (p.id_spk === id) {
        p.nomor_spk = nomor_spk;
        p.nama_pekerjaan = nama_pekerjaan;
        p.id_project = id_project;
        const proj = data.projects.find((pr: any) => pr.id_project === id_project);
        if (proj) p.nama_project = proj.nama_project;
      }
    });

    saveData(data);
    res.json({ success: true, item: spk, data });
  });

  app.delete("/api/spk/:id", (req, res) => {
    const { id } = req.params;
    const data = loadData();
    data.spkList = data.spkList.filter((s: any) => s.id_spk !== id);
    saveData(data);
    res.json({ success: true, data });
  });

  // --- MASTER MATERIAL CRUD ---
  app.post("/api/material", (req, res) => {
    const data = loadData();
    const { id_material, nama_material, satuan, harga_satuan } = req.body;

    if (!nama_material || !satuan || harga_satuan === undefined) {
      return res.status(400).json({ success: false, message: "Nama Material, Satuan, dan Harga Satuan wajib diisi" });
    }

    const genId = id_material || `M${String(data.materials.length + 1).padStart(3, "0")}`;
    const newMaterial = {
      id_material: genId,
      nama_material,
      satuan,
      harga_satuan: Number(harga_satuan),
    };

    data.materials.push(newMaterial);
    saveData(data);
    res.status(201).json({ success: true, item: newMaterial, data });
  });

  app.put("/api/material/:id", (req, res) => {
    const { id } = req.params;
    const { nama_material, satuan, harga_satuan } = req.body;
    const data = loadData();

    const mat = data.materials.find((m: any) => m.id_material === id);
    if (!mat) {
      return res.status(404).json({ success: false, message: "Material tidak ditemukan" });
    }

    mat.nama_material = nama_material;
    mat.satuan = satuan;
    mat.harga_satuan = Number(harga_satuan);

    // Note: per user requirement, past transactions MUST NOT have their historical prices altered!
    saveData(data);
    res.json({ success: true, item: mat, data });
  });

  app.delete("/api/material/:id", (req, res) => {
    const { id } = req.params;
    const data = loadData();
    data.materials = data.materials.filter((m: any) => m.id_material !== id);
    saveData(data);
    res.json({ success: true, data });
  });

  // Vite middleware for dev or Static files for prod
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[LMA Material Purchase System] Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
