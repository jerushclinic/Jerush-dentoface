<?php
require_once 'db.php';

$db = getDB();

function ensureMarqueeItemsTable($db) {
    $db->exec("CREATE TABLE IF NOT EXISTS `marquee_items` (
        `id` INT AUTO_INCREMENT PRIMARY KEY,
        `title` TEXT NOT NULL,
        `badge` VARCHAR(100) DEFAULT '',
        `badge_color` VARCHAR(120) DEFAULT 'bg-brandSky text-white',
        `link` VARCHAR(500) DEFAULT NULL,
        `link_text` VARCHAR(100) DEFAULT 'Learn More',
        `is_active` TINYINT(1) NOT NULL DEFAULT 1,
        `priority` INT NOT NULL DEFAULT 1,
        `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
}

function formatMarqueeRow($row) {
    return [
        'id' => intval($row['id']),
        'title' => (string)$row['title'],
        'badge' => isset($row['badge']) ? (string)$row['badge'] : '',
        'badgeColor' => !empty($row['badge_color']) ? (string)$row['badge_color'] : 'bg-brandSky text-white',
        'link' => isset($row['link']) && $row['link'] !== null ? (string)$row['link'] : '',
        'linkText' => !empty($row['link_text']) ? (string)$row['link_text'] : 'Learn More',
        'isActive' => intval($row['is_active']) === 1,
        'priority' => isset($row['priority']) ? intval($row['priority']) : 1
    ];
}

function parseBoolInt($value, $default = 1) {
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

function readJsonInput() {
    $raw = file_get_contents('php://input');
    if (!$raw) {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

try {
    ensureMarqueeItemsTable($db);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Failed to initialize marquee table: " . $e->getMessage()]);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];
$action = isset($_GET['action']) ? strtolower(trim((string)$_GET['action'])) : '';

if ($method === 'GET') {
    if (isset($_GET['id'])) {
        $id = intval($_GET['id']);
        try {
            $stmt = $db->prepare("SELECT * FROM marquee_items WHERE id = ?");
            $stmt->execute([$id]);
            $item = $stmt->fetch();
            if ($item) {
                echo json_encode(formatMarqueeRow($item));
            } else {
                http_response_code(404);
                echo json_encode(["success" => false, "message" => "Marquee item not found."]);
            }
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => $e->getMessage()]);
        }
        exit();
    }

    try {
        $stmt = $db->query("SELECT * FROM marquee_items ORDER BY priority ASC, id DESC");
        $rows = $stmt->fetchAll();
        $items = [];
        foreach ($rows as $row) {
            $items[] = formatMarqueeRow($row);
        }
        echo json_encode($items);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => $e->getMessage()]);
    }
    exit();
}

// Route WAF-safe POST actions alongside standard PUT / DELETE
$effectiveMethod = $method;
if ($method === 'POST') {
    if ($action === 'update' || $action === 'toggle') {
        $effectiveMethod = 'PUT';
    } elseif ($action === 'delete') {
        $effectiveMethod = 'DELETE';
    }
}

if ($method === 'POST' && $action === 'seed') {
    verifyAdminToken();
    $input = readJsonInput();
    $seedItems = isset($input['items']) && is_array($input['items']) ? $input['items'] : [];
    if (count($seedItems) === 0) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "No starter announcements supplied."]);
        exit();
    }

    try {
        $existingCount = intval($db->query("SELECT COUNT(*) FROM marquee_items")->fetchColumn());
        if ($existingCount === 0) {
            $sql = "INSERT INTO marquee_items (title, badge, badge_color, link, link_text, is_active, priority)
                    VALUES (?, ?, ?, ?, ?, ?, ?)";
            $stmt = $db->prepare($sql);
            $idx = 1;
            foreach ($seedItems as $row) {
                $title = isset($row['title']) ? trim((string)$row['title']) : '';
                if ($title === '') {
                    continue;
                }
                $badge = isset($row['badge']) ? trim((string)$row['badge']) : '';
                $badgeColor = !empty($row['badgeColor']) ? trim((string)$row['badgeColor']) : 'bg-brandSky text-white';
                $link = isset($row['link']) && trim((string)$row['link']) !== '' ? trim((string)$row['link']) : null;
                $linkText = !empty($row['linkText']) ? trim((string)$row['linkText']) : 'Learn More';
                $isActive = array_key_exists('isActive', $row) ? parseBoolInt($row['isActive'], 1) : 1;
                $priority = isset($row['priority']) ? intval($row['priority']) : $idx;
                $stmt->execute([$title, $badge, $badgeColor, $link, $linkText, $isActive, $priority]);
                $idx++;
            }
            logActivity("Marquee seeded", "Loaded default marquee announcements", "system");
        }

        $allRows = $db->query("SELECT * FROM marquee_items ORDER BY priority ASC, id DESC")->fetchAll();
        $items = [];
        foreach ($allRows as $r) {
            $items[] = formatMarqueeRow($r);
        }
        echo json_encode(["success" => true, "items" => $items]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Failed to seed marquee items: " . $e->getMessage()]);
    }
    exit();
}

switch ($effectiveMethod) {
    case 'POST':
        verifyAdminToken();
        $input = readJsonInput();

        $title = isset($input['title']) ? trim((string)$input['title']) : '';
        $badge = isset($input['badge']) ? trim((string)$input['badge']) : '';
        $badgeColor = !empty($input['badgeColor']) ? trim((string)$input['badgeColor']) : 'bg-brandSky text-white';
        $link = isset($input['link']) && trim((string)$input['link']) !== '' ? trim((string)$input['link']) : null;
        $linkText = !empty($input['linkText']) ? trim((string)$input['linkText']) : 'Learn More';
        $isActive = array_key_exists('isActive', $input) ? parseBoolInt($input['isActive'], 1) : 1;
        $priority = isset($input['priority']) ? intval($input['priority']) : 1;

        if ($title === '') {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Announcement title is required."]);
            exit();
        }

        try {
            $sql = "INSERT INTO marquee_items (title, badge, badge_color, link, link_text, is_active, priority)
                    VALUES (?, ?, ?, ?, ?, ?, ?)";
            $stmt = $db->prepare($sql);
            $stmt->execute([$title, $badge, $badgeColor, $link, $linkText, $isActive, $priority]);

            $newId = intval($db->lastInsertId());
            $fetch = $db->prepare("SELECT * FROM marquee_items WHERE id = ?");
            $fetch->execute([$newId]);
            $created = $fetch->fetch();

            logActivity("Marquee item added", "Added announcement: " . $title, "system");
            echo json_encode([
                "success" => true,
                "id" => $newId,
                "item" => $created ? formatMarqueeRow($created) : null
            ]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Failed to add marquee item: " . $e->getMessage()]);
        }
        break;

    case 'PUT':
        verifyAdminToken();
        $input = readJsonInput();
        $id = isset($_GET['id']) ? intval($_GET['id']) : (isset($input['id']) ? intval($input['id']) : 0);
        if ($id <= 0) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Marquee item ID is required."]);
            exit();
        }

        try {
            $existingStmt = $db->prepare("SELECT * FROM marquee_items WHERE id = ?");
            $existingStmt->execute([$id]);
            $existing = $existingStmt->fetch();
            if (!$existing) {
                http_response_code(404);
                echo json_encode(["success" => false, "message" => "Marquee item not found."]);
                exit();
            }

            // Simple toggle active status request
            if ($action === 'toggle' || (count($input) === 1 && array_key_exists('isActive', $input))) {
                $nextActive = array_key_exists('isActive', $input)
                    ? parseBoolInt($input['isActive'], 1)
                    : (intval($existing['is_active']) === 1 ? 0 : 1);
                $stmt = $db->prepare("UPDATE marquee_items SET is_active = ? WHERE id = ?");
                $stmt->execute([$nextActive, $id]);

                $existing['is_active'] = $nextActive;
                echo json_encode([
                    "success" => true,
                    "isActive" => $nextActive === 1,
                    "item" => formatMarqueeRow($existing)
                ]);
                exit();
            }

            $title = array_key_exists('title', $input) ? trim((string)$input['title']) : (string)$existing['title'];
            if ($title === '') {
                http_response_code(400);
                echo json_encode(["success" => false, "message" => "Announcement title is required."]);
                exit();
            }
            $badge = array_key_exists('badge', $input) ? trim((string)$input['badge']) : (string)$existing['badge'];
            $badgeColor = array_key_exists('badgeColor', $input) && trim((string)$input['badgeColor']) !== ''
                ? trim((string)$input['badgeColor'])
                : (string)$existing['badge_color'];
            $link = array_key_exists('link', $input)
                ? (trim((string)$input['link']) !== '' ? trim((string)$input['link']) : null)
                : $existing['link'];
            $linkText = array_key_exists('linkText', $input) && trim((string)$input['linkText']) !== ''
                ? trim((string)$input['linkText'])
                : (string)$existing['link_text'];
            $isActive = array_key_exists('isActive', $input)
                ? parseBoolInt($input['isActive'], intval($existing['is_active']))
                : intval($existing['is_active']);
            $priority = array_key_exists('priority', $input) ? intval($input['priority']) : intval($existing['priority']);

            $sql = "UPDATE marquee_items
                    SET title = ?, badge = ?, badge_color = ?, link = ?, link_text = ?, is_active = ?, priority = ?
                    WHERE id = ?";
            $stmt = $db->prepare($sql);
            $stmt->execute([$title, $badge, $badgeColor, $link, $linkText, $isActive, $priority, $id]);

            $fetch = $db->prepare("SELECT * FROM marquee_items WHERE id = ?");
            $fetch->execute([$id]);
            $updated = $fetch->fetch();

            logActivity("Marquee item updated", "Updated announcement: " . $title, "system");
            echo json_encode([
                "success" => true,
                "message" => "Marquee item updated successfully.",
                "item" => $updated ? formatMarqueeRow($updated) : null
            ]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Failed to update marquee item: " . $e->getMessage()]);
        }
        break;

    case 'DELETE':
        verifyAdminToken();
        $input = readJsonInput();
        $id = isset($_GET['id']) ? intval($_GET['id']) : (isset($input['id']) ? intval($input['id']) : 0);
        if ($id <= 0) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Marquee item ID is required."]);
            exit();
        }
        try {
            $stmt = $db->prepare("DELETE FROM marquee_items WHERE id = ?");
            $stmt->execute([$id]);

            logActivity("Marquee item deleted", "Deleted marquee item ID: " . $id, "system");
            echo json_encode(["success" => true, "message" => "Marquee item deleted successfully."]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Failed to delete marquee item: " . $e->getMessage()]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(["success" => false, "message" => "Method not allowed."]);
        break;
}
