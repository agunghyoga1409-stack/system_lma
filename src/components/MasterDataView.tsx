import React, { useState } from "react";
import { Project, SPK, Material } from "../types";
import { formatRupiah } from "../utils/formatters";
import {
  Building,
  FileText,
  Boxes,
  Plus,
  Edit2,
  Trash2,
  Search,
  CheckCircle,
  AlertTriangle,
  Info,
} from "lucide-react";

interface MasterDataViewProps {
  projects: Project[];
  spkList: SPK[];
  materials: Material[];
  onAddProject: (project: Project) => void;
  onEditProject: (id: string, project: { nama_project: string }) => void;
  onDeleteProject: (id: string) => void;
  onAddSPK: (spk: Omit<SPK, "id_spk">) => void;
  onEditSPK: (id: string, spk: Omit<SPK, "id_spk">) => void;
  onDeleteSPK: (id: string) => void;
  onAddMaterial: (mat: Omit<Material, "id_material">) => void;
  onEditMaterial: (id: string, mat: Omit<Material, "id_material">) => void;
  onDeleteMaterial: (id: string) => void;
}

export const MasterDataView: React.FC<MasterDataViewProps> = ({
  projects,
  spkList,
  materials,
  onAddProject,
  onEditProject,
  onDeleteProject,
  onAddSPK,
  onEditSPK,
  onDeleteSPK,
  onAddMaterial,
  onEditMaterial,
  onDeleteMaterial,
}) => {
  const [activeMasterTab, setActiveMasterTab] = useState<"project" | "spk" | "material">("project");

  // Search states
  const [searchProject, setSearchProject] = useState<string>("");
  const [searchSPK, setSearchSPK] = useState<string>("");
  const [searchMaterial, setSearchMaterial] = useState<string>("");

  // Modals / Form Dialogs
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [currentEditId, setCurrentEditId] = useState<string | null>(null);

  // Project Form
  const [formIdProject, setFormIdProject] = useState<string>("");
  const [formNamaProject, setFormNamaProject] = useState<string>("");

  // SPK Form
  const [formNomorSPK, setFormNomorSPK] = useState<string>("");
  const [formNamaPekerjaan, setFormNamaPekerjaan] = useState<string>("");
  const [formSpkProjectId, setFormSpkProjectId] = useState<string>("");

  // Material Form
  const [formNamaMaterial, setFormNamaMaterial] = useState<string>("");
  const [formSatuanMaterial, setFormSatuanMaterial] = useState<string>("");
  const [formHargaMaterial, setFormHargaMaterial] = useState<string>("");

  // Delete confirm
  const [deletingInfo, setDeletingInfo] = useState<{ type: string; id: string; name: string } | null>(null);

  // Open modal handlers
  const handleOpenAdd = () => {
    setModalMode("add");
    setCurrentEditId(null);
    if (activeMasterTab === "project") {
      setFormIdProject(`P${String(projects.length + 1).padStart(3, "0")}`);
      setFormNamaProject("");
    } else if (activeMasterTab === "spk") {
      setFormNomorSPK(`SPK-${String(spkList.length + 1).padStart(3, "0")}`);
      setFormNamaPekerjaan("");
      setFormSpkProjectId(projects[0]?.id_project || "");
    } else {
      setFormNamaMaterial("");
      setFormSatuanMaterial("Sak");
      setFormHargaMaterial("");
    }
    setIsModalOpen(true);
  };

  const handleOpenEdit = (type: "project" | "spk" | "material", item: any) => {
    setModalMode("edit");
    setCurrentEditId(item.id_project || item.id_spk || item.id_material);
    if (type === "project") {
      setFormIdProject(item.id_project);
      setFormNamaProject(item.nama_project);
    } else if (type === "spk") {
      setFormNomorSPK(item.nomor_spk);
      setFormNamaPekerjaan(item.nama_pekerjaan);
      setFormSpkProjectId(item.id_project);
    } else {
      setFormNamaMaterial(item.nama_material);
      setFormSatuanMaterial(item.satuan);
      setHargaMaterial(String(item.harga_satuan));
    }
    setIsModalOpen(true);
  };

  const setHargaMaterial = (val: string) => setFormHargaMaterial(val);

  // Handle Submit inside Modal
  const handleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (activeMasterTab === "project") {
      if (!formNamaProject.trim()) return;
      if (modalMode === "add") {
        onAddProject({ id_project: formIdProject.trim().toUpperCase(), nama_project: formNamaProject.trim() });
      } else if (currentEditId) {
        onEditProject(currentEditId, { nama_project: formNamaProject.trim() });
      }
    } else if (activeMasterTab === "spk") {
      if (!formNomorSPK.trim() || !formNamaPekerjaan.trim() || !formSpkProjectId) return;
      if (modalMode === "add") {
        onAddSPK({
          nomor_spk: formNomorSPK.trim(),
          nama_pekerjaan: formNamaPekerjaan.trim(),
          id_project: formSpkProjectId,
        });
      } else if (currentEditId) {
        onEditSPK(currentEditId, {
          nomor_spk: formNomorSPK.trim(),
          nama_pekerjaan: formNamaPekerjaan.trim(),
          id_project: formSpkProjectId,
        });
      }
    } else {
      if (!formNamaMaterial.trim() || !formSatuanMaterial.trim() || Number(formHargaMaterial) <= 0) return;
      if (modalMode === "add") {
        onAddMaterial({
          nama_material: formNamaMaterial.trim(),
          satuan: formSatuanMaterial.trim(),
          harga_satuan: Number(formHargaMaterial),
        });
      } else if (currentEditId) {
        onEditMaterial(currentEditId, {
          nama_material: formNamaMaterial.trim(),
          satuan: formSatuanMaterial.trim(),
          harga_satuan: Number(formHargaMaterial),
        });
      }
    }

    setIsModalOpen(false);
  };

  // Filtered lists
  const filteredProjects = projects.filter(
    (p) =>
      p.id_project.toLowerCase().includes(searchProject.toLowerCase()) ||
      p.nama_project.toLowerCase().includes(searchProject.toLowerCase())
  );

  const filteredSPKs = spkList.filter(
    (s) =>
      s.nomor_spk.toLowerCase().includes(searchSPK.toLowerCase()) ||
      s.nama_pekerjaan.toLowerCase().includes(searchSPK.toLowerCase()) ||
      s.id_project.toLowerCase().includes(searchSPK.toLowerCase())
  );

  const filteredMaterials = materials.filter(
    (m) =>
      m.nama_material.toLowerCase().includes(searchMaterial.toLowerCase()) ||
      m.id_material.toLowerCase().includes(searchMaterial.toLowerCase()) ||
      m.satuan.toLowerCase().includes(searchMaterial.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Title and Tab Selector */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Data Master Sistem</h2>
            <p className="text-xs text-slate-500">
              Kelola Master Project, Master SPK, dan Master Material untuk kebutuhan transaksi.
            </p>
          </div>
          <button
            onClick={handleOpenAdd}
            className="flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>
              + Tambah {activeMasterTab === "project" ? "Project" : activeMasterTab === "spk" ? "SPK" : "Material"}
            </span>
          </button>
        </div>

        {/* 3 Sub-Master Navigation Pills */}
        <div className="flex flex-wrap gap-2 mt-4">
          <button
            onClick={() => setActiveMasterTab("project")}
            className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all ${
              activeMasterTab === "project"
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <Building className="w-4 h-4" />
            <span>1. Master Project</span>
            <span className="ml-1 px-1.5 py-0.2 rounded-full text-xs bg-slate-700 text-slate-200">
              {projects.length}
            </span>
          </button>

          <button
            onClick={() => setActiveMasterTab("spk")}
            className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all ${
              activeMasterTab === "spk"
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>2. Master SPK</span>
            <span className="ml-1 px-1.5 py-0.2 rounded-full text-xs bg-slate-700 text-slate-200">
              {spkList.length}
            </span>
          </button>

          <button
            onClick={() => setActiveMasterTab("material")}
            className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all ${
              activeMasterTab === "material"
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <Boxes className="w-4 h-4" />
            <span>3. Master Material</span>
            <span className="ml-1 px-1.5 py-0.2 rounded-full text-xs bg-slate-700 text-slate-200">
              {materials.length}
            </span>
          </button>
        </div>
      </div>

      {/* TAB 1: MASTER PROJECT */}
      {activeMasterTab === "project" && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchProject}
                onChange={(e) => setSearchProject(e.target.value)}
                placeholder="Cari project..."
                className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <span className="text-xs text-slate-500">
              Total {filteredProjects.length} Project terdaftar
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm text-slate-700">
              <thead className="bg-slate-100 text-slate-800 uppercase text-[11px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-center w-16">No</th>
                  <th className="px-4 py-3">ID Project</th>
                  <th className="px-4 py-3">Nama Project</th>
                  <th className="px-4 py-3 text-center">SPK Terhubung</th>
                  <th className="px-4 py-3 text-center w-28">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredProjects.map((p, idx) => {
                  const linkedSPKCount = spkList.filter((s) => s.id_project === p.id_project).length;
                  return (
                    <tr key={p.id_project} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-center text-slate-400">{idx + 1}</td>
                      <td className="px-4 py-3 font-bold text-blue-700">{p.id_project}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">{p.nama_project}</td>
                      <td className="px-4 py-3 text-center">
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                          {linkedSPKCount} SPK
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleOpenEdit("project", p)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                            title="Edit Project"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() =>
                              setDeletingInfo({
                                type: "project",
                                id: p.id_project,
                                name: `${p.id_project} - ${p.nama_project}`,
                              })
                            }
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                            title="Hapus Project"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: MASTER SPK */}
      {activeMasterTab === "spk" && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchSPK}
                onChange={(e) => setSearchSPK(e.target.value)}
                placeholder="Cari SPK / pekerjaan..."
                className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <span className="text-xs text-slate-500">
              Total {filteredSPKs.length} SPK terdaftar
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm text-slate-700">
              <thead className="bg-slate-100 text-slate-800 uppercase text-[11px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-center w-16">No</th>
                  <th className="px-4 py-3">ID SPK</th>
                  <th className="px-4 py-3">Nomor SPK</th>
                  <th className="px-4 py-3">Nama Pekerjaan</th>
                  <th className="px-4 py-3">Project Terkait</th>
                  <th className="px-4 py-3 text-center w-28">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredSPKs.map((s, idx) => {
                  const proj = projects.find((p) => p.id_project === s.id_project);
                  return (
                    <tr key={s.id_spk} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-center text-slate-400">{idx + 1}</td>
                      <td className="px-4 py-3 text-slate-500">{s.id_spk}</td>
                      <td className="px-4 py-3 font-bold text-blue-700">{s.nomor_spk}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{s.nama_pekerjaan}</td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-slate-800">
                          {proj ? `${proj.id_project} - ${proj.nama_project}` : s.id_project}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleOpenEdit("spk", s)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                            title="Edit SPK"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() =>
                              setDeletingInfo({
                                type: "spk",
                                id: s.id_spk,
                                name: `${s.nomor_spk} (${s.nama_pekerjaan})`,
                              })
                            }
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                            title="Hapus SPK"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: MASTER MATERIAL */}
      {activeMasterTab === "material" && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6">
          <div className="p-3 mb-4 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-start gap-2">
            <Info className="w-4 h-4 shrink-0 text-blue-600 mt-0.5" />
            <div>
              <p className="font-bold">Informasi Master Material & Histori Harga:</p>
              <p className="mt-0.5 text-slate-600">
                Master Material digunakan oleh fitur <strong>Autocomplete / Suggestion</strong> saat input pembelian.
                Harga pada Master Material adalah <strong>harga default</strong>. Mengubah harga master material tidak akan merubah transaksi historis yang sudah tersimpan sebelumnya.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchMaterial}
                onChange={(e) => setSearchMaterial(e.target.value)}
                placeholder="Cari material atau satuan..."
                className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <span className="text-xs text-slate-500">
              Total {filteredMaterials.length} Master Material terdaftar
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm text-slate-700">
              <thead className="bg-slate-100 text-slate-800 uppercase text-[11px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-center w-16">No</th>
                  <th className="px-4 py-3">ID Material</th>
                  <th className="px-4 py-3">Nama Material</th>
                  <th className="px-4 py-3 text-center">Satuan</th>
                  <th className="px-4 py-3 text-right">Harga Default (Rp)</th>
                  <th className="px-4 py-3 text-center w-28">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredMaterials.map((m, idx) => (
                  <tr key={m.id_material} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-center text-slate-400">{idx + 1}</td>
                    <td className="px-4 py-3 font-semibold text-slate-500">{m.id_material}</td>
                    <td className="px-4 py-3 font-bold text-slate-900">{m.nama_material}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="px-2.5 py-0.5 bg-slate-100 rounded text-xs font-semibold text-slate-700">
                        {m.satuan}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-emerald-700">
                      {formatRupiah(m.harga_satuan)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleOpenEdit("material", m)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                          title="Edit Material"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() =>
                            setDeletingInfo({
                              type: "material",
                              id: m.id_material,
                              name: `${m.nama_material} (${m.satuan})`,
                            })
                          }
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                          title="Hapus Material"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100">
              {modalMode === "add" ? "+ Tambah" : "Edit"}{" "}
              {activeMasterTab === "project"
                ? "Master Project"
                : activeMasterTab === "spk"
                ? "Master SPK"
                : "Master Material"}
            </h3>

            <form onSubmit={handleModalSubmit} className="space-y-4">
              {/* Form Project */}
              {activeMasterTab === "project" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      ID Project
                    </label>
                    <input
                      type="text"
                      value={formIdProject}
                      onChange={(e) => setFormIdProject(e.target.value)}
                      disabled={modalMode === "edit"}
                      placeholder="Contoh: P001"
                      required
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nama Project
                    </label>
                    <input
                      type="text"
                      value={formNamaProject}
                      onChange={(e) => setFormNamaProject(e.target.value)}
                      placeholder="Contoh: Pembangunan Gudang"
                      required
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </>
              )}

              {/* Form SPK */}
              {activeMasterTab === "spk" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Project Terkait
                    </label>
                    <select
                      value={formSpkProjectId}
                      onChange={(e) => setFormSpkProjectId(e.target.value)}
                      required
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                      {projects.map((p) => (
                        <option key={p.id_project} value={p.id_project}>
                          {p.id_project} - {p.nama_project}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nomor SPK
                    </label>
                    <input
                      type="text"
                      value={formNomorSPK}
                      onChange={(e) => setFormNomorSPK(e.target.value)}
                      placeholder="Contoh: SPK-001"
                      required
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nama Pekerjaan
                    </label>
                    <input
                      type="text"
                      value={formNamaPekerjaan}
                      onChange={(e) => setFormNamaPekerjaan(e.target.value)}
                      placeholder="Contoh: Pembangunan Gudang Utama"
                      required
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </>
              )}

              {/* Form Material */}
              {activeMasterTab === "material" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nama Material
                    </label>
                    <input
                      type="text"
                      value={formNamaMaterial}
                      onChange={(e) => setFormNamaMaterial(e.target.value)}
                      placeholder="Contoh: Semen Gresik 50kg"
                      required
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Satuan
                    </label>
                    <input
                      type="text"
                      value={formSatuanMaterial}
                      onChange={(e) => setFormSatuanMaterial(e.target.value)}
                      placeholder="Sak / m³ / Batang / Kg / Pail"
                      required
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Harga Default Satuan (Rp)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formHargaMaterial}
                      onChange={(e) => setFormHargaMaterial(e.target.value)}
                      placeholder="65000"
                      required
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm"
                >
                  Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 border border-slate-200">
            <h4 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2 text-rose-600">
              <AlertTriangle className="w-5 h-5" /> Hapus {deletingInfo.type.toUpperCase()}
            </h4>
            <p className="text-sm text-slate-600 mb-5">
              Apakah Anda yakin ingin menghapus <strong>"{deletingInfo.name}"</strong>?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeletingInfo(null)}
                className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  if (deletingInfo.type === "project") onDeleteProject(deletingInfo.id);
                  if (deletingInfo.type === "spk") onDeleteSPK(deletingInfo.id);
                  if (deletingInfo.type === "material") onDeleteMaterial(deletingInfo.id);
                  setDeletingInfo(null);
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
