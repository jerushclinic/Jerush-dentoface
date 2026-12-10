<?php
require_once 'db.php';

$db = getDB();

function ensureMarqueeSettingsTable($db) {
    $db->exec("CREATE TABLE IF NOT EXISTS `marquee_settings` (
        `id` INT AUTO_INCREMENT PRIMARY KEY,
        `enabled` TINYINT(1) NOT NULL DEFAULT 0,
        `speed` VARCHAR(30) NOT NULL DEFAULT 'normal',
        `pause_on_hover` TINYINT(1) NOT NULL DEFAULT 1,
        `theme` VARCHAR(50) NOT NULL DEFAULT 'dark-gradient',
        `show_live_badge` TINYINT(1) NOT NULL DEFAULT 1,
        `live_badge_text` VARCHAR(100) NOT NULL DEFAULT 'LIVE UPDATES',
        `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
}

function parseSettingsBool($value, $default = 1) {
    if ($value === null) {
        return $default;
    }
    if (is_bool($value)) {
        return $value ? 1 : 0;
    }
    if (is_numeric($value)) {
        return intval($value) !== 0 ? 1 : 0;
    }
    $str = strtolower(trim((string)$value));
    if (in_array($str, ['false', '0', 'no', 'off', ''], true)) {
        return 0;
    }
    return 1;
}

function formatSettingsRow($row) {
    return [
        'enabled' => intval($row['enabled']) === 1,
        'speed' => !empty($row['speed']) ? (string)$row['speed'] : 'normal',
        'pauseOnHover' => intval($row['pause_on_hover']) === 1,
        'theme' => !empty($row['theme']) ? (string)$row['theme'] : 'dark-gradient',
        'showLiveBadge' => intval($row['show_live_badge']) === 1,
        'liveBadgeText' => isset($row['live_badge_text']) && trim((string)$row['live_badge_text']) !== ''
            ? (string)$row['live_badge_text']
            : 'LIVE UPDATES'
    ];
}

try {
    ensureMarqueeSettingsTable($db);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Failed to initialize marquee settings table: " . $e->getMessage()]);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        try {
            $stmt = $db->query("SELECT * FROM marquee_settings ORDER BY id ASC LIMIT 1");
            $row = $stmt->fetch();
            if ($row) {
                echo json_encode(formatSettingsRow($row));
            } else {
                echo json_encode([
                    'enabled' => false,
                    'speed' => 'normal',
                    'pauseOnHover' => true,
                    'theme' => 'dark-gradient',
                    'showLiveBadge' => true,
                    'liveBadgeText' => 'LIVE UPDATES'
                ]);
            }
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => $e->getMessage()]);
        }
        break;

    case 'PUT':
    case 'POST':
        verifyAdminToken();
        $raw = file_get_contents('php://input');
        $input = $raw ? json_decode($raw, true) : [];
        if (!is_array($input)) {
            $input = [];
        }

        try {
            $existingStmt = $db->query("SELECT * FROM marquee_settings ORDER BY id ASC LIMIT 1");
            $existing = $existingStmt->fetch();

            $enabled = array_key_exists('enabled', $input)
                ? parseSettingsBool($input['enabled'], 0)
                : ($existing ? intval($existing['enabled']) : 0);
            $speed = array_key_exists('speed', $input) && trim((string)$input['speed']) !== ''
                ? trim((string)$input['speed'])
                : ($existing ? (string)$existing['speed'] : 'normal');
            $pauseOnHover = array_key_exists('pauseOnHover', $input)
                ? parseSettingsBool($input['pauseOnHover'], 1)
                : ($existing ? intval($existing['pause_on_hover']) : 1);
            $theme = array_key_exists('theme', $input) && trim((string)$input['theme']) !== ''
                ? trim((string)$input['theme'])
                : ($existing ? (string)$existing['theme'] : 'dark-gradient');
            $showLiveBadge = array_key_exists('showLiveBadge', $input)
                ? parseSettingsBool($input['showLiveBadge'], 1)
                : ($existing ? intval($existing['show_live_badge']) : 1);
            $liveBadgeText = array_key_exists('liveBadgeText', $input)
                ? trim((string)$input['liveBadgeText'])
                : ($existing ? (string)$existing['live_badge_text'] : 'LIVE UPDATES');
            if ($liveBadgeText === '') {
                $liveBadgeText = 'LIVE UPDATES';
            }

            if ($existing) {
                $rowId = intval($existing['id']);
                $sql = "UPDATE marquee_settings
                        SET enabled = ?, speed = ?, pause_on_hover = ?, theme = ?, show_live_badge = ?, live_badge_text = ?
                        WHERE id = ?";
                $stmt = $db->prepare($sql);
                $stmt->execute([$enabled, $speed, $pauseOnHover, $theme, $showLiveBadge, $liveBadgeText, $rowId]);
            } else {
                $sql = "INSERT INTO marquee_settings (id, enabled, speed, pause_on_hover, theme, show_live_badge, live_badge_text)
                        VALUES (1, ?, ?, ?, ?, ?, ?)";
                $stmt = $db->prepare($sql);
                $stmt->execute([$enabled, $speed, $pauseOnHover, $theme, $showLiveBadge, $liveBadgeText]);
            }

            $fresh = $db->query("SELECT * FROM marquee_settings ORDER BY id ASC LIMIT 1")->fetch();
            $formatted = $fresh ? formatSettingsRow($fresh) : [
                'enabled' => $enabled === 1,
                'speed' => $speed,
                'pauseOnHover' => $pauseOnHover === 1,
                'theme' => $theme,
                'showLiveBadge' => $showLiveBadge === 1,
                'liveBadgeText' => $liveBadgeText
            ];

            logActivity("Marquee settings updated", "Updated global marquee bar controls", "system");
            echo json_encode([
                "success" => true,
                "message" => "Settings updated successfully.",
                "settings" => $formatted
            ]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Failed to update marquee settings: " . $e->getMessage()]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(["success" => false, "message" => "Method not allowed."]);
        break;
}
