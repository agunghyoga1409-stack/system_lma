import React, { useState, useEffect, useRef } from "react";
import { Project, SPK, Material, Pembelian } from "../types";
import { formatRupiah, getTodayDateString } from "../utils/formatters";
import { PlusCircle, Check, X, AlertCircle, Info, Sparkles } from "lucide-react";

interface PembelianFormProps {
  projects: Project[];
  spkList: SPK[];
  materials: Material[];
  editingItem: Pembelian | null;
  onSubmit: (itemData: Omit<Pembelian, "id_pembelian" | "created_at">, idToUpdate?: string) => void;
  onCancelEdit: () => void;
  onQuickAddMaterial?: (mat: Omit<Material, "id_material">) => Promise<void>;
}

export const PembelianForm: React.FC<PembelianFormProps> = ({
  projects,
  spkList,
  materials,
  editingItem,
  onSubmit,
  onCancelEdit,
  onQuickAddMaterial,
}) => {
  // Form State
  const [tanggal, setTanggal] = useState<string>(getTodayDateString());
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [selectedSpkId, setSelectedSpkId] = useState<string>("");
  const [namaPekerjaan, setNamaPekerjaan] = useState<string>("");
  
  // Material state & Autocomplete
  const [namaMaterial, setNamaMaterial] = useState<string>("");
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>("");
  const [jumlah, setJumlah] = useState<string>("");
  const [satuan, setSatuan] = useState<string>("");
  const [hargaSatuan, setHargaSatuan] = useState<string>("");
  
  // Autocomplete UI state
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [isCustomMaterial, setIsCustomMaterial] = useState<boolean>(false);
  const [isSavingMaster, setIsSavingMaster] = useState<boolean>(false);
  const autocompleteRef = useRef<HTMLDivElement>(null);
  const prevEditingIdRef = useRef<string | null>(null);

  // When editingItem changes, populate form safely without wiping state during normal input
  useEffect(() => {
    const currentId = editingItem ? editingItem.id_pembelian : null;
    
    if (editingItem && currentId !== prevEditingIdRef.current) {
      setTanggal(editingItem.tanggal);
      setSelectedProjectId(editingItem.id_project);
      setSelectedSpkId(editingItem.id_spk);
      setNamaPekerjaan(editingItem.nama_pekerjaan);
      setNamaMaterial(editingItem.nama_material);
      setSelectedMaterialId(editingItem.id_material);
      setJumlah(String(editingItem.jumlah));
      setSatuan(editingItem.satuan);
      setHargaSatuan(String(editingItem.harga_satuan));
      setIsCustomMaterial(
        editingItem.id_material === "CUSTOM" ||
        !materials.some(
          (m) => m.nama_material.toLowerCase() === editingItem.nama_material.toLowerCase()
        )
      );
      prevEditingIdRef.current = currentId;
    } else if (!editingItem && prevEditingIdRef.current !== null) {
      resetForm();
      prevEditingIdRef.current = null;
    }
  }, [editingItem]);

  // Click outside to close autocomplete dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (autocompleteRef.current && !autocompleteRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter SPK based on selected Project
  const availableSPKs = spkList.filter((s) => s.id_project === selectedProjectId);

  // Handle Project Change
  const handleProjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const projId = e.target.value;
    setSelectedProjectId(projId);
    setSelectedSpkId("");
    setNamaPekerjaan("");
  };

  // Handle SPK Change
  const handleSpkChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const spkId = e.target.value;
    setSelectedSpkId(spkId);
    const spk = spkList.find((s) => s.id_spk === spkId);
    if (spk) {
      setNamaPekerjaan(spk.nama_pekerjaan);
    } else {
      setNamaPekerjaan("");
    }
  };

  // Quick add custom material to Master Material without page reload
  const handleQuickSaveToMaster = async () => {
    if (!namaMaterial.trim() || !onQuickAddMaterial) return;
    setIsSavingMaster(true);
    try {
      await onQuickAddMaterial({
        nama_material: namaMaterial.trim(),
        satuan: satuan.trim() || "Pcs",
        harga_satuan: parseFloat(hargaSatuan) || 0,
      });
      setIsCustomMaterial(false);
      setShowSuggestions(false);
    } catch {
      // handled in parent
    } finally {
      setIsSavingMaster(false);
    }
  };

  // Autocomplete matching materials
  const filteredMaterials = materials.filter((m) =>
    m.nama_material.toLowerCase().includes(namaMaterial.trim().toLowerCase())
  );

  // Handle Material Input typing
  const handleMaterialInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setNamaMaterial(val);
    setShowSuggestions(true);

    // Check if input exactly matches any master material
    const exactMatch = materials.find(
      (m) => m.nama_material.toLowerCase() === val.trim().toLowerCase()
    );

    if (exactMatch) {
      setSelectedMaterialId(exactMatch.id_material);
      setSatuan(exactMatch.satuan);
      // Auto-set default price if not yet entered
      if (!hargaSatuan || hargaSatuan === "0") {
        setHargaSatuan(String(exactMatch.harga_satuan));
      }
      setIsCustomMaterial(false);
    } else {
      setSelectedMaterialId("CUSTOM");
      setIsCustomMaterial(val.trim().length > 0);
    }
  };

  // User selects an item from suggestions
  const handleSelectMaterial = (mat: Material) => {
    setNamaMaterial(mat.nama_material);
    setSelectedMaterialId(mat.id_material);
    setSatuan(mat.satuan);
    setHargaSatuan(String(mat.harga_satuan));
    setIsCustomMaterial(false);
    setShowSuggestions(false);
  };

  // Calculated Total
  const numJumlah = parseFloat(jumlah) || 0;
  const numHarga = parseFloat(hargaSatuan) || 0;
  const totalCalculated = numJumlah * numHarga;

  // Reset form fields
  const resetForm = () => {
    setTanggal(getTodayDateString());
    setSelectedProjectId("");
    setSelectedSpkId("");
    setNamaPekerjaan("");
    setNamaMaterial("");
    setSelectedMaterialId("");
    setJumlah("");
    setSatuan("");
    setHargaSatuan("");
    setIsCustomMaterial(false);
    setShowSuggestions(false);
  };

  // Submit Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedProjectId) {
      alert("Silakan pilih Project terlebih dahulu!");
      return;
    }
    if (!selectedSpkId) {
      alert("Silakan pilih SPK terlebih dahulu!");
      return;
    }
    if (!namaMaterial.trim()) {
      alert("Silakan ketik atau pilih Nama Material!");
      return;
    }
    if (numJumlah <= 0) {
      alert("Jumlah material harus lebih besar dari 0!");
      return;
    }
    if (!satuan.trim()) {
      alert("Silakan isi Satuan material!");
      return;
    }
    if (numHarga <= 0) {
      alert("Harga satuan harus lebih besar dari 0!");
      return;
    }

    const projectObj = projects.find((p) => p.id_project === selectedProjectId);
    const spkObj = spkList.find((s) => s.id_spk === selectedSpkId);

    const payload = {
      tanggal,
      id_project: selectedProjectId,
      nama_project: projectObj?.nama_project || "-",
      id_spk: selectedSpkId,
      nomor_spk: spkObj?.nomor_spk || "-",
      nama_pekerjaan: namaPekerjaan || spkObj?.nama_pekerjaan || "-",
      id_material: selectedMaterialId || "CUSTOM",
      nama_material: namaMaterial.trim(),
      jumlah: numJumlah,
      satuan: satuan.trim(),
      harga_satuan: numHarga,
      total: totalCalculated,
    };

    if (editingItem) {
      onSubmit(payload, editingItem.id_pembelian);
    } else {
      onSubmit(payload);
      resetForm();
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6 mb-6">
      {/* Header Form */}
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
            <PlusCircle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-800">
              {editingItem ? "Edit Transaksi Pembelian" : "Form Input Pembelian Material"}
            </h2>
            <p className="text-xs text-slate-500">
              Alur transaksi: <span className="font-semibold text-slate-700">Project → SPK → Pekerjaan → Material → Jumlah → Harga → Total</span>
            </p>
          </div>
        </div>

        {editingItem && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
            Mode Edit: #{editingItem.id_pembelian}
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Tanggal */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tanggal Pembelian <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              required
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-slate-50/50"
            />
          </div>

          {/* 2. Project */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Project <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedProjectId}
              onChange={handleProjectChange}
              required
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white font-medium"
            >
              <option value="">Pilih Project ▼</option>
              {projects.map((proj) => (
                <option key={proj.id_project} value={proj.id_project}>
                  {proj.id_project} - {proj.nama_project}
                </option>
              ))}
            </select>
          </div>

          {/* 3. SPK */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              SPK <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedSpkId}
              onChange={handleSpkChange}
              disabled={!selectedProjectId}
              required
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:bg-slate-100 disabled:text-slate-400 bg-white"
            >
              <option value="">
                {selectedProjectId ? "Pilih SPK ▼" : "Pilih Project Dulu"}
              </option>
              {availableSPKs.map((spk) => (
                <option key={spk.id_spk} value={spk.id_spk}>
                  {spk.nomor_spk} - {spk.nama_pekerjaan}
                </option>
              ))}
            </select>
          </div>

          {/* 4. Nama Pekerjaan (Otomatis) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Pekerjaan <span className="text-xs text-slate-400 font-normal">(Otomatis dari SPK)</span>
            </label>
            <input
              type="text"
              value={namaPekerjaan}
              readOnly
              placeholder="Otomatis muncul saat SPK dipilih"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-100 text-slate-700 outline-none cursor-not-allowed font-medium"
            />
          </div>

          {/* 5. Nama Material with Autocomplete */}
          <div className="relative sm:col-span-2 lg:col-span-2" ref={autocompleteRef}>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-slate-700">
                Nama Material <span className="text-red-500">*</span>
              </label>
              <span className="text-[11px] text-blue-600 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Autocomplete Master Material
              </span>
            </div>

            <input
              type="text"
              value={namaMaterial}
              onChange={handleMaterialInputChange}
              onFocus={() => setShowSuggestions(true)}
              placeholder="Ketik nama material (contoh: Semen, Pasir, Cat Epoxy)..."
              required
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />

            {/* Suggestions Dropdown */}
            {showSuggestions && namaMaterial.trim().length > 0 && (
              <div className="absolute z-20 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-56 overflow-y-auto divide-y divide-slate-100">
                {filteredMaterials.length > 0 ? (
                  filteredMaterials.map((mat) => (
                    <button
                      key={mat.id_material}
                      type="button"
                      onClick={() => handleSelectMaterial(mat)}
                      className="w-full text-left px-3 py-2 hover:bg-blue-50 transition-colors flex items-center justify-between text-sm group"
                    >
                      <div>
                        <span className="font-semibold text-slate-800 group-hover:text-blue-600">
                          {mat.nama_material}
                        </span>
                        <span className="ml-2 text-xs text-slate-400">({mat.id_material})</span>
                      </div>
                      <div className="text-right">
                        <span className="inline-block px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-xs mr-2 font-medium">
                          {mat.satuan}
                        </span>
                        <span className="font-bold text-xs text-emerald-700">
                          {formatRupiah(mat.harga_satuan)}
                        </span>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="p-3 text-xs text-slate-600 bg-slate-50 space-y-2">
                    <p className="font-semibold text-slate-800 flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 text-blue-600" />
                      Material "{namaMaterial}" belum ada di Master Material.
                    </p>
                    <p className="text-slate-500 text-[11px]">
                      Anda bisa langsung input untuk transaksi ini, atau simpan ke Master agar tersimpan permanen.
                    </p>
                    {onQuickAddMaterial && (
                      <button
                        type="button"
                        onClick={handleQuickSaveToMaster}
                        disabled={isSavingMaster}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-xs"
                      >
                        <Check className="w-3 h-3" />
                        <span>{isSavingMaster ? "Menyimpan..." : `+ Daftarkan "${namaMaterial}" ke Master`}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Status notice if custom material */}
            {isCustomMaterial && filteredMaterials.length === 0 && (
              <div className="mt-1.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs text-slate-700 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                <div className="flex items-center gap-1.5 text-slate-600">
                  <Info className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>Material belum di Master (bebas digunakan).</span>
                </div>
                {onQuickAddMaterial && (
                  <button
                    type="button"
                    onClick={handleQuickSaveToMaster}
                    disabled={isSavingMaster}
                    className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 underline flex items-center gap-1"
                  >
                    <span>+ Simpan ke Master Data</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* 6. Jumlah */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Jumlah <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="0.001"
              step="any"
              value={jumlah}
              onChange={(e) => setJumlah(e.target.value)}
              placeholder="Contoh: 20"
              required
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>

          {/* 7. Satuan */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Satuan <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={satuan}
              onChange={(e) => setSatuan(e.target.value)}
              placeholder="Sak / m³ / Batang / Kg"
              required
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>

          {/* 8. Harga Satuan */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Harga Satuan (Rp) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={hargaSatuan}
              onChange={(e) => setHargaSatuan(e.target.value)}
              placeholder="Contoh: 65000"
              required
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-medium"
            />
            {hargaSatuan && !isNaN(Number(hargaSatuan)) && (
              <span className="text-[11px] text-slate-500 block mt-0.5">
                {formatRupiah(hargaSatuan)}
              </span>
            )}
          </div>

          {/* 9. Total (Otomatis) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Total Pembelian <span className="text-xs text-slate-400 font-normal">(Jumlah × Harga)</span>
            </label>
            <div className="w-full px-3 py-2 text-sm font-bold border border-blue-200 rounded-lg bg-blue-50/70 text-blue-900 flex items-center justify-between">
              <span>{formatRupiah(totalCalculated)}</span>
              <span className="text-[11px] font-normal text-blue-600">Otomatis</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
          {editingItem && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" /> Batal Edit
            </button>
          )}

          <button
            type="submit"
            className={`flex items-center gap-2 px-5 py-2 text-sm font-bold text-white rounded-lg shadow-sm transition-all ${
              editingItem
                ? "bg-amber-600 hover:bg-amber-700"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {editingItem ? (
              <>
                <Check className="w-4 h-4" /> Simpan Perubahan Transaksi
              </>
            ) : (
              <>
                <PlusCircle className="w-4 h-4" /> + Tambah Pembelian
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
