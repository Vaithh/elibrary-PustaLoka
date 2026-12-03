<?php
require_once 'koneksi.php';

$input  = json_decode(file_get_contents("php://input"), true) ?? $_POST;
$action = $input['action'] ?? '';

if ($action === 'login') {
    $email    = trim($input['email'] ?? '');
    $password = $input['password'] ?? '';

    $stmt = $koneksi->prepare("SELECT id_user, nama, email, password, role FROM users WHERE email = ? LIMIT 1");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $user = $stmt->get_result()->fetch_assoc();

    if ($user && $user['password'] === $password) {
        echo json_encode([
            "success" => true,
            "user" => [
                "id"    => (int)$user['id_user'],
                "name"  => $user['nama'],
                "email" => $user['email'],
                "role"  => $user['role']
            ]
        ]);
    } else {
        http_response_code(401);
        echo json_encode(["success" => false, "message" => "Email atau kata sandi salah."]);
    }
    exit();
}

if ($action === 'register') {
    $nama     = trim($input['name'] ?? '');
    $email    = trim($input['email'] ?? '');
    $password = $input['password'] ?? '';

    if ($nama === '' || $email === '' || $password === '') {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Semua kolom wajib diisi."]);
        exit();
    }

    // Cek apakah email sudah terdaftar
    $cek = $koneksi->prepare("SELECT id_user FROM users WHERE email = ?");
    $cek->bind_param("s", $email);
    $cek->execute();
    if ($cek->get_result()->num_rows > 0) {
        http_response_code(409);
        echo json_encode(["success" => false, "message" => "Email sudah digunakan."]);
        exit();
    }

    $stmt = $koneksi->prepare("INSERT INTO users (nama, email, password, role) VALUES (?, ?, ?, 'member')");
    $stmt->bind_param("sss", $nama, $email, $password);

    if ($stmt->execute()) {
        echo json_encode([
            "success" => true,
            "user" => [
                "id"    => (int)$koneksi->insert_id,
                "name"  => $nama,
                "email" => $email,
                "role"  => "member"
            ]
        ]);
    } else {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Gagal mendaftarkan akun."]);
    }
    exit();
}

http_response_code(400);
echo json_encode(["success" => false, "message" => "Aksi tidak valid."]);
?>