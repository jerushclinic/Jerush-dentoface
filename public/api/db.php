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

/**
 * Derive an internal HMAC key for stateless form submission challenges.
 */
function getFormSecuritySecret() {
    $seed = (defined('DB_NAME') ? DB_NAME : '') . '|' . (defined('DB_USER') ? DB_USER : '') . '|' . (defined('DB_PASS') ? DB_PASS : '') . '|' . __FILE__ . '|jerush_form_shield_v2';
    return hash('sha256', $seed, true);
}

/**
 * Issue a stateless HMAC-signed form timing challenge token.
 */
function issueFormChallengeToken() {
    $issuedAt = (string)time();
    $nonce = bin2hex(random_bytes(8));
    $payload = $issuedAt . '.' . $nonce;
    $sig = hash_hmac('sha256', $payload, getFormSecuritySecret());
    return rtrim(strtr(base64_encode($payload . '.' . $sig), '+/', '-_'), '=');
}

/**
 * Verify a stateless signed form challenge token and ensure a minimum human interaction delay.
 */
function verifyFormChallengeToken($token, $minSeconds = 1, $maxSeconds = 86400) {
    $raw = trim((string)$token);
    if ($raw === '' || strlen($raw) > 256) {
        return false;
    }
    $padded = strtr($raw, '-_', '+/');
    $rem = strlen($padded) % 4;
    if ($rem !== 0) {
        $padded .= str_repeat('=', 4 - $rem);
    }
    $decoded = base64_decode($padded, true);
    if ($decoded === false) {
        return false;
    }
    $parts = explode('.', $decoded);
    if (count($parts) !== 3) {
        return false;
    }
    [$issuedStr, $nonce, $sig] = $parts;
    if (!ctype_digit($issuedStr) || !preg_match('/^[a-f0-9]{16}$/i', $nonce)) {
        return false;
    }
    $expectedSig = hash_hmac('sha256', $issuedStr . '.' . $nonce, getFormSecuritySecret());
    if (!hash_equals($expectedSig, $sig)) {
        return false;
    }
    $issuedAt = intval($issuedStr);
    $age = time() - $issuedAt;
    return ($age >= $minSeconds && $age <= $maxSeconds);
}

function isFormHoneypotTripped($input) {
    if (!is_array($input)) return false;
    foreach (['_gotcha', 'website', 'companyWebsite', 'fax'] as $trapKey) {
        if (!empty($input[$trapKey])) {
            return true;
        }
    }
    return false;
}

function inspectFormSubmissionSpam($fields, $allowUrlsInNotes = false) {
    $name = trim((string)($fields['name'] ?? ''));
    $email = strtolower(trim((string)($fields['email'] ?? '')));
    $location = trim((string)($fields['location'] ?? ''));
    $message = trim((string)($fields['message'] ?? ''));

    if ($name !== '' && preg_match('/\d{3,}|https?:|www\.|@/i', $name)) {
        return 'Please enter a valid person name without links or numbers.';
    }

    if ($email !== '' && strpos($email, '@') !== false) {
        $parts = explode('@', $email);
        $domain = end($parts);
        $disposable = [
            'mailinator.com', 'guerrillamail.com', 'guerrillamail.net', '10minutemail.com',
            'tempmail.com', 'temp-mail.org', 'yopmail.com', 'sharklasers.com',
            'trashmail.com', 'fakeinbox.com', 'maildrop.cc', 'getnada.com',
            'dispostable.com', 'mohmal.com'
        ];
        if (in_array($domain, $disposable, true)) {
            return 'Disposable email addresses are not accepted. Please use a valid email address.';
        }
    }

    $allCombined = $name . ' ' . $location . ' ' . $message;
    if (preg_match('/<\s*(script|iframe|a|object|embed)\b|\[url=|\[link=/i', $allCombined)) {
        return 'HTML tags and markup links are not permitted in form submissions.';
    }

    $urlPattern = '/(https?:\/\/|ftp:\/\/|\bwww\.|\b(bit\.ly|tinyurl\.com|t\.co|t\.me)\/)/i';
    if (preg_match($urlPattern, $name . ' ' . $location)) {
        return 'Links and URLs are not permitted in form fields.';
    }
    if (!$allowUrlsInNotes && preg_match($urlPattern, $message)) {
        return 'External links or URLs are not permitted in consultation messages for security reasons.';
    }

    if (preg_match('/\b(viagra|cialis|casino|baccarat|slot\s*gacor|crypto\s*(investment|profit|signal)|bitcoin\s*profit|forex\s*(trading|signal)|seo\s*(service|ranking|agency)|buy\s*backlinks?|guest\s*post\s*offer|bulk\s*sms|whatsapp\s*group\s*join|telegram\s*@|onlyfans)\b/i', $allCombined)) {
        return 'Your submission was blocked by our automated spam filter.';
    }

    if (preg_match('/(.)\1{8,}/u', $name . ' ' . $message)) {
        return 'Please enter a genuine message without repeated filler characters.';
    }

    return null;
}

function checkDuplicateSubmission($dedupKey, $windowSeconds = 600) {
    try {
        $db = getDB();
        ensureRateLimitTable($db);
        $hashed = hash('sha256', 'dup:' . $dedupKey);
        $now = time();
        $stmt = $db->prepare("SELECT window_start FROM `api_rate_limits` WHERE `rate_key` = ? LIMIT 1");
        $stmt->execute([$hashed]);
        $row = $stmt->fetch();
        if ($row && ($now - intval($row['window_start'])) < $windowSeconds) {
            return true;
        }
    } catch (Exception $e) {
        error_log("Dedup check error: " . $e->getMessage());
    }
    return false;
}

/**
 * Verify Google reCAPTCHA v2 ("I'm not a robot") token.
 * Validates presence + format, and calls Google siteverify API when RECAPTCHA_SECRET_KEY is configured.
 */
function verifyGoogleRecaptchaToken($token, $secretKey = '', $remoteIp = '') {
    $rawToken = trim((string)$token);
    if ($rawToken === '') {
        return [
            'ok' => false,
            'message' => 'Please complete the "I\'m not a robot" verification checkbox.'
        ];
    }
    if (!preg_match('/^[A-Za-z0-9_\-]{20,4096}$/', $rawToken)) {
        return [
            'ok' => false,
            'message' => 'Invalid reCAPTCHA verification token. Please try again.'
        ];
    }

    $secret = trim((string)$secretKey);
    if ($secret === '') {
        // Widget check active even before server Secret Key is added in Admin Settings
        return ['ok' => true, 'mode' => 'client-token'];
    }

    $postFields = http_build_query([
        'secret' => $secret,
        'response' => $rawToken,
        'remoteip' => (string)$remoteIp,
    ]);

    $responseBody = false;
    if (function_exists('curl_init')) {
        $ch = @curl_init('https://www.google.com/recaptcha/api/siteverify');
        if ($ch) {
            @curl_setopt_array($ch, [
                CURLOPT_POST => true,
                CURLOPT_POSTFIELDS => $postFields,
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_TIMEOUT => 8,
                CURLOPT_CONNECTTIMEOUT => 5,
                CURLOPT_SSL_VERIFYPEER => true,
            ]);
            $responseBody = @curl_exec($ch);
            @curl_close($ch);
        }
    }

    if ($responseBody === false) {
        $ctx = stream_context_create([
            'http' => [
                'method' => 'POST',
                'header' => "Content-Type: application/x-www-form-urlencoded\r\nContent-Length: " . strlen($postFields) . "\r\n",
                'content' => $postFields,
                'timeout' => 8,
            ],
        ]);
        $responseBody = @file_get_contents('https://www.google.com/recaptcha/api/siteverify', false, $ctx);
    }

    if (!is_string($responseBody) || $responseBody === '') {
        error_log("Google reCAPTCHA siteverify unreachable.");
        return [
            'ok' => false,
            'message' => 'Could not verify "I\'m not a robot" right now. Please try again.'
        ];
    }

    $decoded = json_decode($responseBody, true);
    if (!is_array($decoded) || empty($decoded['success'])) {
        $codes = is_array($decoded['error-codes'] ?? null) ? implode(',', $decoded['error-codes']) : 'failed';
        error_log("Google reCAPTCHA rejected submission: " . $codes);
        return [
            'ok' => false,
            'message' => 'Verification expired or failed. Please tick "I\'m not a robot" again.'
        ];
    }

    return ['ok' => true, 'mode' => 'siteverify'];
}
