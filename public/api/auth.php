<?php
require_once 'db.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = isset($_GET['action']) ? $_GET['action'] : '';

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        $input = [];
    }

    if ($action === 'login') {
        $email = isset($input['email']) ? trim($input['email']) : '';
        $password = isset($input['password']) ? trim($input['password']) : '';

        if (empty($email) || empty($password) || strlen($email) > 180 || strlen($password) > 256) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Please enter valid username and password."]);
            exit();
        }

        $clientIp = getClientIp();
        $acctRateKey = 'login:' . $clientIp . ':' . strtolower($email);
        $ipRateKey = 'login_ip:' . $clientIp;
        checkRateLimit($acctRateKey, 5, 900);
        checkRateLimit($ipRateKey, 20, 900);

        try {
            $stmt = $db->prepare("SELECT id, email, password, name, role, avatar FROM admin_users WHERE email = ? LIMIT 1");
            $stmt->execute([$email]);
            $user = $stmt->fetch();

            $valid = false;
            if ($user && !empty($user['password'])) {
                if (password_verify($password, $user['password'])) {
                    $valid = true;
                    if (password_needs_rehash($user['password'], PASSWORD_DEFAULT)) {
                        $newHash = password_hash($password, PASSWORD_DEFAULT);
                        $db->prepare("UPDATE admin_users SET password = ? WHERE id = ?")->execute([$newHash, $user['id']]);
                    }
                } elseif (strlen($user['password']) < 60 && strpos($user['password'], '$2y$') !== 0 && hash_equals($user['password'], $password)) {
                    // One-time auto-upgrade for legacy manually seeded DB passwords
                    $valid = true;
                    $newHash = password_hash($password, PASSWORD_DEFAULT);
                    $db->prepare("UPDATE admin_users SET password = ? WHERE id = ?")->execute([$newHash, $user['id']]);
                }
            }

            if ($valid) {
                clearRateLimit($acctRateKey);
                // Purge expired tokens cleanly
                try {
                    $db->exec("DELETE FROM admin_tokens WHERE expires_at <= NOW()");
                } catch (Exception $cleanupEx) {
                    // Ignore
                }

                $token = bin2hex(random_bytes(32));
                $expires_at = date('Y-m-d H:i:s', strtotime('+24 hours'));

                $stmt = $db->prepare("INSERT INTO admin_tokens (token, email, expires_at) VALUES (?, ?, ?)");
                $stmt->execute([$token, $user['email'], $expires_at]);

                if (function_exists('logActivity')) {
                    logActivity("Admin Login", "Authenticated session started for " . $user['email'], "security");
                }

                echo json_encode([
                    "success" => true,
                    "token" => $token,
                    "user" => [
                        "name" => $user['name'],
                        "role" => $user['role'],
                        "email" => $user['email'],
                        "avatar" => $user['avatar']
                    ]
                ]);
            } else {
                recordRateLimitHit($acctRateKey, 900);
                recordRateLimitHit($ipRateKey, 900);
                http_response_code(401);
                echo json_encode(["success" => false, "message" => "Incorrect username or password."]);
            }
        } catch (Exception $e) {
            error_log("Auth login error: " . $e->getMessage());
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Authentication service failed."]);
        }
        exit();
    } elseif ($action === 'logout') {
        $token = extractAdminToken();
        if ($token && preg_match('/^[a-f0-9]{64}$/i', $token)) {
            try {
                $db->prepare("DELETE FROM admin_tokens WHERE token = ?")->execute([$token]);
            } catch (Exception $e) {
                // Ignore
            }
        }
        echo json_encode(["success" => true]);
        exit();
    } elseif ($action === 'change_password') {
        $email = verifyAdminToken();
        $currentPassword = isset($input['currentPassword']) ? (string)$input['currentPassword'] : '';
        $newPassword = isset($input['newPassword']) ? (string)$input['newPassword'] : '';

        if (strlen($newPassword) < 10) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "New password must be at least 10 characters long."]);
            exit();
        }

        try {
            $stmt = $db->prepare("SELECT id, password FROM admin_users WHERE email = ? LIMIT 1");
            $stmt->execute([$email]);
            $user = $stmt->fetch();

            if (!$user || !password_verify($currentPassword, $user['password'])) {
                http_response_code(401);
                echo json_encode(["success" => false, "message" => "Current password is incorrect."]);
                exit();
            }

            $newHash = password_hash($newPassword, PASSWORD_DEFAULT);
            $db->prepare("UPDATE admin_users SET password = ? WHERE id = ?")->execute([$newHash, $user['id']]);
            // Revoke all older sessions for safety except current token
            $currentToken = extractAdminToken();
            $db->prepare("DELETE FROM admin_tokens WHERE email = ? AND token <> ?")->execute([$email, $currentToken]);

            if (function_exists('logActivity')) {
                logActivity("Password Updated", "Updated admin credentials for " . $email, "security");
            }

            echo json_encode(["success" => true, "message" => "Password updated successfully."]);
        } catch (Exception $e) {
            error_log("Change password error: " . $e->getMessage());
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Failed to update password."]);
        }
        exit();
    }
} elseif ($method === 'GET') {
    if ($action === 'verify') {
        $email = verifyAdminToken();
        try {
            $stmt = $db->prepare("SELECT id, email, name, role, avatar FROM admin_users WHERE email = ? LIMIT 1");
            $stmt->execute([$email]);
            $user = $stmt->fetch();

            if ($user) {
                echo json_encode([
                    "success" => true,
                    "user" => [
                        "name" => $user['name'],
                        "role" => $user['role'],
                        "email" => $user['email'],
                        "avatar" => $user['avatar']
                    ]
                ]);
            } else {
                http_response_code(404);
                echo json_encode(["success" => false, "message" => "User profile not found."]);
            }
        } catch (Exception $e) {
            error_log("Auth verify error: " . $e->getMessage());
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Verification error."]);
        }
        exit();
    }
}

http_response_code(400);
echo json_encode(["success" => false, "message" => "Invalid auth request."]);
