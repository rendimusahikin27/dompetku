/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import {
  Car,
  PlusCircle,
  ShoppingBag,
  Trash2,
  Utensils,
  Wallet,
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface Transaksi {
  id: number;
  nama: string;
  harga: number;
  kategori: string;
  created_at?: string;
}

export default function Home() {
  const [transaksi, setTransaksi] = useState<Transaksi[]>([]);
  const [inputNama, setInputNama] = useState("");
  const [inputHarga, setInputHarga] = useState("");
  const [inputKategori, setInputKategori] = useState("Lainnya");
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);

    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);
      fetchTransaksi(user?.id);
      setIsLoading(false);
    };
    getUser();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === "SIGNED_IN") {
          setUser(session?.user);
          fetchTransaksi(session?.user?.id);
        } else if (event === "SIGNED_OUT") {
          setUser(null);
          fetchTransaksi();
        }
      },
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  async function fetchTransaksi(userId?: string) {
    let query = supabase.from("transaksi").select("*");

    if (userId) {
      // Jika login, ambil data milik user TERSEBUT atau data anonim
      query = query.eq("user_id", userId);
    } else {
      // Jika tidak login, hanya ambil data yang user_idnya null (anonim)
      query = query.is("user_id", null);
    }

    const { data, error } = await query.order("created_at", {
      ascending: false,
    });

    if (!error && data) setTransaksi(data);
  }

  const loginGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
      },
    });
  };

  const tambahTransaksi = async () => {
    if (!inputNama || !inputHarga) return;

    const payload = {
      nama: inputNama,
      harga: Number(inputHarga),
      kategori: inputKategori,
      user_id: user ? user.id : null,
    };

    const { data, error } = await supabase
      .from("transaksi")
      .insert([payload])
      .select();

    if (!error && data) {
      setTransaksi([data[0], ...transaksi]);
      setInputNama("");
      setInputHarga("");
    }
  };

  const hapusTransaksi = async (id: number) => {
    const { error } = await supabase.from("transaksi").delete().eq("id", id);

    if (!error) {
      setTransaksi(transaksi.filter((item) => item.id !== id));
    }
  };

  // Export
  const exportCSV = () => {
    if (transaksi.length === 0) return alert("Tidak ada data untuk diekspor");

    // Buat Header CSV
    const header = ["Nama Transaksi", "Harga", "Kategori", "Tanggal"];

    // Map data transaksi menjadi baris baris CSV
    const rows = transaksi.map((t: any) => [
      t.nama,
      t.harga,
      t.kategori,
      new Date(t.created_at || Date.now()).toLocaleDateString("id-ID"),
    ]);

    // Gabungkan header dan baris dengan koma (CSV Format)
    const csvContent = [header, ...rows].map((e) => e.join(",")).join("\n");

    // Buat file download di browser
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `Laporan_Dompetku_${user ? "Pribadi" : "Anonim"}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportPDF = () => {
    if (transaksi.length === 0) return alert("Tidak ada data untuk diekspor");

    const doc = new jsPDF();

    // Tambah Judul
    doc.setFontSize(18);
    doc.text("Laporan Pengeluaran Dompetku", 14, 22);

    // Tambahkan Informasi Sub-judul
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(
      `Tipe Laporan: ${user ? "Akun Pribadi (" + user.email + ")" : "Anonim"}`,
      14,
      30,
    );
    doc.text(
      `Tanggal Cetak: ${new Date().toLocaleDateString("id-ID")}`,
      14,
      37,
    );
    doc.text(`Total Pengeluaran: Rp ${total.toLocaleString("id-ID")}`, 14, 44);

    // Buat table transaksi
    autoTable(doc, {
      startY: 50,
      head: [["No", "Nama Transaksi", "Kategori", "Harga", "Tanggal"]],
      body: transaksi.map((t: Transaksi, index: number) => [
        index + 1,
        t.nama,
        t.harga,
        t.kategori,
        `Rp ${total.toLocaleString("id-ID")}`,
        new Date(t.created_at || Date.now()).toLocaleDateString("id-ID"),
      ]),
      headStyles: { fillColor: [59, 130, 246] },
      styles: { fontSize: 10 },
    });

    // Simpan PDF
    doc.save(`Laporan_Dompetku_${user ? "Pribadi" : "Anonim"}`);
  };

  const total = transaksi.reduce((acc, curr) => acc + curr.harga, 0);

  if (isLoading) return <div className="p-10 text-center">Memuat data...</div>;

  const dataGrafik = [
    {
      name: "Makanan",
      value: transaksi
        .filter((t) => t.kategori === "Makanan")
        .reduce((acc, curr) => acc + curr.harga, 0),
      color: "#3b82f6",
    },
    {
      name: "Transport",
      value: transaksi
        .filter((t) => t.kategori === "Transport")
        .reduce((acc, curr) => acc + curr.harga, 0),
      color: "#10b981",
    },
    {
      name: "Belanja",
      value: transaksi
        .filter((t) => t.kategori === "Belanja")
        .reduce((acc, curr) => acc + curr.harga, 0),
      color: "#f59e0b",
    },
    {
      name: "Lainnya",
      value: transaksi
        .filter((t) => t.kategori === "Lainnya")
        .reduce((acc, curr) => acc + curr.harga, 0),
      color: "#6366f1",
    },
  ].filter((d) => d.value > 0);

  const logout = async () => {
    await supabase.auth.signOut();

    // Bersihkan semua state secara manual agar UI langsung berubah
    setUser(null);
    setTransaksi([]);

    // Ambil kembali data anonim (karena status sekarang sudah tidak login)
    fetchTransaksi();
  };

  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
      {/* Top Navigation / Header */}
      <nav className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <Wallet size={20} />
            </div>
            <span className="font-bold text-lg tracking-tight">Dompetku</span>
          </div>

          {user ? (
            <div className="flex items-center gap-3">
              <img
                src={user.user_metadata.avatar_url}
                className="w-8 h-8 rounded-full border"
                alt="profile"
              />
              <button
                onClick={logout}
                className="text-sm font-medium text-slate-500 hover:text-red-600 transition"
              >
                Keluar
              </button>
            </div>
          ) : (
            <button
              onClick={loginGoogle}
              className="text-sm font-semibold bg-slate-900 text-white px-4 py-2 rounded-full hover:bg-slate-800 transition"
            >
              Masuk
            </button>
          )}
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-8">
        {/* Hero Stats Card */}
        <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-[2rem] p-8 text-white shadow-xl shadow-blue-200 mb-10">
          <p className="text-blue-100 text-sm font-medium mb-1">
            Total Pengeluaran {user ? "Pribadi" : "Anonim"}
          </p>
          <h2 className="text-4xl font-bold">
            Rp {total.toLocaleString("id-ID")}
          </h2>
        </div>

        {/* Chart Section */}
        {isClient && transaksi.length > 0 && (
          <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 mb-8 flex flex-col items-center">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 w-full text-center">
              Alokasi Dana
            </h3>
            <div className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart accessibilityLayer={false}>
                  {/* accessibilityLayer={false} akan mematikan lapisan aksesibilitas bawaan yang sering bikin bug visual */}
                  <Pie
                    data={dataGrafik}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {dataGrafik.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "none",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                    }}
                    cursor={{ fill: "transparent" }}
                    // Ubah (value: number) menjadi (value: any) atau (value: number | any)
                    formatter={(value: any) =>
                      `Rp ${Number(value).toLocaleString("id-ID")}`
                    }
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Legend (Keterangan Warna) */}
            <div className="flex flex-wrap justify-center gap-4 mt-2">
              {dataGrafik.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-xs font-bold text-slate-600">
                    {item.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Input Section - Floating Style */}
        <div className="bg-white p-2 rounded-[1.5rem] shadow-sm border border-slate-100 mb-10 flex flex-col sm:flex-row gap-2">
          <input
            className="flex-[2] p-4 bg-transparent outline-none text-sm"
            placeholder="Nama transaksi..."
            value={inputNama}
            onChange={(e) => setInputNama(e.target.value)}
          />
          <div className="flex items-center border-l border-slate-100 px-2 gap-2">
            <span className="text-slate-400 text-sm pl-2">Rp</span>
            <input
              className="w-24 p-2 bg-transparent outline-none text-sm font-semibold"
              type="number"
              placeholder="0"
              value={inputHarga}
              onChange={(e) => setInputHarga(e.target.value)}
            />
          </div>

          {/* 1. Pastikan ada w-full dan relative */}
          <div className="relative w-full sm:flex-1 h-fit">
            <select
              className="w-full bg-slate-50 p-4 pr-10 rounded-xl text-xs font-bold uppercase tracking-wider outline-none cursor-pointer appearance-none border-none focus:ring-2 focus:ring-blue-100 transition"
              value={inputKategori}
              onChange={(e) => setInputKategori(e.target.value)}
            >
              <option value="Makanan">Makan</option>
              <option value="Transport">Transport</option>
              <option value="Belanja">Belanja</option>
              <option value="Lainnya">Lainnya</option>
            </select>

            {/* 2. Ikon panah ini sekarang akan terkunci di dalam kotak select */}
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
              <svg width="10" height="6" viewBox="0 0 10 6" fill="none">
                <path
                  d="M1 1L5 5L9 1"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          <button
            onClick={tambahTransaksi}
            className="bg-blue-600 text-white p-4 rounded-[1.2rem] hover:bg-blue-700 transition active:scale-95"
          >
            <PlusCircle size={20} />
          </button>
        </div>

        {/* List Section */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">
            Riwayat Terakhir
          </h3>
          {transaksi.map((item) => (
            <div
              key={item.id}
              className="group bg-white hover:bg-slate-50 p-4 rounded-2xl flex items-center justify-between transition border border-transparent hover:border-slate-200"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-500 group-hover:bg-white transition">
                  {item.kategori === "Makanan" && <Utensils size={20} />}
                  {item.kategori === "Transport" && <Car size={20} />}
                  {item.kategori === "Belanja" && <ShoppingBag size={20} />}
                  {item.kategori === "Lainnya" && <Wallet size={20} />}
                </div>
                <div>
                  <p className="font-bold text-slate-700">{item.nama}</p>
                  <p className="text-xs font-medium text-slate-400">
                    {item.kategori}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <p className="font-bold text-slate-900">
                  Rp {item.harga.toLocaleString("id-ID")}
                </p>
                <button
                  onClick={() => hapusTransaksi(item.id)}
                  className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">
          Riwayat Terakhir
        </h3>
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={exportCSV}
            className="flex-1 sm:flex-none text-[10px] font-bold text-slate-600 hover:bg-slate-100 px-3 py-2 rounded-lg transition border border-slate-200 flex items-center justify-center gap-2"
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            CSV
          </button>
          <button
            onClick={exportPDF}
            className="flex-1 sm:flex-none text-[10px] font-bold text-red-600 hover:bg-red-50 px-3 py-2 rounded-lg transition border border-red-100 flex items-center justify-center gap-2"
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            PDF
          </button>
        </div>
      </div>
    </main>
  );
}
