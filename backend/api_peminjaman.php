<?php
require_once 'koneksi.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $userId = isset($_GET['userId']) ? (int)$_GET['userId'] : 0;

    $sql = "SELECT p.id_peminjaman AS id, p.id_user AS userId, u.nama AS userName,
                   p.id_buku AS bookId, b.judul AS bookTitle,
                   p.tanggal_pinjam AS borrowDate, p.tenggat_kembali AS dueDate,
                   p.tanggal_kembali AS returnDate, p.status
            FROM peminjaman p
            JOIN users u ON p.id_user = u.id_user
            JOIN buku b ON p.id_buku = b.id_buku";

    if ($userId > 0) {
        $sql .= " WHERE p.id_user = ? ORDER BY p.id_peminjaman DESC";
        $stmt = $koneksi->prepare($sql);
        $stmt->bind_param("i", $userId);
        $stmt->execute();
        $hasil = $stmt->get_result();
    } else {
        $sql .= " ORDER BY p.id_peminjaman DESC";
        $hasil = $koneksi->query($sql);
    }

    $data = [];
    while ($row = $hasil->fetch_assoc()) {
        $row['id']     = (int)$row['id'];
        $row['userId'] = (int)$row['userId'];
        $row['bookId'] = (int)$row['bookId'];
        $data[] = $row;
    }

    echo json_encode($data);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input  = json_decode(file_get_contents("php://input"), true) ?? $_POST;
    $action = $input['action'] ?? '';

    if ($action === 'pinjam') {
        $userId = (int)($input['userId'] ?? 0);
        $bookId = (int)($input['bookId'] ?? 0);

        $stmt = $koneksi->prepare("INSERT INTO peminjaman (id_user, id_buku, tanggal_pinjam, tenggat_kembali, status) VALUES (?, ?, NOW(), DATE_ADD(NOW(), INTERVAL 7 DAY), 'dipinjam')");
        $stmt->bind_param("ii", $userId, $bookId);

        if ($stmt->execute()) {
            $koneksi->query("UPDATE buku SET status = 'Dipinjam' WHERE id_buku = $bookId");
            echo json_encode(["success" => true, "message" => "Buku berhasil dipinjam."]);
        } else {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Gagal memproses peminjaman."]);
        }
        exit();
    }

    if ($action === 'kembalikan') {
        $idPeminjaman = (int)($input['id'] ?? 0);
        $bookId       = (int)($input['bookId'] ?? 0);

        $stmt = $koneksi->prepare("UPDATE peminjaman SET tanggal_kembali = NOW(), status = 'dikembalikan' WHERE id_peminjaman = ?");
        $stmt->bind_param("i", $idPeminjaman);

        if ($stmt->execute()) {
            if ($bookId > 0) {
                $koneksi->query("UPDATE buku SET status = 'Tersedia' WHERE id_buku = $bookId");
            }
            echo json_encode(["success" => true, "message" => "Buku berhasil dikembalikan."]);
        } else {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Gagal memperbarui status pengembalian."]);
        }
        exit();
    }
}
?>