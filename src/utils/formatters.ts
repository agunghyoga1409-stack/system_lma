/**
 * Format angka ke format mata uang Rupiah Indonesia (contoh: Rp1.300.000)
 */
export function formatRupiah(value: number | string | null | undefined): string {
  if (value === null || value === undefined || isNaN(Number(value))) {
    return "Rp0";
  }
  const num = Math.round(Number(value));
  return "Rp" + num.toLocaleString("id-ID");
}

/**
 * Format angka ribuan biasa tanpa 'Rp' (contoh: 1.300.000)
 */
export function formatAngka(value: number | string | null | undefined): string {
  if (value === null || value === undefined || isNaN(Number(value))) {
    return "0";
  }
  return Number(value).toLocaleString("id-ID");
}

/**
 * Format tanggal YYYY-MM-DD ke DD/MM/YYYY
 */
export function formatTanggalIndo(dateStr: string | undefined): string {
  if (!dateStr) return "-";
  try {
    const parts = dateStr.split("-");
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    }
  } catch {
    // fallback
  }
  return dateStr;
}

/**
 * Dapatkan tanggal hari ini dalam format YYYY-MM-DD
 */
export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
