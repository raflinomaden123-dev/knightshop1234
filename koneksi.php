<?php
$host = getenv('KNIGHTSHOP_DB_HOST') ?: '127.0.0.1';
$user = getenv('KNIGHTSHOP_DB_USER') ?: 'root';
$pass = getenv('KNIGHTSHOP_DB_PASSWORD');
$pass = $pass === false ? '' : $pass;
$db = getenv('KNIGHTSHOP_DB_NAME') ?: 'knightshop';

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
$koneksi = mysqli_connect($host, $user, $pass, $db);

if (!$koneksi) {
    error_log("KnightShop MySQL connection failed: " . mysqli_connect_error());
    http_response_code(500);
    die("Koneksi MySQL gagal. Periksa konfigurasi dan pastikan layanan MySQL berjalan.");
}

mysqli_set_charset($koneksi, "utf8mb4");
?>