import Link from "next/link";
import Form from "next/form";
import { PenyediaKeranjang, TombolPesan, PanelPesanan } from "./keranjang";
import { getSql, siapkanTabel } from "../lib/db";
import { NAMA, NIM, TOKO } from "../lib/identitas";
import { KATEGORI } from "../lib/kategori";
import { Foto } from "./foto";
import { tambahProduk } from "./actions";

export const dynamic = "force-dynamic";

const rupiah = (n) => "Rp " + n.toLocaleString("id-ID");

export default async function Home({ searchParams }) {
  const params = await searchParams;
  const pilih = Object.hasOwn(KATEGORI, params?.kategori ?? "") ? params.kategori : null;
  const cari = String(params?.cari ?? "").trim().toLowerCase();

  let semua = [];
  let galat = false;
  let pesanan = [];
  try {
    const sql = getSql();
    await siapkanTabel(sql);
    semua = await sql`SELECT id, nama, harga, kategori, gambar FROM produk ORDER BY id DESC`;
    pesanan = await sql`SELECT id, metode, total FROM pesanan ORDER BY id DESC LIMIT 5`;
  } catch (e) {
    console.error(e);
    galat = true;
  }
  const produk = semua.filter(
    (p) => (!pilih || p.kategori === pilih) && p.nama.toLowerCase().includes(cari)
  );

  const termurah = semua.length ? Math.min(...semua.map((p) => p.harga)) : 0;
  const foto = (p, kelas) =>
    p.gambar ? (
      <img className={kelas} src={p.gambar} alt={p.nama} referrerPolicy="no-referrer" />
    ) : (
      <Foto kelas={kelas} src={`/gambar/${p.kategori.toLowerCase()}.jpg`} ikon={KATEGORI[p.kategori] ?? "🍽️"} />
    );

  return (
    <PenyediaKeranjang>
    <div className="app">
      <aside>
        <div className="logo">🍲 {TOKO}</div>
        <nav>
          <a href="/">🏠 Beranda</a>
          <a href="#tambah">➕ Tambah Produk</a>
          <a href="#menu">📋 Daftar Menu</a>
          <a href="#keranjang">🛒 Pesanan</a>
          <a href="/health">💚 Status /health</a>
        </nav>
        <div className="identitas">
          <small>Dibuat oleh</small>
          <strong>{NAMA}</strong>
          <span>NIM {NIM}</span>
        </div>
      </aside>

      <main>
        <header>
          <div>
            <h1>Halo, selamat datang!</h1>
            <p>Pesan menu favoritmu hari ini</p>
          </div>
          <Form className="cari" action="/">
            <input name="cari" defaultValue={cari} placeholder="Cari menu..." aria-label="Cari menu" />
            <button type="submit">Cari</button>
          </Form>
        </header>

        <div className="banner">
          <h2>Masakan rumahan, rasa juara</h2>
          <p>{semua.length} produk tersimpan di katalog</p>
          <a href="#menu">Lihat menu →</a>
          <Foto kelas="bannerfoto" src="/gambar/banner.jpg" ikon="🍜" />
        </div>

        <h3>Kategori</h3>
                <div className="kategori">
          <Link href="/" className={pilih ? "" : "aktif"}><Foto kelas="kat" src="/gambar/semua.jpg" ikon="🍽️" />Semua</Link>
          {Object.entries(KATEGORI).map(([k, ikon]) => (
            <Link key={k} href={`/?kategori=${k}`} className={pilih === k ? "aktif" : ""}><Foto kelas="kat" src={`/gambar/${k.toLowerCase()}.jpg`} ikon={ikon} />{k}</Link>
          ))}
        </div>

        <h3 id="menu">Daftar Menu</h3>
        {galat ? (
          <p>Database belum dapat dihubungi.</p>
        ) : produk.length === 0 ? (
          <p>Belum ada produk.</p>
        ) : (
          <div className="grid">
            {produk.map((p) => (
              <article key={p.id}>
                {foto(p, "gambar")}
                <small>{p.kategori}</small>
                <h4>{p.nama}</h4>
                <strong>{rupiah(p.harga)}</strong>
                <TombolPesan produk={p} />
              </article>
            ))}
          </div>
        )}
      </main>

      <div className="kanan">
        <div className="ringkasan">
          <div><small>Total menu</small><strong>{semua.length}</strong></div>
          <div><small>Harga mulai</small><strong>{rupiah(termurah)}</strong></div>
        </div>

      <PanelPesanan />

      <section className="panel" id="tambah">
        <h3>Tambah Produk</h3>
        <form action={tambahProduk}>
          <label>Nama produk<input name="nama" maxLength={100} required /></label>
          <label>Harga (Rp)<input name="harga" type="number" min={1} max={1000000000} step={1} required /></label>
          <label>Kategori
            <select name="kategori">
              {Object.keys(KATEGORI).map((k) => <option key={k}>{k}</option>)}
            </select>
          </label>
          <label>Link gambar (opsional)<input name="gambar" type="url" pattern="https://.*" maxLength={1000} placeholder="https://..." /></label>
          <button type="submit">Simpan</button>
        </form>
      </section>

        <section className="panel">
          <h3>Riwayat Pesanan</h3>
          {pesanan.length === 0 && <p>Belum ada pesanan.</p>}
          {pesanan.map((o) => (
            <p className="total" key={o.id}>
              <span>#{o.id} · {o.metode}</span>
              <strong>{rupiah(Number(o.total))}</strong>
            </p>
          ))}
        </section>

        <section className="panel">
          <h3>Baru Ditambahkan</h3>
          {semua.length === 0 && <p>Belum ada produk.</p>}
          {semua.slice(0, 3).map((p) => (
            <div className="baris" key={p.id}>
              {foto(p, "mini")}
              <div><b>{p.nama}</b><small>{p.kategori}</small></div>
              <strong>{rupiah(p.harga)}</strong>
            </div>
          ))}
        </section>
      </div>
    </div>
    </PenyediaKeranjang>
  );
}
