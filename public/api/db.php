<?php
// Prevent PHP warnings/errors from outputting HTML or leaking server paths
ini_set('display_errors', 0);
error_reporting(E_ALL);

// Fallback for getallheaders() if running on Nginx/FPM/FastCGI
if (!function_exists('getallheaders')) {
    function getallheaders() {
        $headers = [];
        foreach ($_SERVER as $name => $value) {
            if (substr($name, 0, 5) == 'HTTP_') {
                $headers[str_replace(' ', '-', ucwords(strtolower(str_replace('_', ' ', substr($name, 5)))))] = $value;
            }
        }
        return $headers;
    }
}

if (!defined('JERUSH_MEDIA_RESPONDER')) {
    // Strict Origin Allowlist (replaces unsafe Access-Control-Allow-Origin: *)
    $allowedOrigins = [
        'https://www.jerushdentoface.com',
        'https://jerushdentoface.com',
        'https://dev.jerushdentoface.com',
    ];
    $requestHost = $_SERVER['HTTP_HOST'] ?? '';
    if (preg_match('/^(localhost|127\.0\.0\.1)(:\d+)?$/i', $requestHost)) {
        $allowedOrigins[] = 'http://localhost:3000';
        $allowedOrigins[] = 'http://localhost:5173';
        $allowedOrigins[] = 'http://127.0.0.1:3000';
        $allowedOrigins[] = 'http://127.0.0.1:5173';
    }
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin && in_array($origin, $allowedOrigins, true)) {
        header("Access-Control-Allow-Origin: " . $origin);
        header("Vary: Origin");
    }

    header("Content-Type: application/json; charset=UTF-8");
    header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
    header("Access-Control-Max-Age: 3600");
    header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, X-Admin-Token, Cache-Control, Pragma");
    header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");
    header("Pragma: no-cache");
    header("Expires: 0");
    header("X-LiteSpeed-Cache-Control: no-cache");
    header("X-Content-Type-Options: nosniff");
    header("X-Frame-Options: DENY");
    header("X-Robots-Tag: noindex, nofollow");

    // Respond to OPTIONS preflight requests immediately
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
        http_response_code(200);
        exit();
    }
}

// Load optional external DB/config credentials stored safely outside webroot
foreach ([dirname(__DIR__, 2) . '/jerush-config.php', dirname(__DIR__, 3) . '/jerush-config.php'] as $externalConfig) {
    if (is_file($externalConfig) && is_readable($externalConfig)) {
        require_once $externalConfig;
        break;
    }
}

// Database Connection Parameters (Configurable via external config, Env Vars, or Hostinger defaults)
defined('DB_HOST') or define('DB_HOST', getenv('DB_HOST') ?: 'localhost');
defined('DB_NAME') or define('DB_NAME', getenv('DB_NAME') ?: 'u845778900_jerush_dental');
defined('DB_USER') or define('DB_USER', getenv('DB_USER') ?: 'u845778900_jerush');
defined('DB_PASS') or define('DB_PASS', getenv('DB_PASS') !== false ? getenv('DB_PASS') : 'Jerush@123');

function getDB() {
    static $db = null;
    if ($db === null) {
        try {
            $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4";
            $options = [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ];
            $db = new PDO($dsn, DB_USER, DB_PASS, $options);
        } catch (PDOException $e) {
            error_log("Database connection failure: " . $e->getMessage());
            http_response_code(500);
            echo json_encode([
                "success" => false,
                "message" => "Service temporarily unavailable."
            ]);
            exit();
        }
    }
    return $db;
}

function getClientIp() {
    $ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    if (!empty($_SERVER['HTTP_CF_CONNECTING_IP']) && filter_var($_SERVER['HTTP_CF_CONNECTING_IP'], FILTER_VALIDATE_IP)) {
        $ip = $_SERVER['HTTP_CF_CONNECTING_IP'];
    }
    return $ip;
}

function ensureRateLimitTable($db) {
    static $ready = false;
    if ($ready) return;
    $db->exec("
        CREATE TABLE IF NOT EXISTS `api_rate_limits` (
          `rate_key` VARCHAR(128) PRIMARY KEY,
          `attempts` INT NOT NULL DEFAULT 1,
          `window_start` INT NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ");
    $ready = true;
}

function checkRateLimit($key, $maxAttempts = 5, $windowSeconds = 900) {
    try {
        $db = getDB();
        ensureRateLimitTable($db);
        $hashedKey = hash('sha256', $key);
        $now = time();
        $stmt = $db->prepare("SELECT attempts, window_start FROM `api_rate_limits` WHERE `rate_key` = ? LIMIT 1");
        $stmt->execute([$hashedKey]);
        $row = $stmt->fetch();
        if ($row && ($now - intval($row['window_start'])) < $windowSeconds && intval($row['attempts']) >= $maxAttempts) {
            $retryAfter = max(1, $windowSeconds - ($now - intval($row['window_start'])));
            header("Retry-After: " . $retryAfter);
            http_response_code(429);
            echo json_encode([
                "success" => false,
                "message" => "Too many attempts. Please try again in a few minutes."
            ]);
            exit();
        }
    } catch (Exception $e) {
        error_log("Rate limit check error: " . $e->getMessage());
    }
}

function recordRateLimitHit($key, $windowSeconds = 900) {
    try {
        $db = getDB();
        ensureRateLimitTable($db);
        $hashedKey = hash('sha256', $key);
        $now = time();
        $stmt = $db->prepare("SELECT attempts, window_start FROM `api_rate_limits` WHERE `rate_key` = ? LIMIT 1");
        $stmt->execute([$hashedKey]);
        $row = $stmt->fetch();
        if (!$row || ($now - intval($row['window_start'])) >= $windowSeconds) {
            $up = $db->prepare("REPLACE INTO `api_rate_limits` (`rate_key`, `attempts`, `window_start`) VALUES (?, 1, ?)");
            $up->execute([$hashedKey, $now]);
        } else {
            $up = $db->prepare("UPDATE `api_rate_limits` SET `attempts` = `attempts` + 1 WHERE `rate_key` = ?");
            $up->execute([$hashedKey]);
        }
        $db->prepare("DELETE FROM `api_rate_limits` WHERE `window_start` < ?")->execute([$now - max(3600, $windowSeconds)]);
    } catch (Exception $e) {
        error_log("Rate limit record error: " . $e->getMessage());
    }
}

function clearRateLimit($key) {
    try {
        $db = getDB();
        ensureRateLimitTable($db);
        $hashedKey = hash('sha256', $key);
        $db->prepare("DELETE FROM `api_rate_limits` WHERE `rate_key` = ?")->execute([$hashedKey]);
    } catch (Exception $e) {
        // Ignore cleanup errors
    }
}

/**
 * Strictly validate uploaded raw binary bytes as a real raster image (WebP/PNG/JPEG/GIF).
 * Returns ['ext' => ..., 'mime' => ...] or null if invalid / unsafe / oversized.
 */
function detectSafeImageFormatFromBytes($bytes, $maxBytes = 10485760) {
    if (empty($bytes) || !is_string($bytes)) {
        return null;
    }
    $len = strlen($bytes);
    if ($len < 12 || $len > $maxBytes) {
        return null;
    }

    $detected = null;
    if (substr($bytes, 0, 4) === 'RIFF' && substr($bytes, 8, 4) === 'WEBP') {
        $detected = ['ext' => 'webp', 'mime' => 'image/webp'];
    } elseif (substr($bytes, 0, 8) === "\x89PNG\r\n\x1a\n") {
        $detected = ['ext' => 'png', 'mime' => 'image/png'];
    } elseif (substr($bytes, 0, 3) === "\xFF\xD8\xFF") {
        $detected = ['ext' => 'jpg', 'mime' => 'image/jpeg'];
    } elseif (substr($bytes, 0, 6) === 'GIF87a' || substr($bytes, 0, 6) === 'GIF89a') {
        $detected = ['ext' => 'gif', 'mime' => 'image/gif'];
    }

    if (!$detected) {
        return null;
    }

    if (function_exists('getimagesizefromstring')) {
        $info = @getimagesizefromstring($bytes);
        if (!is_array($info) || empty($info[0]) || empty($info[1]) || empty($info['mime'])) {
            return null;
        }
        $allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
        if (!in_array(strtolower($info['mime']), $allowedMimes, true)) {
            return null;
        }
    }

    return $detected;
}

/**
 * Drop a restrictive .htaccess inside /uploads/ on first write so PHP/scripts can never execute there.
 */
function ensureUploadsSecurityHtaccess($baseUploadDir) {
    if (empty($baseUploadDir) || !is_dir($baseUploadDir)) {
        return;
    }
    $htaccessPath = rtrim($baseUploadDir, '/\\') . '/.htaccess';
    if (is_file($htaccessPath)) {
        return;
    }
    $rules = "Options -Indexes -ExecCGI\n"
        . "<IfModule mod_php.c>\n  php_flag engine off\n</IfModule>\n"
        . "<IfModule mod_php7.c>\n  php_flag engine off\n</IfModule>\n"
        . "<IfModule mod_php8.c>\n  php_flag engine off\n</IfModule>\n"
        . "<FilesMatch \"\\.(php|phtml|php[0-9]|phar|pl|py|jsp|asp|aspx|sh|cgi|html|htm|xhtml|svg|js|mjs|exe)$\">\n"
        . "  <IfModule mod_authz_core.c>\n    Require all denied\n  </IfModule>\n"
        . "  <IfModule !mod_authz_core.c>\n    Order allow,deny\n    Deny from all\n  </IfModule>\n"
        . "</FilesMatch>\n";
    @file_put_contents($htaccessPath, $rules);
}

// Helper to extract bearer or custom admin token case-insensitively
function extractAdminToken() {
    $headers = function_exists('getallheaders') ? getallheaders() : [];
    $lowerHeaders = is_array($headers) ? array_change_key_case($headers, CASE_LOWER) : [];

    if (isset($lowerHeaders['authorization'])) {
        if (preg_match('/Bearer\s+(.*)$/i', $lowerHeaders['authorization'], $matches)) {
            return trim($matches[1]);
        }
    }
    if (isset($lowerHeaders['x-admin-token'])) {
        return trim($lowerHeaders['x-admin-token']);
    }
    if (!empty($_SERVER['HTTP_AUTHORIZATION'])) {
        if (preg_match('/Bearer\s+(.*)$/i', $_SERVER['HTTP_AUTHORIZATION'], $matches)) {
            return trim($matches[1]);
        }
    }
    if (!empty($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        if (preg_match('/Bearer\s+(.*)$/i', $_SERVER['REDIRECT_HTTP_AUTHORIZATION'], $matches)) {
            return trim($matches[1]);
        }
    }
    if (!empty($_SERVER['HTTP_X_ADMIN_TOKEN'])) {
        return trim($_SERVER['HTTP_X_ADMIN_TOKEN']);
    }
    return null;
}

// Non-terminating admin token check (safe for GET endpoints with optional admin privileges)
function isAdminAuthenticated() {
    $token = extractAdminToken();
    if (!$token || !preg_match('/^[a-f0-9]{64}$/i', $token)) {
        return false;
    }

    try {
        $db = getDB();
        $stmt = $db->prepare("SELECT token FROM admin_tokens WHERE token = ? AND expires_at > NOW() LIMIT 1");
        $stmt->execute([$token]);
        return (bool)$stmt->fetch();
    } catch (Exception $e) {
        return false;
    }
}

// Strict helper to authenticate admin token via DB-issued cryptographic session
function verifyAdminToken() {
    $token = extractAdminToken();

    if (!$token || !preg_match('/^[a-f0-9]{64}$/i', $token)) {
        http_response_code(401);
        echo json_encode(["success" => false, "message" => "Unauthorized: valid session token required."]);
        exit();
    }

    $db = getDB();
    try {
        $stmt = $db->prepare("SELECT email FROM admin_tokens WHERE token = ? AND expires_at > NOW() LIMIT 1");
        $stmt->execute([$token]);
        $tokenData = $stmt->fetch();

        if (!$tokenData) {
            http_response_code(401);
            echo json_encode(["success" => false, "message" => "Invalid or expired session token."]);
            exit();
        }

        return $tokenData['email'];
    } catch (Exception $e) {
        error_log("Session verification failure: " . $e->getMessage());
        http_response_code(401);
        echo json_encode(["success" => false, "message" => "Session verification failed."]);
        exit();
    }
}

function logActivity($action, $detail, $type) {
    try {
        $db = getDB();
        $stmt = $db->prepare("INSERT INTO activity_log (action, detail, type) VALUES (?, ?, ?)");
        $stmt->execute([$action, $detail, $type]);
    } catch (Exception $e) {
        // Fail silently
    }
}

/**
 * Resolve persistent upload backup directory 1 level above webroot (survives full public_html deploys).
 * Returns directory path or null if open_basedir restricts parent access.
 */
function getPersistentUploadBackupBaseDir() {
    $candidates = [];
    if (!empty($_SERVER['DOCUMENT_ROOT'])) {
        $docParent = dirname(rtrim($_SERVER['DOCUMENT_ROOT'], '/\\'));
        if ($docParent && $docParent !== '/' && $docParent !== '\\') {
            $candidates[] = rtrim($docParent, '/\\') . '/jerush_uploads_backup';
        }
    }
    $apiParent = dirname(__DIR__, 2);
    if ($apiParent && $apiParent !== '/' && $apiParent !== '\\') {
        $candidates[] = rtrim($apiParent, '/\\') . '/jerush_uploads_backup';
    }

    foreach (array_unique($candidates) as $dir) {
        if (@is_dir($dir) && @is_writable($dir)) {
            return $dir;
        }
        $parent = dirname($dir);
        if (@is_dir($parent) && @is_writable($parent)) {
            if (@mkdir($dir, 0755, true) || @is_dir($dir)) {
                ensureUploadsSecurityHtaccess($dir);
                return $dir;
            }
        }
    }
    return null;
}

/**
 * Mirror newly uploaded binary files into persistent backup outside webroot.
 */
function mirrorUploadFileToBackup($subFolder, $filename, $bytes) {
    if (empty($bytes) || empty($filename)) return;
    $safeSub = preg_replace('/[^a-zA-Z0-9_\-]/', '', (string)$subFolder);
    $safeName = basename((string)$filename);
    if (!$safeSub || !$safeName) return;

    $backupBase = getPersistentUploadBackupBaseDir();
    if (!$backupBase) return;

    $subDir = $backupBase . '/' . $safeSub;
    if (!@is_dir($subDir)) {
        @mkdir($subDir, 0755, true);
    }
    if (@is_dir($subDir) && @is_writable($subDir)) {
        $target = $subDir . '/' . $safeName;
        if (@file_put_contents($target, $bytes) !== false) {
            @chmod($target, 0644);
        }
    }
}
