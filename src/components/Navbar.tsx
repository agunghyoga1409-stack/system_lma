import React from "react";
import {
  Building2,
  FileSpreadsheet,
  Layers,
  RefreshCw,
  BookOpen,
  Wifi,
  Smartphone,
  Laptop,
} from "lucide-react";

interface NavbarProps {
  activeTab: "pembelian" | "master" | "laporan" | "panduan";
  setActiveTab: (tab: "pembelian" | "master" | "laporan" | "panduan") => void;
  onResetData: () => void;
  isLoading: boolean;
  totalTransactions: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onResetData,
  isLoading,
  totalTransactions,
}) => {
  return (
    <header className="bg-slate-900 text-white sticky top-0 z-30 shadow-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white tracking-wider text-base shadow-sm">
              LMA
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white leading-tight">
                SISTEM PEMBELIAN MATERIAL LMA
              </h1>
              <p className="text-xs text-slate-400 hidden sm:block">
                Manajemen & Monitoring Pembelian Material Berbasis Project & SPK
              </p>
            </div>
          </div>

          {/* Device & Sync Indicator */}
          <div className="hidden md:flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 text-emerald-400 border border-slate-700">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <Wifi className="w-3.5 h-3.5" />
              <span>Multi-Device Terpusat (Online)</span>
            </div>
            <div className="text-slate-400 flex items-center gap-1">
              <Laptop className="w-3.5 h-3.5" />
              <Smartphone className="w-3.5 h-3.5" />
              <span>10 User Ready</span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab("panduan")}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                activeTab === "panduan"
                  ? "bg-amber-500 text-white"
                  : "bg-slate-800 text-amber-300 hover:bg-slate-700 border border-slate-700"
              }`}
              title="Panduan Google Sheets API & PHP XAMPP"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Panduan PHP & Sheets</span>
            </button>

            <button
              onClick={onResetData}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-md transition-colors"
              title="Reset Sample Data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
              <span className="hidden lg:inline">Reset Demo Data</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <div className="bg-slate-800/80 border-t border-slate-700/60 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex space-x-1 sm:space-x-4 overflow-x-auto py-1.5 scrollbar-none">
          <button
            onClick={() => setActiveTab("pembelian")}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
              activeTab === "pembelian"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-300 hover:bg-slate-700/50 hover:text-white"
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>1. Pembelian Material</span>
            <span className="ml-1 px-1.5 py-0.2 bg-slate-900/50 rounded-full text-[11px]">
              {totalTransactions}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("master")}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
              activeTab === "master"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-300 hover:bg-slate-700/50 hover:text-white"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>2. Data Master</span>
          </button>

          <button
            onClick={() => setActiveTab("laporan")}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
              activeTab === "laporan"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-300 hover:bg-slate-700/50 hover:text-white"
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>3. Laporan / Export</span>
          </button>
        </div>
      </div>
    </header>
  );
};
