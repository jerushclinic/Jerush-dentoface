<?php
require_once 'db.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = isset($_GET['action']) ? strtolower(trim((string)$_GET['action'])) : '';

function ensureNotificationsTables($db) {
    $db->exec("CREATE TABLE IF NOT EXISTS `popup_settings` (
        `id` INT AUTO_INCREMENT PRIMARY KEY,
        `enabled` TINYINT(1) NOT NULL DEFAULT 1,
        `frequency` VARCHAR(30) NOT NULL DEFAULT 'always',
        `delay_seconds` DECIMAL(4,1) NOT NULL DEFAULT 1.5,
        `theme` VARCHAR(30) NOT NULL DEFAULT 'apple-light',
        `show_launcher` TINYINT(1) NOT NULL DEFAULT 1,
        `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

    $db->exec("CREATE TABLE IF NOT EXISTS `popup_notifications` (
        `id` INT AUTO_INCREMENT PRIMARY KEY,
        `category` VARCHAR(80) NOT NULL DEFAULT 'Event',
        `layout_mode` VARCHAR(30) NOT NULL DEFAULT 'portrait-card',
        `title` VARCHAR(255) NOT NULL,
        `accent_title` VARCHAR(255) DEFAULT '',
        `event_date` VARCHAR(120) DEFAULT '',
        `venue` VARCHAR(180) DEFAULT '',
        `description` TEXT DEFAULT NULL,
        `media_type` VARCHAR(20) NOT NULL DEFAULT 'image',
        `media_url` MEDIUMTEXT DEFAULT NULL,
        `cta_text` VARCHAR(100) DEFAULT 'Learn More',
        `cta_link` VARCHAR(500) DEFAULT '/contact',
        `is_active` TINYINT(1) NOT NULL DEFAULT 1,
        `priority` INT NOT NULL DEFAULT 1,
        `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

    try {
        $colCheck = $db->query("SHOW COLUMNS FROM `popup_notifications` LIKE 'layout_mode'");
        if (!$colCheck || !$colCheck->fetch()) {
            $db->exec("ALTER TABLE `popup_notifications` ADD COLUMN `layout_mode` VARCHAR(30) NOT NULL DEFAULT 'portrait-card' AFTER `category`");
        }
    } catch (Exception $e) {}

    // Seed default global settings row if empty
    $countSettings = intval($db->query("SELECT COUNT(*) FROM `popup_settings`")->fetchColumn());
    if ($countSettings === 0) {
        $db->exec("INSERT INTO `popup_settings` (`enabled`, `frequency`, `delay_seconds`, `theme`, `show_launcher`) VALUES (1, 'always', 1.5, 'apple-light', 1)");
    }

    // Seed starter LUMINA 2K26 announcement once on initial table creation
    $db->exec("CREATE TABLE IF NOT EXISTS `popup_meta` (
        `meta_key` VARCHAR(100) PRIMARY KEY,
        `meta_value` VARCHAR(255) DEFAULT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

    $rotStmt = $db->prepare("SELECT meta_value FROM `popup_meta` WHERE `meta_key` = ? LIMIT 1");
    $rotStmt->execute(['v2_default_rotate_always']);
    if (!$rotStmt->fetch()) {
        $db->exec("UPDATE `popup_settings` SET `frequency` = 'always' WHERE `frequency` = 'session'");
        $db->prepare("INSERT INTO `popup_meta` (`meta_key`, `meta_value`) VALUES (?, ?) ON DUPLICATE KEY UPDATE `meta_value` = VALUES(`meta_value`)")
           ->execute(['v2_default_rotate_always', '1']);
    }

    $flagStmt = $db->prepare("SELECT meta_value FROM `popup_meta` WHERE `meta_key` = ? LIMIT 1");
    $flagStmt->execute(['starter_lumina_seeded_v1']);
    if (!$flagStmt->fetch()) {
        $countItems = intval($db->query("SELECT COUNT(*) FROM `popup_notifications`")->fetchColumn());
        if ($countItems === 0) {
            $ins = $db->prepare("INSERT INTO `popup_notifications`
                (`category`, `title`, `accent_title`, `event_date`, `venue`, `description`, `media_type`, `media_url`, `cta_text`, `cta_link`, `is_active`, `priority`)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
            $ins->execute([
                'Upcoming Event',
                'LUMINA 2K26',
                'Is Coming',
                '24th Dec 2026',
                'Jerush Dentofacial & Cosmetic Laser Centre',
                'Mark your calendar for LUMINA 2K26 on 24th December 2026 — celebrating next-generation dentistry, aesthetic laser artistry, and patient smiles at Jerush.',
                'image',
                '/images/infrastructure/centres-of-excellence.webp',
                'Explore Events',
                '/events',
                1,
                1
            ]);
        }
        $db->prepare("INSERT INTO `popup_meta` (`meta_key`, `meta_value`) VALUES (?, ?) ON DUPLICATE KEY UPDATE `meta_value` = VALUES(`meta_value`)")
           ->execute(['starter_lumina_seeded_v1', '1']);
    }
}

function parseNotifBool($value, $default = 1) {
    if ($value === null) return $default;
    if (is_bool($value)) return $value ? 1 : 0;
    if (is_numeric($value)) return intval($value) !== 0 ? 1 : 0;
    $str = strtolower(trim((string)$value));
    if (in_array($str, ['false', '0', 'no', 'off', ''], true)) return 0;
    return 1;
}

function detectSafeVideoFormatFromBytes($bytes, $maxBytes = 26214400) {
    if (empty($bytes) || !is_string($bytes)) return null;
    $len = strlen($bytes);
    if ($len < 16 || $len > $maxBytes) return null;
    if (substr($bytes, 4, 4) === 'ftyp') {
        return ['ext' => 'mp4', 'mime' => 'video/mp4'];
    }
    if (substr($bytes, 0, 4) === "\x1A\x45\xDF\xA3") {
        return ['ext' => 'webm', 'mime' => 'video/webm'];
    }
    return null;
}

function saveNotificationMediaBytes($bytes, $kind = 'image') {
    if ($kind === 'video') {
        $detected = detectSafeVideoFormatFromBytes($bytes);
        $prefix = 'notif_vid';
    } else {
        $detected = detectSafeImageFormatFromBytes($bytes);
        $prefix = 'notif_img';
    }

    if (!$detected) {
        return null;
    }

    $ext = $detected['ext'];
    $filename = $prefix . '_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . $ext;

    $candidateBaseDirs = [__DIR__ . '/../uploads'];
    if (!empty($_SERVER['DOCUMENT_ROOT'])) {
        $docRootUploads = rtrim($_SERVER['DOCUMENT_ROOT'], '/\\') . '/uploads';
        $realPrimary = @realpath(__DIR__ . '/../uploads');
        $realDoc = @realpath($docRootUploads);
        if (!$realPrimary || !$realDoc || $realPrimary !== $realDoc) {
            $candidateBaseDirs[] = $docRootUploads;
        }
    }

    foreach ($candidateBaseDirs as $baseUploadDir) {
        $uploadDir = $baseUploadDir . '/notifications';
        if (!file_exists($baseUploadDir)) {
            @mkdir($baseUploadDir, 0755, true);
        }
        ensureUploadsSecurityHtaccess($baseUploadDir);
        if (!file_exists($uploadDir)) {
            @mkdir($uploadDir, 0755, true);
        }
        if (!is_writable($uploadDir)) {
            @chmod($uploadDir, 0755);
        }
        $filepath = $uploadDir . '/' . $filename;
        if (@file_put_contents($filepath, $bytes) !== false) {
            @chmod($filepath, 0644);
            mirrorUploadFileToBackup('notifications', $filename, $bytes);
            return '/uploads/notifications/' . $filename;
        }
    }

    if ($kind === 'image') {
        return 'data:' . $detected['mime'] . ';base64,' . base64_encode($bytes);
    }
    return null;
}

function formatNotifSettings($row) {
    if (!$row) {
        return [
            'enabled' => true,
            'frequency' => 'always',
            'delaySeconds' => 1.5,
            'theme' => 'apple-light',
            'showLauncher' => true
        ];
    }
    return [
        'enabled' => intval($row['enabled']) === 1,
        'frequency' => in_array($row['frequency'], ['session', 'daily', 'always'], true) ? $row['frequency'] : 'always',
        'delaySeconds' => floatval($row['delay_seconds'] ?? 1.5),
        'theme' => in_array($row['theme'], ['apple-light', 'apple-dark'], true) ? $row['theme'] : 'apple-light',
        'showLauncher' => intval($row['show_launcher'] ?? 1) === 1
    ];
}

function formatNotifItem($row) {
    return [
        'id' => intval($row['id']),
        'category' => (string)($row['category'] ?: 'Event'),
        'layoutMode' => in_array(($row['layout_mode'] ?? 'portrait-card'), ['portrait-card', 'portrait-poster'], true)
            ? $row['layout_mode']
            : 'portrait-card',
        'title' => (string)($row['title'] ?? ''),
        'accentTitle' => (string)($row['accent_title'] ?? ''),
        'eventDate' => (string)($row['event_date'] ?? ''),
        'venue' => (string)($row['venue'] ?? ''),
        'description' => (string)($row['description'] ?? ''),
        'mediaType' => in_array($row['media_type'], ['image', 'video', 'none'], true) ? $row['media_type'] : 'image',
        'mediaUrl' => (string)($row['media_url'] ?? ''),
        'ctaText' => (string)($row['cta_text'] ?? 'Learn More'),
        'ctaLink' => (string)($row['cta_link'] ?? '/contact'),
        'isActive' => intval($row['is_active']) === 1,
        'priority' => intval($row['priority'] ?? 1),
        'createdAt' => (string)($row['created_at'] ?? '')
    ];
}

try {
    ensureNotificationsTables($db);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Failed to initialize popup notifications tables."]);
    exit();
}

// Media Upload endpoint (Images up to 10MB, MP4/WebM Videos up to 25MB)
if ($method === 'POST' && $action === 'upload_media') {
    verifyAdminToken();

    $kind = isset($_GET['kind']) && $_GET['kind'] === 'video' ? 'video' : 'image';
    $bytes = null;
    foreach (['image_file', 'media_file', 'file', 'image'] as $field) {
        if (!empty($_FILES[$field]['tmp_name']) && is_file($_FILES[$field]['tmp_name'])) {
            $bytes = @file_get_contents($_FILES[$field]['tmp_name']);
            break;
        }
    }
    if (!$bytes) {
        $raw = file_get_contents('php://input');
        $input = $raw ? json_decode($raw, true) : null;
        if (!is_array($input) && !empty($_POST)) {
            $input = $_POST;
        }
        if (!empty($input['media_b64']) && is_string($input['media_b64'])) {
            $decodedB64 = base64_decode($input['media_b64'], true);
            if ($decodedB64 === false) {
                $decodedB64 = base64_decode($input['media_b64']);
            }
            if ($decodedB64 !== false && strlen($decodedB64) > 0) {
                $bytes = $decodedB64;
            }
        } elseif (!empty($input['dataUrl']) && preg_match('/^data:(image|video)\/[a-zA-Z0-9.+-]+;base64,(.*)$/s', (string)$input['dataUrl'], $m)) {
            $kind = strtolower($m[1]) === 'video' ? 'video' : 'image';
            $bytes = base64_decode($m[2], true);
        }
    }

    if (!$bytes) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Valid image (WebP/PNG/JPG) or video (MP4/WebM) file is required."]);
        exit();
    }

    $savedUrl = saveNotificationMediaBytes($bytes, $kind);
    if (!$savedUrl) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => $kind === 'video' ? "Invalid video format or exceeds 25MB (MP4/WebM supported)." : "Invalid image file or exceeds 10MB."]);
        exit();
    }

    echo json_encode(["success" => true, "url" => $savedUrl, "mediaType" => $kind]);
    exit();
}

if ($method === 'GET') {
    try {
        $settingsRow = $db->query("SELECT * FROM `popup_settings` ORDER BY id ASC LIMIT 1")->fetch();
        $stmt = $db->query("SELECT * FROM `popup_notifications` ORDER BY `priority` ASC, `id` DESC");
        $rows = $stmt->fetchAll();
        $items = [];
        foreach ($rows as $r) {
            $items[] = formatNotifItem($r);
        }

        echo json_encode([
            'settings' => formatNotifSettings($settingsRow),
            'items' => $items
        ]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => $e->getMessage()]);
    }
    exit();
}

// Delete action alias (WAF-safe POST alternative to HTTP DELETE for shared hosting)
if ($method === 'DELETE' || ($method === 'POST' && $action === 'delete')) {
    verifyAdminToken();
    $id = intval($_GET['id'] ?? 0);
    if ($id <= 0) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Valid notification ID is required."]);
        exit();
    }
    try {
        $stmt = $db->prepare("DELETE FROM `popup_notifications` WHERE `id` = ?");
        $stmt->execute([$id]);
        logActivity("Popup notification deleted", "Deleted notification ID #" . $id, "system");
        echo json_encode(["success" => true]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Failed to delete notification: " . $e->getMessage()]);
    }
    exit();
}

if ($method === 'POST' || $method === 'PUT') {
    verifyAdminToken();
    $raw = file_get_contents('php://input');
    $decoded = $raw ? json_decode($raw, true) : null;
    $input = is_array($decoded) ? $decoded : (!empty($_POST) ? $_POST : []);

    // Update Global Settings
    if ($action === 'settings') {
        try {
            $existing = $db->query("SELECT * FROM `popup_settings` ORDER BY id ASC LIMIT 1")->fetch();
            $enabled = array_key_exists('enabled', $input)
                ? parseNotifBool($input['enabled'], 1)
                : ($existing ? intval($existing['enabled']) : 1);
            $frequency = isset($input['frequency']) && in_array($input['frequency'], ['session', 'daily', 'always'], true)
                ? $input['frequency']
                : ($existing ? $existing['frequency'] : 'session');
            $delay = array_key_exists('delaySeconds', $input)
                ? max(0, min(15, floatval($input['delaySeconds'])))
                : ($existing ? floatval($existing['delay_seconds']) : 1.5);
            $theme = isset($input['theme']) && in_array($input['theme'], ['apple-light', 'apple-dark'], true)
                ? $input['theme']
                : ($existing ? $existing['theme'] : 'apple-light');
            $showLauncher = array_key_exists('showLauncher', $input)
                ? parseNotifBool($input['showLauncher'], 1)
                : ($existing ? intval($existing['show_launcher']) : 1);

            if ($existing) {
                $stmt = $db->prepare("UPDATE `popup_settings` SET `enabled` = ?, `frequency` = ?, `delay_seconds` = ?, `theme` = ?, `show_launcher` = ? WHERE `id` = ?");
                $stmt->execute([$enabled, $frequency, $delay, $theme, $showLauncher, intval($existing['id'])]);
            } else {
                $stmt = $db->prepare("INSERT INTO `popup_settings` (`enabled`, `frequency`, `delay_seconds`, `theme`, `show_launcher`) VALUES (?, ?, ?, ?, ?)");
                $stmt->execute([$enabled, $frequency, $delay, $theme, $showLauncher]);
            }

            $fresh = $db->query("SELECT * FROM `popup_settings` ORDER BY id ASC LIMIT 1")->fetch();
            logActivity("Popup notification settings updated", "Updated global popup display rules", "system");
            echo json_encode(["success" => true, "settings" => formatNotifSettings($fresh)]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Failed to update settings: " . $e->getMessage()]);
        }
        exit();
    }

    // Create or Update Single Notification Item
    $category = trim((string)($input['category'] ?? 'Event'));
    $layoutMode = in_array(($input['layoutMode'] ?? 'portrait-card'), ['portrait-card', 'portrait-poster'], true)
        ? $input['layoutMode']
        : 'portrait-card';
    $title = trim((string)($input['title'] ?? ''));
    $accentTitle = trim((string)($input['accentTitle'] ?? ''));
    $eventDate = trim((string)($input['eventDate'] ?? ''));
    $venue = trim((string)($input['venue'] ?? ''));
    $description = trim((string)($input['description'] ?? ''));
    $mediaType = in_array(($input['mediaType'] ?? 'image'), ['image', 'video', 'none'], true) ? $input['mediaType'] : 'image';
    $mediaUrl = trim((string)($input['mediaUrl'] ?? ''));
    $ctaText = trim((string)($input['ctaText'] ?? ''));
    $ctaLink = trim((string)($input['ctaLink'] ?? ''));
    $isActive = parseNotifBool($input['isActive'] ?? true, 1);
    $priority = max(1, intval($input['priority'] ?? 1));

    // Resolve uploaded binary file or base64 image cleanly (supports multipart $_FILES, pure media_b64, or data URI)
    $uploadedMediaBytes = null;
    foreach (['image_file', 'media_file', 'file', 'image'] as $field) {
        if (isset($_FILES[$field]['error']) && intval($_FILES[$field]['error']) === UPLOAD_ERR_OK && !empty($_FILES[$field]['tmp_name']) && is_file($_FILES[$field]['tmp_name'])) {
            $uploadedMediaBytes = @file_get_contents($_FILES[$field]['tmp_name']);
            break;
        }
    }
    if ($uploadedMediaBytes !== null && $uploadedMediaBytes !== false && strlen($uploadedMediaBytes) > 0) {
        $saved = saveNotificationMediaBytes($uploadedMediaBytes, $mediaType === 'video' ? 'video' : 'image');
        if ($saved) {
            $mediaUrl = $saved;
        }
    } elseif (!empty($input['media_b64']) && is_string($input['media_b64'])) {
        $b64Bytes = base64_decode($input['media_b64'], true);
        if ($b64Bytes === false) {
            $b64Bytes = base64_decode($input['media_b64']);
        }
        if ($b64Bytes !== false && strlen($b64Bytes) > 0) {
            $saved = saveNotificationMediaBytes($b64Bytes, $mediaType === 'video' ? 'video' : 'image');
            if ($saved) {
                $mediaUrl = $saved;
            }
        }
    } elseif ($mediaType === 'image' && preg_match('/^data:image\/[a-zA-Z0-9.+-]+;base64,(.*)$/s', $mediaUrl, $m)) {
        $bytes = base64_decode($m[1], true);
        if ($bytes !== false) {
            $saved = saveNotificationMediaBytes($bytes, 'image');
            if ($saved) $mediaUrl = $saved;
        }
    }

    if ($title === '') {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Headline title is required."]);
        exit();
    }

    if ($method === 'PUT' || isset($_GET['id'])) {
        $id = intval($_GET['id'] ?? ($input['id'] ?? 0));
        if ($id <= 0) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Valid notification ID is required for update."]);
            exit();
        }
        try {
            $stmt = $db->prepare("UPDATE `popup_notifications`
                SET `category` = ?, `layout_mode` = ?, `title` = ?, `accent_title` = ?, `event_date` = ?, `venue` = ?, `description` = ?, `media_type` = ?, `media_url` = ?, `cta_text` = ?, `cta_link` = ?, `is_active` = ?, `priority` = ?
                WHERE `id` = ?");
            $stmt->execute([$category, $layoutMode, $title, $accentTitle, $eventDate, $venue, $description, $mediaType, $mediaUrl, $ctaText, $ctaLink, $isActive, $priority, $id]);

            $fresh = $db->prepare("SELECT * FROM `popup_notifications` WHERE `id` = ?");
            $fresh->execute([$id]);
            $row = $fresh->fetch();
            logActivity("Popup notification updated", "Updated notification: " . $title, "system");
            echo json_encode(["success" => true, "item" => formatNotifItem($row)]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Failed to update notification: " . $e->getMessage()]);
        }
        exit();
    }

    try {
        $stmt = $db->prepare("INSERT INTO `popup_notifications`
            (`category`, `layout_mode`, `title`, `accent_title`, `event_date`, `venue`, `description`, `media_type`, `media_url`, `cta_text`, `cta_link`, `is_active`, `priority`)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([$category, $layoutMode, $title, $accentTitle, $eventDate, $venue, $description, $mediaType, $mediaUrl, $ctaText, $ctaLink, $isActive, $priority]);
        $newId = intval($db->lastInsertId());

        $fresh = $db->prepare("SELECT * FROM `popup_notifications` WHERE `id` = ?");
        $fresh->execute([$newId]);
        $row = $fresh->fetch();
        logActivity("New popup notification created", "Published notification: " . $title, "system");
        echo json_encode(["success" => true, "item" => formatNotifItem($row)]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Failed to create notification: " . $e->getMessage()]);
    }
    exit();
}

http_response_code(405);
echo json_encode(["success" => false, "message" => "Method not allowed."]);
