// Jalankan dari folder root repositori portal:
// node apply-integration.mjs
import fs from "node:fs";

const file = "index.html";
if (!fs.existsSync(file)) throw new Error("index.html tidak dijumpai. Jalankan skrip di root repositori.");

let html = fs.readFileSync(file, "utf8");
const oldNav = '<nav id="nav"><a href="#utama">Utama</a><a href="#kategori">Kategori</a><a href="#dokumen">Dokumen</a><a href="#makluman">Makluman</a><a href="#hubungi">Hubungi</a></nav>';
const newNav = '<nav id="nav"><a href="#utama">Utama</a><a href="#kategori">Kategori</a><a href="#dokumen">Dokumen</a><a href="/permohonan.html">Permohonan Pentadbiran</a><a href="#makluman">Makluman</a><a href="#hubungi">Hubungi</a></nav>';

if (html.includes('href="/permohonan.html"')) {
  console.log("Menu Permohonan Pentadbiran sudah wujud. Tiada perubahan diperlukan.");
} else if (html.includes(oldNav)) {
  html = html.replace(oldNav, newNav);
  fs.writeFileSync(file, html, "utf8");
  console.log("Menu Permohonan Pentadbiran berjaya dimasukkan ke index.html.");
} else {
  throw new Error("Baris navigasi asal tidak sepadan. Tiada fail diubah; sila semak tag <nav id=\"nav\"> dalam index.html.");
}
