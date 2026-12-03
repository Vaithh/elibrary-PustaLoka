<?php
require_once 'koneksi.php';

$input  = json_decode(file_get_contents("php://input"), true) ?? $_POST;
$action = $input['action'] ?? '';

if ($action === 'tambah') {
    $judul      = trim($input['title'] ?? '');
    $penulis    = trim($input['author'] ?? '');
    $idKategori = (int)($input['categoryId'] ?? 1);
    $status     = $input['status'] ?? 'Tersedia';
    $sumberUrl  = trim($input['sumber_url'] ?? 'https://openlibrary.org');

    $stmt = $koneksi->prepare("INSERT INTO buku (judul, penulis, id_kategori, status, sumber_url) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("ssiss", $judul, $penulis, $idKategori, $status, $sumberUrl);

    if ($stmt->execute()) {
        echo json_encode(["success" => true, "id" => (int)$koneksi->insert_id]);
    } else {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Gagal menambah buku."]);
    }
    exit();
}

if ($action === 'edit') {
    $id         = (int)($input['id'] ?? 0);
    $judul      = trim($input['title'] ?? '');
    $penulis    = trim($input['author'] ?? '');
    $idKategori = (int)($input['categoryId'] ?? 1);
    $status     = $input['status'] ?? 'Tersedia';
    $sumberUrl  = trim($input['sumber_url'] ?? 'https://openlibrary.org');

    $stmt = $koneksi->prepare("UPDATE buku SET judul = ?, penulis = ?, id_kategori = ?, status = ?, sumber_url = ? WHERE id_buku = ?");
    $stmt->bind_param("ssissi", $judul, $penulis, $idKategori, $status, $sumberUrl, $id);

    if ($stmt->execute()) {
        echo json_encode(["success" => true]);
    } else {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Gagal mengubah data buku."]);
    }
    exit();
}

if ($action === 'hapus') {
    $id   = (int)($input['id'] ?? 0);
    $stmt = $koneksi->prepare("DELETE FROM buku WHERE id_buku = ?");
    $stmt->bind_param("i", $id);

    if ($stmt->execute()) {
        echo json_encode(["success" => true]);
    } else {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Gagal menghapus buku."]);
    }
    exit();
}
?>