<?php
@ini_set('memory_limit', '256M');
require_once 'db.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];
$scope = isset($_GET['scope']) ? strtolower(trim((string)$_GET['scope'])) : 'catalogue';
$action = isset($_GET['action']) ? strtolower(trim((string)$_GET['action'])) : '';

function sendTreatmentJson($payload, $statusCode = 200) {
    http_response_code($statusCode);
    $flags = JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE;
    if (defined('JSON_INVALID_UTF8_SUBSTITUTE')) {
        $flags |= JSON_INVALID_UTF8_SUBSTITUTE;
    }
    $json = json_encode($payload, $flags);
    if ($json === false) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "JSON encoding error: " . json_last_error_msg()]);
    } else {
        echo $json;
    }
    exit();
}

function getTreatmentRequestPayload() {
    $raw = file_get_contents('php://input');
    $decoded = json_decode($raw, true);
    if (is_array($decoded)) {
        return $decoded;
    }
    if (!empty($_POST)) {
        return $_POST;
    }
    return [];
}

function normalizeTreatmentCategory($raw) {
    $val = strtolower(trim((string)$raw));
    if ($val === 'dental' || strpos($val, 'dent') !== false) {
        return 'dental';
    }
    if ($val === 'hair' || strpos($val, 'scalp') !== false) {
        return 'hair';
    }
    if ($val === 'body' || strpos($val, 'contour') !== false || strpos($val, 'fat') !== false) {
        return 'body';
    }
    return 'cosmetic';
}

function normalizeTreatmentImageUrl($url) {
    if (empty($url) || !is_string($url)) {
        return '';
    }
    $url = trim($url);
    if (
        strpos($url, 'http://') === 0 ||
        strpos($url, 'https://') === 0 ||
        preg_match('/^data:image\/(jpeg|jpg|png|webp|gif);base64,/i', $url) ||
        strpos($url, '/') === 0
    ) {
        return $url;
    }
    if (strpos($url, 'uploads/') === 0 || strpos($url, 'images/') === 0) {
        return '/' . $url;
    }
    return $url;
}

function persistTreatmentImageBytes($bytes, $originalName = '') {
    $detected = detectSafeImageFormatFromBytes($bytes);
    if (!$detected) {
        error_log("Rejected invalid treatment image upload payload.");
        return '';
    }
    $ext = $detected['ext'];
    $mime = $detected['mime'];

    try {
        $uniqueSuffix = time() . '_' . bin2hex(random_bytes(3));
    } catch (Exception $e) {
        $uniqueSuffix = time() . '_' . mt_rand(1000, 9999);
    }

    $filename = 'treatment_' . $uniqueSuffix . '.' . $ext;
    if (!empty($originalName)) {
        $rawName = pathinfo($originalName, PATHINFO_FILENAME);
        $cleanSlug = preg_replace('/[^a-zA-Z0-9_\-]/', '_', $rawName);
        $cleanSlug = strtolower(trim($cleanSlug, '_'));
        if (!empty($cleanSlug)) {
            $filename = substr($cleanSlug, 0, 48) . '_' . $uniqueSuffix . '.' . $ext;
        }
    }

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
        $uploadDir = $baseUploadDir . '/treatments';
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
        $written = @file_put_contents($filepath, $bytes);
        if ($written !== false && $written > 0 && is_file($filepath)) {
            @chmod($filepath, 0644);
            mirrorUploadFileToBackup('treatments', $filename, $bytes);
            return '/uploads/treatments/' . $filename;
        }
    }

    return 'data:' . $mime . ';base64,' . base64_encode($bytes);
}

function saveTreatmentImageInput($rawValue, $originalName = '', $rawBase64Fallback = '') {
    // Prefer multipart binary upload if present
    foreach (['image_file', 'file', 'image', 'photo'] as $field) {
        if (isset($_FILES[$field]) && is_array($_FILES[$field]) && isset($_FILES[$field]['tmp_name'])) {
            $errCode = isset($_FILES[$field]['error']) ? intval($_FILES[$field]['error']) : UPLOAD_ERR_NO_FILE;
            if ($errCode === UPLOAD_ERR_OK && is_file($_FILES[$field]['tmp_name'])) {
                $bytes = @file_get_contents($_FILES[$field]['tmp_name']);
                if ($bytes !== false && strlen($bytes) > 0) {
                    $name = !empty($_FILES[$field]['name']) ? (string)$_FILES[$field]['name'] : $originalName;
                    return persistTreatmentImageBytes($bytes, $name);
                }
            }
        }
    }

    if (is_string($rawBase64Fallback) && trim($rawBase64Fallback) !== '') {
        $bytes = base64_decode(trim($rawBase64Fallback), true);
        if ($bytes === false) {
            $bytes = base64_decode(trim($rawBase64Fallback));
        }
        if ($bytes !== false && strlen($bytes) > 0) {
            return persistTreatmentImageBytes($bytes, $originalName);
        }
    }

    if (!is_string($rawValue)) {
        return '';
    }
    $trimmed = trim($rawValue);
    if ($trimmed === '') {
        return '';
    }

    if (preg_match('/^data:(image\/[a-zA-Z0-9.+-]+|application\/octet-stream);base64,/i', $trimmed)) {
        $parts = explode(',', $trimmed, 2);
        if (count($parts) === 2) {
            $bytes = base64_decode($parts[1], true);
            if ($bytes === false) {
                $bytes = base64_decode($parts[1]);
            }
            if ($bytes !== false && strlen($bytes) > 0) {
                return persistTreatmentImageBytes($bytes, $originalName);
            }
        }
    }

    return normalizeTreatmentImageUrl($trimmed);
}

function cleanupOrphanTreatmentUpload($db, $imageUrl) {
    if (empty($imageUrl) || !is_string($imageUrl) || strpos($imageUrl, '/uploads/treatments/') !== 0) {
        return;
    }
    try {
        $stmt = $db->prepare("SELECT COUNT(*) FROM `homepage_treatments` WHERE `image` = ?");
        $stmt->execute([$imageUrl]);
        if (intval($stmt->fetchColumn()) > 0) {
            return;
        }
        $relative = ltrim($imageUrl, '/');
        if (strpos($relative, '..') !== false) {
            return;
        }
        $fullPath = __DIR__ . '/../' . $relative;
        if (is_file($fullPath)) {
            @unlink($fullPath);
        }
    } catch (Exception $e) {
        // Ignore cleanup errors
    }
}

function formatHomepageTreatmentRow($row) {
    return [
        'id' => intval($row['id']),
        'slug' => isset($row['slug']) ? (string)$row['slug'] : '',
        'category' => normalizeTreatmentCategory($row['category'] ?? 'cosmetic'),
        'title' => isset($row['title']) ? (string)$row['title'] : '',
        'subtitle' => isset($row['subtitle']) ? (string)$row['subtitle'] : '',
        'image' => normalizeTreatmentImageUrl($row['image'] ?? ''),
        'path' => !empty($row['path']) ? (string)$row['path'] : '/treatments',
        'tag' => isset($row['tag']) ? (string)$row['tag'] : '',
        'sort_order' => intval($row['sort_order'] ?? 0),
        'is_visible' => !empty($row['is_visible']) ? 1 : 0,
        'created_at' => $row['created_at'] ?? null,
        'updated_at' => $row['updated_at'] ?? null
    ];
}

function ensureHomepageTreatmentsSchema($db) {
    try {
        $db->exec("
            CREATE TABLE IF NOT EXISTS `homepage_treatments` (
              `id` INT AUTO_INCREMENT PRIMARY KEY,
              `slug` VARCHAR(160) DEFAULT '',
              `category` VARCHAR(50) NOT NULL DEFAULT 'cosmetic',
              `title` VARCHAR(255) NOT NULL,
              `subtitle` VARCHAR(255) DEFAULT '',
              `image` MEDIUMTEXT DEFAULT NULL,
              `path` VARCHAR(255) DEFAULT '/treatments',
              `tag` VARCHAR(120) DEFAULT '',
              `sort_order` INT NOT NULL DEFAULT 0,
              `is_visible` TINYINT(1) NOT NULL DEFAULT 1,
              `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
              `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
              INDEX `idx_home_treat_cat_order` (`category`, `sort_order`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

            CREATE TABLE IF NOT EXISTS `homepage_treatments_meta` (
              `id` TINYINT PRIMARY KEY,
              `initialized` TINYINT(1) NOT NULL DEFAULT 0,
              `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");
    } catch (Exception $e) {
        error_log("Homepage treatments schema init note: " . $e->getMessage());
    }
}

function fetchAllHomepageTreatments($db) {
    $stmt = $db->query("SELECT * FROM `homepage_treatments` ORDER BY FIELD(`category`, 'cosmetic', 'dental', 'hair', 'body'), `sort_order` ASC, `id` ASC");
    $rows = $stmt->fetchAll();
    $out = [];
    foreach ($rows as $row) {
        $out[] = formatHomepageTreatmentRow($row);
    }
    return $out;
}

function isHomepageTreatmentsInitialized($db) {
    try {
        $metaStmt = $db->query("SELECT `initialized` FROM `homepage_treatments_meta` WHERE `id` = 1 LIMIT 1");
        $metaVal = $metaStmt->fetchColumn();
        if ($metaVal !== false) {
            return intval($metaVal) === 1;
        }
        $count = intval($db->query("SELECT COUNT(*) FROM `homepage_treatments`")->fetchColumn());
        return $count > 0;
    } catch (Exception $e) {
        return false;
    }
}

function markHomepageTreatmentsInitialized($db) {
    $stmt = $db->prepare("INSERT INTO `homepage_treatments_meta` (`id`, `initialized`) VALUES (1, 1) ON DUPLICATE KEY UPDATE `initialized` = 1");
    $stmt->execute();
}

// =========================================================================
// HOMEPAGE SHOWCASE SCOPE (?scope=homepage)
// Powers "Advanced Dental & Cosmetic Treatments" section on Homepage
// =========================================================================
if ($scope === 'homepage') {
    ensureHomepageTreatmentsSchema($db);

    // WAF-safe POST action aliases for shared hosting firewalls
    $effectiveMethod = $method;
    if ($method === 'POST' && $action === 'update' && isset($_GET['id'])) {
        $effectiveMethod = 'PUT';
    } elseif ($method === 'POST' && $action === 'delete' && isset($_GET['id'])) {
        $effectiveMethod = 'DELETE';
    }

    switch ($effectiveMethod) {
        case 'GET':
            try {
                $initialized = isHomepageTreatmentsInitialized($db);
                $items = fetchAllHomepageTreatments($db);
                if (!empty($items) && !$initialized) {
                    $initialized = true;
                }
                sendTreatmentJson([
                    'initialized' => $initialized,
                    'items' => $items
                ]);
            } catch (Exception $e) {
                sendTreatmentJson(['message' => 'Failed to load homepage treatments: ' . $e->getMessage()], 500);
            }
            break;

        case 'POST':
            verifyAdminToken();
            $input = getTreatmentRequestPayload();

            // Seed default cards (only once unless force=1 for Reset Defaults)
            if ($action === 'seed') {
                $force = !empty($input['force']) && ($input['force'] === true || $input['force'] === 1 || $input['force'] === '1' || $input['force'] === 'true');
                $itemsInput = isset($input['items']) && is_array($input['items']) ? $input['items'] : [];
                if (empty($itemsInput)) {
                    sendTreatmentJson(['message' => 'Seed items array is required.'], 400);
                }
                try {
                    $alreadyInit = isHomepageTreatmentsInitialized($db);
                    $existingCount = intval($db->query("SELECT COUNT(*) FROM `homepage_treatments`")->fetchColumn());

                    if (!$alreadyInit && $existingCount === 0 || $force) {
                        $oldUploads = [];
                        if ($force) {
                            $oldUploads = $db->query("SELECT `image` FROM `homepage_treatments`")->fetchAll(PDO::FETCH_COLUMN);
                            $db->exec("DELETE FROM `homepage_treatments`");
                        }

                        $ins = $db->prepare("
                            INSERT INTO `homepage_treatments`
                              (`slug`, `category`, `title`, `subtitle`, `image`, `path`, `tag`, `sort_order`, `is_visible`)
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                        ");

                        $perCatOrder = [];
                        foreach ($itemsInput as $entry) {
                            if (!is_array($entry) || empty($entry['title'])) {
                                continue;
                            }
                            $cat = normalizeTreatmentCategory($entry['category'] ?? 'cosmetic');
                            if (!isset($perCatOrder[$cat])) {
                                $perCatOrder[$cat] = 0;
                            }
                            $perCatOrder[$cat]++;
                            $title = trim((string)$entry['title']);
                            $slug = !empty($entry['slug'])
                                ? trim((string)$entry['slug'])
                                : trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($title)), '-');
                            $subtitle = isset($entry['subtitle']) ? trim((string)$entry['subtitle']) : '';
                            $image = normalizeTreatmentImageUrl($entry['image'] ?? '');
                            $path = !empty($entry['path']) ? trim((string)$entry['path']) : ('/treatments/' . $slug);
                            $tag = isset($entry['tag']) ? trim((string)$entry['tag']) : '';
                            $sortOrder = isset($entry['sort_order']) ? intval($entry['sort_order']) : $perCatOrder[$cat];
                            $isVisible = array_key_exists('is_visible', $entry)
                                ? (($entry['is_visible'] === false || $entry['is_visible'] === 0 || $entry['is_visible'] === '0' || $entry['is_visible'] === 'false') ? 0 : 1)
                                : 1;

                            $ins->execute([$slug, $cat, $title, $subtitle, $image, $path, $tag, $sortOrder, $isVisible]);
                        }

                        markHomepageTreatmentsInitialized($db);

                        if ($force && !empty($oldUploads)) {
                            foreach ($oldUploads as $u) {
                                cleanupOrphanTreatmentUpload($db, $u);
                            }
                            logActivity("Homepage treatments reset", "Reset homepage treatment showcase cards to defaults", "treatment");
                        }
                    }

                    sendTreatmentJson([
                        'success' => true,
                        'initialized' => true,
                        'items' => fetchAllHomepageTreatments($db)
                    ]);
                } catch (Exception $e) {
                    sendTreatmentJson(['message' => 'Failed to seed homepage treatments: ' . $e->getMessage()], 500);
                }
            }

            // Reorder cards within a category
            if ($action === 'reorder') {
                $cat = normalizeTreatmentCategory($input['category'] ?? 'cosmetic');
                $orderedIds = isset($input['ordered_ids']) && is_array($input['ordered_ids'])
                    ? array_values(array_filter(array_map('intval', $input['ordered_ids'])))
                    : [];
                if (empty($orderedIds)) {
                    sendTreatmentJson(['message' => 'ordered_ids array is required.'], 400);
                }
                try {
                    $upd = $db->prepare("UPDATE `homepage_treatments` SET `sort_order` = ? WHERE `id` = ? AND `category` = ?");
                    foreach ($orderedIds as $index => $cardId) {
                        $upd->execute([$index + 1, $cardId, $cat]);
                    }
                    logActivity("Homepage treatments reordered", "Reordered " . $cat . " showcase cards", "treatment");
                    sendTreatmentJson([
                        'success' => true,
                        'items' => fetchAllHomepageTreatments($db)
                    ]);
                } catch (Exception $e) {
                    sendTreatmentJson(['message' => 'Failed to reorder homepage treatments: ' . $e->getMessage()], 500);
                }
            }

            // Create new homepage treatment showcase card
            $title = isset($input['title']) ? trim((string)$input['title']) : '';
            if ($title === '') {
                sendTreatmentJson(['message' => 'Card title is required.'], 400);
            }
            $category = normalizeTreatmentCategory($input['category'] ?? 'cosmetic');
            $slug = !empty($input['slug'])
                ? trim((string)$input['slug'])
                : trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($title)), '-');
            $subtitle = isset($input['subtitle']) ? trim((string)$input['subtitle']) : '';
            $path = !empty($input['path']) ? trim((string)$input['path']) : ('/treatments/' . $slug);
            $tag = isset($input['tag']) ? trim((string)$input['tag']) : '';
            $rawVisible = array_key_exists('is_visible', $input) ? $input['is_visible'] : 1;
            $isVisible = ($rawVisible === false || $rawVisible === 0 || $rawVisible === '0' || $rawVisible === 'false') ? 0 : 1;
            $imageName = isset($input['image_name']) ? (string)$input['image_name'] : $slug;
            $rawImage = isset($input['image']) && is_string($input['image']) ? $input['image'] : '';
            $rawImageB64 = isset($input['image_b64']) && is_string($input['image_b64']) ? $input['image_b64'] : '';
            $savedImage = saveTreatmentImageInput($rawImage, $imageName, $rawImageB64);

            try {
                $maxStmt = $db->prepare("SELECT COALESCE(MAX(`sort_order`), 0) FROM `homepage_treatments` WHERE `category` = ?");
                $maxStmt->execute([$category]);
                $nextOrder = intval($maxStmt->fetchColumn()) + 1;
                if (isset($input['sort_order']) && intval($input['sort_order']) > 0) {
                    $nextOrder = intval($input['sort_order']);
                }

                $ins = $db->prepare("
                    INSERT INTO `homepage_treatments`
                      (`slug`, `category`, `title`, `subtitle`, `image`, `path`, `tag`, `sort_order`, `is_visible`)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                ");
                $ins->execute([$slug, $category, $title, $subtitle, $savedImage, $path, $tag, $nextOrder, $isVisible]);
                $newId = intval($db->lastInsertId());

                markHomepageTreatmentsInitialized($db);

                $getStmt = $db->prepare("SELECT * FROM `homepage_treatments` WHERE `id` = ?");
                $getStmt->execute([$newId]);
                $createdRow = formatHomepageTreatmentRow($getStmt->fetch());

                logActivity("Homepage treatment added", "Added \"" . $title . "\" to homepage " . $category, "treatment");
                sendTreatmentJson(['success' => true, 'item' => $createdRow]);
            } catch (Exception $e) {
                sendTreatmentJson(['message' => 'Failed to add homepage treatment card: ' . $e->getMessage()], 500);
            }
            break;

        case 'PUT':
            verifyAdminToken();
            $targetId = isset($_GET['id']) ? intval($_GET['id']) : 0;
            if ($targetId <= 0) {
                sendTreatmentJson(['message' => 'Valid card ID is required.'], 400);
            }
            $input = getTreatmentRequestPayload();

            try {
                $curStmt = $db->prepare("SELECT * FROM `homepage_treatments` WHERE `id` = ?");
                $curStmt->execute([$targetId]);
                $current = $curStmt->fetch();
                if (!$current) {
                    sendTreatmentJson(['message' => 'Homepage treatment card not found.'], 404);
                }

                $oldCat = normalizeTreatmentCategory($current['category'] ?? 'cosmetic');
                $newCat = array_key_exists('category', $input) ? normalizeTreatmentCategory($input['category']) : $oldCat;
                $newTitle = array_key_exists('title', $input) ? trim((string)$input['title']) : (string)$current['title'];
                if ($newTitle === '') {
                    sendTreatmentJson(['message' => 'Card title cannot be empty.'], 400);
                }
                $newSlug = array_key_exists('slug', $input) ? trim((string)$input['slug']) : (string)($current['slug'] ?? '');
                $newSubtitle = array_key_exists('subtitle', $input) ? trim((string)$input['subtitle']) : (string)($current['subtitle'] ?? '');
                $newPath = array_key_exists('path', $input) && trim((string)$input['path']) !== ''
                    ? trim((string)$input['path'])
                    : (string)($current['path'] ?? '/treatments');
                $newTag = array_key_exists('tag', $input) ? trim((string)$input['tag']) : (string)($current['tag'] ?? '');

                if (array_key_exists('is_visible', $input)) {
                    $rv = $input['is_visible'];
                    $newVisible = ($rv === false || $rv === 0 || $rv === '0' || $rv === 'false') ? 0 : 1;
                } else {
                    $newVisible = !empty($current['is_visible']) ? 1 : 0;
                }

                $newOrder = intval($current['sort_order'] ?? 0);
                if (isset($input['sort_order']) && intval($input['sort_order']) > 0) {
                    $newOrder = intval($input['sort_order']);
                } elseif ($newCat !== $oldCat) {
                    $maxStmt = $db->prepare("SELECT COALESCE(MAX(`sort_order`), 0) FROM `homepage_treatments` WHERE `category` = ?");
                    $maxStmt->execute([$newCat]);
                    $newOrder = intval($maxStmt->fetchColumn()) + 1;
                }

                $oldImage = (string)($current['image'] ?? '');
                $newImage = $oldImage;
                $hasUploadedFile = false;
                foreach (['image_file', 'file', 'image', 'photo'] as $field) {
                    if (isset($_FILES[$field]['error']) && intval($_FILES[$field]['error']) === UPLOAD_ERR_OK) {
                        $hasUploadedFile = true;
                        break;
                    }
                }
                $imageName = isset($input['image_name']) ? (string)$input['image_name'] : ($newSlug ?: $newTitle);
                $rawImageB64 = isset($input['image_b64']) && is_string($input['image_b64']) ? trim($input['image_b64']) : '';
                if ($hasUploadedFile) {
                    $uploaded = saveTreatmentImageInput('', $imageName);
                    if ($uploaded !== '') {
                        $newImage = $uploaded;
                    }
                } elseif ($rawImageB64 !== '') {
                    $uploaded = saveTreatmentImageInput('', $imageName, $rawImageB64);
                    if ($uploaded !== '') {
                        $newImage = $uploaded;
                    }
                } elseif (array_key_exists('image', $input) && is_string($input['image'])) {
                    $candidate = trim($input['image']);
                    if ($candidate === '') {
                        $newImage = '';
                    } elseif ($candidate !== $oldImage) {
                        $newImage = saveTreatmentImageInput($candidate, $imageName);
                    }
                }

                $upd = $db->prepare("
                    UPDATE `homepage_treatments`
                    SET `slug` = ?, `category` = ?, `title` = ?, `subtitle` = ?, `image` = ?, `path` = ?, `tag` = ?, `sort_order` = ?, `is_visible` = ?
                    WHERE `id` = ?
                ");
                $upd->execute([$newSlug, $newCat, $newTitle, $newSubtitle, $newImage, $newPath, $newTag, $newOrder, $newVisible, $targetId]);

                if ($newImage !== $oldImage && $oldImage !== '') {
                    cleanupOrphanTreatmentUpload($db, $oldImage);
                }

                $getStmt = $db->prepare("SELECT * FROM `homepage_treatments` WHERE `id` = ?");
                $getStmt->execute([$targetId]);
                $updatedRow = formatHomepageTreatmentRow($getStmt->fetch());

                logActivity("Homepage treatment updated", "Updated \"" . $newTitle . "\" on homepage showcase", "treatment");
                sendTreatmentJson(['success' => true, 'item' => $updatedRow]);
            } catch (Exception $e) {
                sendTreatmentJson(['message' => 'Failed to update homepage treatment card: ' . $e->getMessage()], 500);
            }
            break;

        case 'DELETE':
            verifyAdminToken();
            $targetId = isset($_GET['id']) ? intval($_GET['id']) : 0;
            if ($targetId <= 0) {
                sendTreatmentJson(['message' => 'Valid card ID is required.'], 400);
            }
            try {
                $sel = $db->prepare("SELECT `title`, `image` FROM `homepage_treatments` WHERE `id` = ?");
                $sel->execute([$targetId]);
                $row = $sel->fetch();

                $del = $db->prepare("DELETE FROM `homepage_treatments` WHERE `id` = ?");
                $del->execute([$targetId]);

                if ($row && !empty($row['image'])) {
                    cleanupOrphanTreatmentUpload($db, $row['image']);
                }

                logActivity("Homepage treatment deleted", "Removed \"" . ($row['title'] ?? ('#' . $targetId)) . "\" from homepage showcase", "treatment");
                sendTreatmentJson(['success' => true, 'id' => $targetId]);
            } catch (Exception $e) {
                sendTreatmentJson(['message' => 'Failed to delete homepage treatment card: ' . $e->getMessage()], 500);
            }
            break;

        default:
            sendTreatmentJson(['message' => 'Method not allowed.'], 405);
            break;
    }
    exit();
}

// =========================================================================
// FULL TREATMENTS CATALOGUE SCOPE (default)
// =========================================================================
$catalogueMethod = $method;
if ($method === 'POST' && $action === 'update' && isset($_GET['id'])) {
    $catalogueMethod = 'PUT';
}

switch ($catalogueMethod) {
    case 'GET':
        if (isset($_GET['id'])) {
            $id = trim($_GET['id']);
            try {
                $stmt = $db->prepare("SELECT * FROM treatments WHERE id = ?");
                $stmt->execute([$id]);
                $item = $stmt->fetch();
                if ($item) {
                    $item['benefits'] = json_decode($item['benefits'], true);
                    echo json_encode($item);
                } else {
                    http_response_code(404);
                    echo json_encode(["message" => "Treatment not found."]);
                }
            } catch (Exception $e) {
                http_response_code(500);
                echo json_encode(["message" => $e->getMessage()]);
            }
        } else {
            // Get all treatments
            try {
                $stmt = $db->query("SELECT * FROM treatments ORDER BY category ASC, title ASC");
                $rows = $stmt->fetchAll();
                foreach ($rows as &$row) {
                    $row['benefits'] = json_decode($row['benefits'], true);
                }
                echo json_encode($rows);
            } catch (Exception $e) {
                http_response_code(500);
                echo json_encode(["message" => $e->getMessage()]);
            }
        }
        break;

    case 'POST':
        verifyAdminToken(); // Secure endpoint
        $input = getTreatmentRequestPayload();

        $id = isset($input['id']) ? trim((string)$input['id']) : '';
        $title = isset($input['title']) ? trim((string)$input['title']) : '';
        $category = isset($input['category']) ? trim((string)$input['category']) : '';
        $desc = isset($input['desc']) ? trim((string)$input['desc']) : '';
        $details = isset($input['details']) ? trim((string)$input['details']) : '';
        $rawBenefits = isset($input['benefits']) ? $input['benefits'] : [];
        if (is_string($rawBenefits)) {
            $decodedB = json_decode($rawBenefits, true);
            $benefits = is_array($decodedB) ? $decodedB : [];
        } else {
            $benefits = is_array($rawBenefits) ? $rawBenefits : [];
        }
        $imageName = isset($input['image_name']) ? (string)$input['image_name'] : ($id ?: $title);
        $rawImage = isset($input['image']) && is_string($input['image']) ? trim($input['image']) : '';
        $rawImageB64 = isset($input['image_b64']) && is_string($input['image_b64']) ? trim($input['image_b64']) : '';
        $image = saveTreatmentImageInput($rawImage, $imageName, $rawImageB64);
        $iconName = isset($input['iconName']) ? trim((string)$input['iconName']) : '';
        $subtitle = isset($input['subtitle']) ? trim((string)$input['subtitle']) : '';
        $backDesc = isset($input['backDesc']) ? trim((string)$input['backDesc']) : '';

        if (empty($id) || empty($title) || empty($category)) {
            http_response_code(400);
            echo json_encode(["message" => "ID, Title, and Category are required."]);
            exit();
        }

        try {
            $benefitsJson = json_encode($benefits);
            $sql = "INSERT INTO treatments (id, title, category, `desc`, details, benefits, image, iconName, subtitle, backDesc)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
            $stmt = $db->prepare($sql);
            $stmt->execute([$id, $title, $category, $desc, $details, $benefitsJson, $image, $iconName, $subtitle, $backDesc]);

            logActivity("Treatment added", "Added " . $title . " under " . $category, "treatment");
            echo json_encode(["success" => true, "id" => $id, "image" => $image]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["message" => "Failed to add treatment: " . $e->getMessage()]);
        }
        break;

    case 'PUT':
        verifyAdminToken(); // Secure endpoint
        if (!isset($_GET['id'])) {
            http_response_code(400);
            echo json_encode(["message" => "Treatment ID is required for update."]);
            exit();
        }
        $targetId = trim((string)$_GET['id']);
        $input = getTreatmentRequestPayload();

        $title = isset($input['title']) ? trim((string)$input['title']) : '';
        $category = isset($input['category']) ? trim((string)$input['category']) : '';
        $desc = isset($input['desc']) ? trim((string)$input['desc']) : '';
        $details = isset($input['details']) ? trim((string)$input['details']) : '';
        $rawBenefits = isset($input['benefits']) ? $input['benefits'] : [];
        if (is_string($rawBenefits)) {
            $decodedB = json_decode($rawBenefits, true);
            $benefits = is_array($decodedB) ? $decodedB : [];
        } else {
            $benefits = is_array($rawBenefits) ? $rawBenefits : [];
        }
        $imageName = isset($input['image_name']) ? (string)$input['image_name'] : $targetId;
        $rawImage = isset($input['image']) && is_string($input['image']) ? trim($input['image']) : '';
        $rawImageB64 = isset($input['image_b64']) && is_string($input['image_b64']) ? trim($input['image_b64']) : '';
        $image = saveTreatmentImageInput($rawImage, $imageName, $rawImageB64);
        $iconName = isset($input['iconName']) ? trim((string)$input['iconName']) : '';
        $subtitle = isset($input['subtitle']) ? trim((string)$input['subtitle']) : '';
        $backDesc = isset($input['backDesc']) ? trim((string)$input['backDesc']) : '';

        if (empty($title) || empty($category)) {
            http_response_code(400);
            echo json_encode(["message" => "Title and Category are required."]);
            exit();
        }

        try {
            $benefitsJson = json_encode($benefits);
            $chk = $db->prepare("SELECT id FROM treatments WHERE id = ? LIMIT 1");
            $chk->execute([$targetId]);
            if ($chk->fetch()) {
                $sql = "UPDATE treatments SET title = ?, category = ?, `desc` = ?, details = ?, benefits = ?, image = ?, iconName = ?, subtitle = ?, backDesc = ? WHERE id = ?";
                $stmt = $db->prepare($sql);
                $stmt->execute([$title, $category, $desc, $details, $benefitsJson, $image, $iconName, $subtitle, $backDesc, $targetId]);
            } else {
                $sql = "INSERT INTO treatments (id, title, category, `desc`, details, benefits, image, iconName, subtitle, backDesc)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
                $stmt = $db->prepare($sql);
                $stmt->execute([$targetId, $title, $category, $desc, $details, $benefitsJson, $image, $iconName, $subtitle, $backDesc]);
            }

            logActivity("Treatment updated", "Updated " . $title . " details", "treatment");
            echo json_encode(["success" => true, "id" => $targetId, "image" => $image, "message" => "Treatment updated successfully."]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["message" => "Failed to update treatment: " . $e->getMessage()]);
        }
        break;

    case 'DELETE':
        verifyAdminToken(); // Secure endpoint
        if (!isset($_GET['id'])) {
            http_response_code(400);
            echo json_encode(["message" => "Treatment ID is required."]);
            exit();
        }
        $id = trim($_GET['id']);
        try {
            $tstmt = $db->prepare("SELECT title FROM treatments WHERE id = ?");
            $tstmt->execute([$id]);
            $tTitle = $tstmt->fetchColumn() ?: $id;

            $stmt = $db->prepare("DELETE FROM treatments WHERE id = ?");
            $stmt->execute([$id]);

            logActivity("Treatment deleted", "Deleted treatment " . $tTitle, "treatment");
            echo json_encode(["success" => true, "message" => "Treatment deleted successfully."]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["message" => "Failed to delete treatment: " . $e->getMessage()]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(["message" => "Method not allowed."]);
        break;
}
