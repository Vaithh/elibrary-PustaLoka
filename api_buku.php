<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

$koneksi = new mysqli("localhost", "root", "", "PustaLoka_db");
$koneksi->set_charset("utf8mb4");

$sql = "SELECT b.id_buku AS id, b.judul, b.penulis, k.id_kategori, k.nama_kategori AS kategori, b.status, b.sumber_url
        FROM buku b
        JOIN kategori k ON b.id_kategori = k.id_kategori
        ORDER BY k.id_kategori ASC, b.id_buku ASC";

$hasil = $koneksi->query($sql);
$data = [];
while ($row = $hasil->fetch_assoc()) {
    $data[] = $row;
}

echo json_encode($data);
?>