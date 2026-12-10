<?php
require_once 'db.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    verifyAdminToken();
    try {
        $stmt = $db->query("SELECT id, action, detail, type, created_at FROM activity_log ORDER BY id DESC LIMIT 20");
        $rows = $stmt->fetchAll();
        echo json_encode($rows);
    } catch (Exception $e) {
        error_log("Activities fetch error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode(["message" => "Failed to fetch activities."]);
    }
} else {
    http_response_code(405);
    echo json_encode(["message" => "Method not allowed."]);
}
