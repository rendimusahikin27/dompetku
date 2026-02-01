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
import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";

export default function Home() {
  const [transaksi, setTransaksi] = useState<
    { id: number; nama: string; harga: number; kategory: string }[]
  >([]);
  const [inputNama, setInputNama] = useState("");
  const [inputHarga, setInputHarga] = useState("");
  const [inputKategori, setInputKategori] = useState("Lainnya");
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const checkUser = async () => {
      // Panggil fungsi supabase dengan benar menggunakan await
      const { data, error } = await supabase.auth.getUser();

      if (data?.user) {
        setUser(data.user);
        fetchTransaksi(data.user.id);
      } else {
        setUser(null);
        fetchTransaksi();
      }
    };

    checkUser();
    setIsLoading(false);
  })

  async function fetchTransaksi(userId?: string) {
    let query = supabase.from("transaksi").select("*");

    if (userId) {
      // Jika login, ambil data milik user TERSEBUT atau data anonim
      query = query.or(`user_id.eq.${userId},user_id.is.null`);
    } else {
      // Jika tidak login, hanya ambil data yang user_idnya null (anonim)
      query = query.is("user_id", null);
    }

    const { data } = await query.order("created_at", { ascending: false });

    if (data) setTransaksi(data);
  }

  const loginGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      }
    })
  }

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

  const total = transaksi.reduce((acc, curr) => acc + curr.harga, 0);

  if (isLoading) return <div className="p-10 text-center">Memuat data...</div>;

  return (
    <main className="min-h-screen bg-gray-50 p-6 md:p-12">
      {/* Letakkan di bagian paling atas di dalam main */}
      <div className="flex justify-between items-center mb-6">
        <p className="text-sm text-gray-500">
          Mode:{" "}
          <span className="font-bold text-blue-600">
            {user ? "Personal" : "Anonim"}
          </span>
        </p>
        {user ? (
          <button
            onClick={() => supabase.auth.signOut()}
            className="text-sm bg-gray-200 px-3 py-1 rounded-lg"
          >
            Logout
          </button>
        ) : (
          <button
            onClick={() =>
              supabase.auth.signInWithOAuth({ provider: "google" })
            }
            className="text-sm bg-blue-100 text-blue-600 px-3 py-1 rounded-lg"
          >
            Login
          </button>
        )}
      </div>

      <div className="max-w-xl mx-auto">
        {/* Header Card */}
        <div className="bg-blue-600 text-white p-6 rounded-2xl shadow-lg mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Wallet size={24} />
            <h1 className="text-xl font-medium">Total Pengeluaran</h1>
          </div>
          <p className="text-4xl font-bold">
            Rp {total.toLocaleString("id-ID")}
          </p>
        </div>

        {/* Input Form Card */}
        <div className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-gray-100 mb-8">
          <div className="flex flex-col gap-3">
            <input
              className="p-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Sedang belanja apa?"
              value={inputNama}
              onChange={(e) => setInputNama(e.target.value)}
            />
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                className="flex-1 p-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-blue-500 outline-none"
                type="number"
                placeholder="Harga..."
                value={inputHarga}
                onChange={(e) => setInputHarga(e.target.value)}
              />
              <select
                className="p-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-blue-500 outline-none"
                value={inputKategori}
                onChange={(e) => setInputKategori(e.target.value)}
              >
                <option value="Makanan">Makanan</option>
                <option value="Transport">Transport</option>
                <option value="Belanja">Belanja</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
            <button
              onClick={tambahTransaksi}
              className="flex items-center justify-center gap-2 bg-blue-600 text-white p-3 rounded-xl font-semibold hover:bg-blue-700 transition"
            >
              <PlusCircle size={20} />
            </button>
          </div>
        </div>

        {/* List Transaksi */}
        <div className="space-y-4">
          <h2 className="text-gray-500 font-medium px-2">Riwayat Transaksi</h2>

          {transaksi.length === 0 && (
            <p className="text-center text-gray-400 py-10">
              Belum ada catatan hari ini
            </p>
          )}

          {transaksi.map((item) => (
            <div
              key={item.id}
              className="bg-white p-4 rounded-2xl flex items-center justify-between shadow-sm border border-gray-50 group"
            >

              <div className={`absolute left-0 top-0 bottom-0 w-1 ${item.user_id ? 'bg-green-500' : 'bg-gray-300'}`}></div>

              <div className="flex items-center gap-4">
                <div className={`p-3 ${item.user_id ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'}`}>
                  {item.kategori === "Makanan" && <Utensils size={18} />}
                  {item.kategori === "Transport" && <Car size={18} />}
                  {item.kategori === "Belanja" && <ShoppingBag size={18} />}
                  {item.kategori === "Lainnya" && <Wallet size={18} />}
                </div>
                <div>
                  <p className="font-semibold text-gray-800">{item.nama}</p>
                  {/* Label Kecil */}
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border ${item.user_id ? 'border-green-200 text-green-600 bg-green-50' : 'border-gray-200 text-gray-400 bg-gray-50'}`}>
                    {item.user_id ? 'Personal' : 'Anonim'}
                  </span>
                  <p className="text-xs text-gray-400">{item.kategori}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <p className="font-bold text-red-500">
                  - {item.harga.toLocaleString("id-ID")}
                </p>
                {/* Tombol hapus hanya muncul jika itu data miliknya atau jika data itu anonim (opsional) */}
                {(user?.id == item.user_id || !item.user_id) && (
                <button
                  onClick={() => hapusTransaksi(item.id)}
                  className="text-gray-300 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
