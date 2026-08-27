import React, { useState, useEffect, useCallback } from "react";
import { Project, SPK, Material, Pembelian, AppData } from "./types";
import { Navbar } from "./components/Navbar";
import { PembelianForm } from "./components/PembelianForm";
import { PembelianTable } from "./components/PembelianTable";
import { MasterDataView } from "./components/MasterDataView";
import { LaporanView } from "./components/LaporanView";
import { PhpGuideModal } from "./components/PhpGuideModal";
import { ToastContainer, ToastMessage } from "./components/Toast";
import confetti from "canvas-confetti";
import {
  Building2,
  Layers,
  FileSpreadsheet,
  BookOpen,
  Wifi,
  Laptop,
  Smartphone,
  ShieldCheck,
} from "lucide-react";

export default function App() {
  // Navigation: Default to "pembelian" per Requirement #3 and #23
  const [activeTab, setActiveTab] = useState<"pembelian" | "master" | "laporan" | "panduan">(
    "pembelian"
  );

  // App Data State
  const [data, setData] = useState<AppData>({
    projects: [],
    spkList: [],
    materials: [],
    pembelianList: [],
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [editingItem, setEditingItem] = useState<Pembelian | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: "success" | "error" | "info", message: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Fetch centralized data from backend
  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const res = await fetch("/api/data");
      const json = await res.json();
      if (json.success && json.data) {
        setData(json.data);
      }
    } catch (err) {
      console.error("Failed to fetch data from server:", err);
      if (!silent) addToast("error", "Gagal memuat data dari server database.");
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  // Initial load + periodic sync for multi-device collaboration
  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
      fetchData(true); // background silent poll
    }, 15000);
    return () => clearInterval(interval);
  }, [fetchData]);

  // --- PEMBELIAN HANDLERS ---
  const handlePembelianSubmit = async (
    itemData: Omit<Pembelian, "id_pembelian" | "created_at">,
    idToUpdate?: string
  ) => {
    try {
      if (idToUpdate) {
        // Edit Mode
        const res = await fetch(`/api/pembelian/${idToUpdate}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(itemData),
        });
        const resData = await res.json();
        if (resData.success) {
          setData(resData.data);
          setEditingItem(null);
          addToast("success", `Transaksi ${idToUpdate} berhasil diperbarui!`);
        } else {
          addToast("error", resData.message || "Gagal mengupdate transaksi");
        }
      } else {
        // Add Mode
        const res = await fetch("/api/pembelian", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(itemData),
        });
        const resData = await res.json();
        if (resData.success) {
          setData(resData.data);
          addToast("success", "Pembelian material berhasil ditambahkan ke sistem!");
          // Quick celebratory particle
          try {
            confetti({
              particleCount: 30,
              spread: 60,
              origin: { y: 0.8 },
            });
          } catch {
            // ignore
          }
        } else {
          addToast("error", resData.message || "Gagal menambahkan pembelian");
        }
      }
    } catch (err) {
      console.error(err);
      addToast("error", "Terjadi kesalahan saat menyimpan ke database.");
    }
  };

  const handlePembelianDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/pembelian/${id}`, { method: "DELETE" });
      const resData = await res.json();
      if (resData.success) {
        setData(resData.data);
        if (editingItem?.id_pembelian === id) {
          setEditingItem(null);
        }
        addToast("info", `Transaksi ${id} telah dihapus.`);
      }
    } catch (err) {
      console.error(err);
      addToast("error", "Gagal menghapus transaksi.");
    }
  };

  // --- MASTER PROJECT HANDLERS ---
  const handleAddProject = async (proj: Project) => {
    try {
      const res = await fetch("/api/project", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(proj),
      });
      const resData = await res.json();
      if (resData.success) {
        setData(resData.data);
        addToast("success", `Master Project "${proj.nama_project}" berhasil ditambahkan!`);
      } else {
        addToast("error", resData.message || "Gagal menambahkan project");
      }
    } catch {
      addToast("error", "Gagal menghubungi server");
    }
  };

  const handleEditProject = async (id: string, proj: { nama_project: string }) => {
    try {
      const res = await fetch(`/api/project/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(proj),
      });
      const resData = await res.json();
      if (resData.success) {
        setData(resData.data);
        addToast("success", `Master Project ${id} berhasil diperbarui!`);
      }
    } catch {
      addToast("error", "Gagal memperbarui project");
    }
  };

  const handleDeleteProject = async (id: string) => {
    try {
      const res = await fetch(`/api/project/${id}`, { method: "DELETE" });
      const resData = await res.json();
      if (resData.success) {
        setData(resData.data);
        addToast("info", `Master Project ${id} dihapus.`);
      }
    } catch {
      addToast("error", "Gagal menghapus project");
    }
  };

  // --- MASTER SPK HANDLERS ---
  const handleAddSPK = async (spk: Omit<SPK, "id_spk">) => {
    try {
      const res = await fetch("/api/spk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(spk),
      });
      const resData = await res.json();
      if (resData.success) {
        setData(resData.data);
        addToast("success", `Master SPK "${spk.nomor_spk}" berhasil ditambahkan!`);
      }
    } catch {
      addToast("error", "Gagal menambahkan SPK");
    }
  };

  const handleEditSPK = async (id: string, spk: Omit<SPK, "id_spk">) => {
    try {
      const res = await fetch(`/api/spk/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(spk),
      });
      const resData = await res.json();
      if (resData.success) {
        setData(resData.data);
        addToast("success", `Master SPK ${id} berhasil diperbarui!`);
      }
    } catch {
      addToast("error", "Gagal memperbarui SPK");
    }
  };

  const handleDeleteSPK = async (id: string) => {
    try {
      const res = await fetch(`/api/spk/${id}`, { method: "DELETE" });
      const resData = await res.json();
      if (resData.success) {
        setData(resData.data);
        addToast("info", `Master SPK ${id} dihapus.`);
      }
    } catch {
      addToast("error", "Gagal menghapus SPK");
    }
  };

  // --- MASTER MATERIAL HANDLERS ---
  const handleAddMaterial = async (mat: Omit<Material, "id_material">) => {
    try {
      const res = await fetch("/api/material", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mat),
      });
      const resData = await res.json();
      if (resData.success) {
        setData(resData.data);
        addToast("success", `Master Material "${mat.nama_material}" berhasil disimpan!`);
      }
    } catch {
      addToast("error", "Gagal menambahkan material");
    }
  };

  const handleEditMaterial = async (id: string, mat: Omit<Material, "id_material">) => {
    try {
      const res = await fetch(`/api/material/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mat),
      });
      const resData = await res.json();
      if (resData.success) {
        setData(resData.data);
        addToast("success", `Master Material ${id} berhasil diperbarui!`);
      }
    } catch {
      addToast("error", "Gagal memperbarui material");
    }
  };

  const handleDeleteMaterial = async (id: string) => {
    try {
      const res = await fetch(`/api/material/${id}`, { method: "DELETE" });
      const resData = await res.json();
      if (resData.success) {
        setData(resData.data);
        addToast("info", `Master Material ${id} dihapus.`);
      }
    } catch {
      addToast("error", "Gagal menghapus material");
    }
  };

  // Reset Demo Sample Data
  const handleResetData = async () => {
    if (!confirm("Reset database kembali ke data demo awal?")) return;
    try {
      const res = await fetch("/api/reset-data", { method: "POST" });
      const resData = await res.json();
      if (resData.success) {
        setData(resData.data);
        setEditingItem(null);
        addToast("info", "Data demo berhasil di-reset!");
      }
    } catch {
      addToast("error", "Gagal mereset data.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-900">
      {/* Top Navbar Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onResetData={handleResetData}
        isLoading={isLoading}
        totalTransactions={data.pembelianList.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* TAB 1: PEMBELIAN MATERIAL (HALAMAN UTAMA / DEFAULT) */}
        {activeTab === "pembelian" && (
          <div className="space-y-6">
            {/* Form Input Pembelian (Bagian Atas) */}
            <PembelianForm
              projects={data.projects}
              spkList={data.spkList}
              materials={data.materials}
              editingItem={editingItem}
              onSubmit={handlePembelianSubmit}
              onCancelEdit={() => setEditingItem(null)}
              onQuickAddMaterial={handleAddMaterial}
            />

            {/* Tabel Data Pembelian & Filter (Bagian Bawah) */}
            <PembelianTable
              items={data.pembelianList}
              projects={data.projects}
              spkList={data.spkList}
              onEdit={(item) => {
                setEditingItem(item);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              onDelete={handlePembelianDelete}
            />
          </div>
        )}

        {/* TAB 2: DATA MASTER */}
        {activeTab === "master" && (
          <MasterDataView
            projects={data.projects}
            spkList={data.spkList}
            materials={data.materials}
            onAddProject={handleAddProject}
            onEditProject={handleEditProject}
            onDeleteProject={handleDeleteProject}
            onAddSPK={handleAddSPK}
            onEditSPK={handleEditSPK}
            onDeleteSPK={handleDeleteSPK}
            onAddMaterial={handleAddMaterial}
            onEditMaterial={handleEditMaterial}
            onDeleteMaterial={handleDeleteMaterial}
          />
        )}

        {/* TAB 3: LAPORAN / EXPORT */}
        {activeTab === "laporan" && (
          <LaporanView
            projects={data.projects}
            pembelianList={data.pembelianList}
          />
        )}

        {/* TAB 4: PANDUAN PHP & GOOGLE SHEETS */}
        {activeTab === "panduan" && <PhpGuideModal />}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 px-4 sm:px-6 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800">PT LMA</span>
            <span>•</span>
            <span>Sistem Pembelian Material Terpusat</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-emerald-600">
              <ShieldCheck className="w-3.5 h-3.5" /> Google Sheets / MySQL Ready
            </span>
            <span>Versi 1.0 (Production)</span>
          </div>
        </div>
      </footer>

      {/* Toast Notification Container */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}
