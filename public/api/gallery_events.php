<?php
@ini_set('memory_limit', '256M');
require_once 'db.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];

/**
 * Send UTF-8 safe JSON response and exit cleanly.
 */
function sendJson($payload, $statusCode = 200) {
    http_response_code($statusCode);
    $flags = JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE;
    if (defined('JSON_INVALID_UTF8_SUBSTITUTE')) {
        $flags |= JSON_INVALID_UTF8_SUBSTITUTE;
    }
    $json = json_encode($payload, $flags);
    if ($json === false) {
        http_response_code(500);
        echo json_encode([
            "success" => false,
            "message" => "JSON encoding error: " . json_last_error_msg()
        ]);
    } else {
        echo $json;
    }
    exit();
}

/**
 * Check whether a column exists on a table (with per-request cache).
 */
function hasTableColumn($db, $table, $column, $refresh = false) {
    static $cache = [];
    if (!preg_match('/^[a-zA-Z0-9_]+$/', $table) || !preg_match('/^[a-zA-Z0-9_]+$/', $column)) {
        return false;
    }
    $key = $table . '.' . $column;
    if (!$refresh && array_key_exists($key, $cache)) {
        return $cache[$key];
    }
    try {
        $stmt = $db->query("SHOW COLUMNS FROM `{$table}` LIKE " . $db->quote($column));
        $exists = (bool)$stmt->fetch();
        $cache[$key] = $exists;
        return $exists;
    } catch (Exception $e) {
        $cache[$key] = false;
        return false;
    }
}

/**
 * Self-heal gallery tables and columns safely WITHOUT auto-seeding any old static photos.
 */
function ensureGallerySchema($db) {
    try {
        $db->exec("
            CREATE TABLE IF NOT EXISTS `gallery_events` (
              `id` INT AUTO_INCREMENT PRIMARY KEY,
              `title` VARCHAR(255) NOT NULL,
              `description` TEXT DEFAULT NULL,
              `event_date` VARCHAR(100) DEFAULT NULL,
              `cover_image` MEDIUMTEXT DEFAULT NULL,
              `status` VARCHAR(50) DEFAULT 'published',
              `photos_initialized` TINYINT(1) DEFAULT 1,
              `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

            CREATE TABLE IF NOT EXISTS `gallery_event_photos` (
              `id` INT AUTO_INCREMENT PRIMARY KEY,
              `event_id` INT NOT NULL,
              `image_url` MEDIUMTEXT NOT NULL,
              `caption` VARCHAR(255) DEFAULT NULL,
              `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
              INDEX `idx_gallery_event_id` (`event_id`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

            CREATE TABLE IF NOT EXISTS `gallery_showcase` (
              `id` INT AUTO_INCREMENT PRIMARY KEY,
              `url` MEDIUMTEXT NOT NULL,
              `caption` VARCHAR(255) DEFAULT '',
              `category` VARCHAR(100) DEFAULT 'clinic',
              `type` VARCHAR(50) DEFAULT 'photo',
              `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

            CREATE TABLE IF NOT EXISTS `technology_gallery` (
              `id` INT AUTO_INCREMENT PRIMARY KEY,
              `image_url` MEDIUMTEXT NOT NULL,
              `unit` VARCHAR(100) NOT NULL DEFAULT 'dental-unit',
              `caption` VARCHAR(255) DEFAULT '',
              `is_home_cover` TINYINT(1) NOT NULL DEFAULT 0,
              `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
              INDEX `idx_technology_unit` (`unit`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");

        if (!hasTableColumn($db, 'gallery_events', 'status')) {
            try {
                $db->exec("ALTER TABLE `gallery_events` ADD COLUMN `status` VARCHAR(50) DEFAULT 'published'");
                hasTableColumn($db, 'gallery_events', 'status', true);
            } catch (Exception $e) {
                error_log("Schema add gallery_events.status skipped: " . $e->getMessage());
            }
        }

        if (!hasTableColumn($db, 'gallery_events', 'photos_initialized')) {
            try {
                $db->exec("ALTER TABLE `gallery_events` ADD COLUMN `photos_initialized` TINYINT(1) DEFAULT 1");
                hasTableColumn($db, 'gallery_events', 'photos_initialized', true);
            } catch (Exception $e) {
                error_log("Schema add gallery_events.photos_initialized skipped: " . $e->getMessage());
            }
        }

        // Self-heal: older databases created gallery_event_photos without `caption`
        if (!hasTableColumn($db, 'gallery_event_photos', 'caption')) {
            try {
                $db->exec("ALTER TABLE `gallery_event_photos` ADD COLUMN `caption` VARCHAR(255) DEFAULT NULL");
                hasTableColumn($db, 'gallery_event_photos', 'caption', true);
            } catch (Exception $e) {
                error_log("Schema add gallery_event_photos.caption skipped: " . $e->getMessage());
            }
        }

        // Self-heal: add `is_home_cover` to technology_gallery for pinned homepage unit cards
        if (!hasTableColumn($db, 'technology_gallery', 'is_home_cover')) {
            try {
                $db->exec("ALTER TABLE `technology_gallery` ADD COLUMN `is_home_cover` TINYINT(1) NOT NULL DEFAULT 0 AFTER `caption`");
                hasTableColumn($db, 'technology_gallery', 'is_home_cover', true);
            } catch (Exception $e) {
                error_log("Schema add technology_gallery.is_home_cover skipped: " . $e->getMessage());
            }
        }

        try {
            $db->exec("ALTER TABLE `gallery_events` MODIFY COLUMN `cover_image` MEDIUMTEXT DEFAULT NULL");
            $db->exec("ALTER TABLE `gallery_event_photos` MODIFY COLUMN `image_url` MEDIUMTEXT NOT NULL");
        } catch (Exception $alterEx) {
            // Ignore if already MEDIUMTEXT or restricted
        }
    } catch (Exception $schemaEx) {
        error_log("Gallery schema init note: " . $schemaEx->getMessage());
    }
}

ensureGallerySchema($db);

/**
 * Detect true image extension and MIME type from raw binary bytes strictly via shared validator.
 */
function detectImageFormatFromBytes($bytes) {
    return detectSafeImageFormatFromBytes($bytes);
}

/**
 * Persist validated raster image bytes to webroot /uploads/<subFolder> with 0644 permissions,
 * falling back cleanly to a valid data URI stored in MEDIUMTEXT if disk isn't writable.
 */
function persistImageBytes($bytes, $originalName = '', $prefix = 'event_photo', $subFolder = 'events') {
    $detected = detectSafeImageFormatFromBytes($bytes);
    if (!$detected) {
        error_log("Rejected invalid or unsafe image upload payload.");
        return '';
    }
    $ext = $detected['ext'];
    $mime = $detected['mime'];
    $safeSubFolder = preg_replace('/[^a-zA-Z0-9_\-]/', '', (string)$subFolder) ?: 'events';

    try {
        $uniqueSuffix = time() . '_' . bin2hex(random_bytes(3));
    } catch (Exception $e) {
        $uniqueSuffix = time() . '_' . mt_rand(1000, 9999);
    }

    $filename = $prefix . '_' . $uniqueSuffix . '.' . $ext;
    if (!empty($originalName)) {
        $rawName = pathinfo($originalName, PATHINFO_FILENAME);
        $cleanSlug = preg_replace('/[^a-zA-Z0-9_\-]/', '_', $rawName);
        $cleanSlug = strtolower(trim($cleanSlug, '_'));
        if (!empty($cleanSlug)) {
            $filename = substr($cleanSlug, 0, 50) . '_' . $uniqueSuffix . '.' . $ext;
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
        $uploadDir = $baseUploadDir . '/' . $safeSubFolder;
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
            mirrorUploadFileToBackup($safeSubFolder, $filename, $bytes);
            return '/uploads/' . $safeSubFolder . '/' . $filename;
        }
    }

    // Graceful DB MEDIUMTEXT fallback when shared hosting upload path isn't writable
    error_log("Upload folder not writable; persisting compressed data URI in DB for {$filename}.");
    return 'data:' . $mime . ';base64,' . base64_encode($bytes);
}

/**
 * Normalize image URLs/paths cleanly for both API responses and stored records.
 */
function normalizeApiImageUrl($url) {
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

/**
 * Decode and persist base64/data-URI images OR normalize URL/path strings cleanly.
 */
function saveBase64Image($img, $prefix = 'event_photo', $subFolder = 'events') {
    $imgData = $img;
    $originalName = '';

    if (is_array($img)) {
        $originalName = isset($img['name']) ? $img['name'] : (isset($img['original_name']) ? $img['original_name'] : '');
        $imgData = isset($img['url']) ? $img['url'] : (isset($img['image_url']) ? $img['image_url'] : '');
    }

    if (is_string($imgData)) {
        $imgData = trim($imgData);
    }

    // Handle both data:image/* AND data:application/octet-stream (Windows WebP/JFIF edge case)
    if (is_string($imgData) && preg_match('/^data:(image\/[a-zA-Z0-9.+-]+|application\/octet-stream);base64,/i', $imgData)) {
        $parts = explode(',', $imgData, 2);
        if (count($parts) === 2) {
            $bytes = base64_decode($parts[1], true);
            if ($bytes === false) {
                $bytes = base64_decode($parts[1]);
            }
            if ($bytes !== false && strlen($bytes) > 0) {
                return persistImageBytes($bytes, $originalName, $prefix, $subFolder);
            }
        }
    }

    $raw = is_string($img) ? $img : (is_string($imgData) ? $imgData : '');
    return normalizeApiImageUrl($raw);
}

/**
 * Save a binary file uploaded via multipart/form-data ($_FILES).
 */
function saveUploadedFile($fileInfo, $prefix = 'event_photo', $subFolder = 'events') {
    if (!is_array($fileInfo) || !isset($fileInfo['tmp_name'])) {
        return '';
    }
    if (isset($fileInfo['error']) && intval($fileInfo['error']) !== UPLOAD_ERR_OK) {
        return '';
    }
    $tmpPath = $fileInfo['tmp_name'];
    if (empty($tmpPath) || !is_file($tmpPath)) {
        return '';
    }
    $bytes = @file_get_contents($tmpPath);
    if ($bytes === false || strlen($bytes) === 0) {
        return '';
    }
    $originalName = isset($fileInfo['name']) ? (string)$fileInfo['name'] : '';
    return persistImageBytes($bytes, $originalName, $prefix, $subFolder);
}

/**
 * Flatten PHP $_FILES single/multiple upload structures into a clean list.
 */
function extractUploadedFilesList($fieldNames) {
    $files = [];
    foreach ((array)$fieldNames as $field) {
        if (!isset($_FILES[$field])) {
            continue;
        }
        $entry = $_FILES[$field];
        if (is_array($entry['name'])) {
            $count = count($entry['name']);
            for ($i = 0; $i < $count; $i++) {
                if (intval($entry['error'][$i]) === UPLOAD_ERR_OK && !empty($entry['tmp_name'][$i])) {
                    $files[] = [
                        'name'     => $entry['name'][$i],
                        'type'     => $entry['type'][$i] ?? '',
                        'tmp_name' => $entry['tmp_name'][$i],
                        'error'    => $entry['error'][$i],
                        'size'     => $entry['size'][$i] ?? 0
                    ];
                }
            }
        } else {
            if (intval($entry['error']) === UPLOAD_ERR_OK && !empty($entry['tmp_name'])) {
                $files[] = $entry;
            }
        }
    }
    return $files;
}

/**
 * Remove a local /uploads/... file from disk ONLY if no DB rows still reference it.
 */
function cleanupOrphanUploadFile($db, $imageUrl) {
    if (empty($imageUrl) || !is_string($imageUrl) || strpos($imageUrl, '/uploads/') !== 0) {
        return;
    }
    try {
        $stmt = $db->prepare("SELECT COUNT(*) FROM `gallery_event_photos` WHERE `image_url` = ?");
        $stmt->execute([$imageUrl]);
        if (intval($stmt->fetchColumn()) > 0) {
            return;
        }
        $stmtCover = $db->prepare("SELECT COUNT(*) FROM `gallery_events` WHERE `cover_image` = ?");
        $stmtCover->execute([$imageUrl]);
        if (intval($stmtCover->fetchColumn()) > 0) {
            return;
        }
        $stmtShow = $db->prepare("SELECT COUNT(*) FROM `gallery_showcase` WHERE `url` = ?");
        $stmtShow->execute([$imageUrl]);
        if (intval($stmtShow->fetchColumn()) > 0) {
            return;
        }
        $stmtTech = $db->prepare("SELECT COUNT(*) FROM `technology_gallery` WHERE `image_url` = ?");
        $stmtTech->execute([$imageUrl]);
        if (intval($stmtTech->fetchColumn()) > 0) {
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

/**
 * Read request payload from either JSON body or multipart $_POST form fields.
 */
function getRequestPayload() {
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

$scope = isset($_GET['scope']) ? $_GET['scope'] : 'events';

// =========================================================================
// ADVANCED TECHNOLOGIES GALLERY SCOPE (?scope=technologies)
// =========================================================================
if ($scope === 'technologies') {
    $normalizeTechUnit = function ($raw) {
        $val = strtolower(trim((string)$raw));
        if ($val === 'cosmetic' || $val === 'cosmetic-unit' || strpos($val, 'cosmetic') !== false || strpos($val, 'skin') !== false || strpos($val, 'laser') !== false) {
            return 'cosmetic-unit';
        }
        if ($val === 'body' || $val === 'body-contouring' || $val === 'body-contouring-unit' || strpos($val, 'body') !== false || strpos($val, 'contour') !== false) {
            return 'body-contouring-unit';
        }
        return 'dental-unit';
    };

    $action = isset($_GET['action']) ? $_GET['action'] : '';

    // Allow POST ?scope=technologies&action=update&id=... as WAF-safe alias for PUT
    $techMethod = $method;
    if ($method === 'POST' && $action === 'update' && isset($_GET['id'])) {
        $techMethod = 'PUT';
    }

    switch ($techMethod) {
        case 'GET':
            try {
                $unitParam = isset($_GET['unit']) ? strtolower(trim((string)$_GET['unit'])) : '';
                if (!empty($unitParam) && $unitParam !== 'all') {
                    $cleanUnit = $normalizeTechUnit($unitParam);
                    $stmt = $db->prepare("SELECT * FROM `technology_gallery` WHERE `unit` = ? ORDER BY `id` DESC");
                    $stmt->execute([$cleanUnit]);
                } else {
                    $stmt = $db->query("SELECT * FROM `technology_gallery` ORDER BY `id` DESC");
                }
                $rows = $stmt->fetchAll();
                foreach ($rows as &$row) {
                    $row['id'] = intval($row['id']);
                    $row['image_url'] = normalizeApiImageUrl($row['image_url'] ?? '');
                    $row['unit'] = $normalizeTechUnit($row['unit'] ?? 'dental-unit');
                    $row['caption'] = isset($row['caption']) ? (string)$row['caption'] : '';
                    $row['is_home_cover'] = !empty($row['is_home_cover']) ? 1 : 0;
                }
                sendJson($rows);
            } catch (Exception $e) {
                sendJson(["message" => "Failed to load technology photos: " . $e->getMessage()], 500);
            }
            break;

        case 'POST':
            verifyAdminToken();
            $input = getRequestPayload();

            // Pin (or unpin) a specific technology photo as its unit's homepage card cover
            if ($action === 'set_home_cover') {
                $targetId = isset($_GET['id']) ? intval($_GET['id']) : (isset($input['id']) ? intval($input['id']) : 0);
                if ($targetId <= 0) {
                    sendJson(["message" => "Photo ID is required."], 400);
                }
                $wantCover = true;
                if (array_key_exists('is_home_cover', $input)) {
                    $rawFlag = $input['is_home_cover'];
                    $wantCover = !($rawFlag === false || $rawFlag === 0 || $rawFlag === '0' || $rawFlag === 'false' || $rawFlag === '');
                }
                try {
                    if (!hasTableColumn($db, 'technology_gallery', 'is_home_cover')) {
                        $db->exec("ALTER TABLE `technology_gallery` ADD COLUMN `is_home_cover` TINYINT(1) NOT NULL DEFAULT 0");
                        hasTableColumn($db, 'technology_gallery', 'is_home_cover', true);
                    }
                    $curStmt = $db->prepare("SELECT `id`, `unit`, `image_url`, `caption` FROM `technology_gallery` WHERE `id` = ?");
                    $curStmt->execute([$targetId]);
                    $targetRow = $curStmt->fetch();
                    if (!$targetRow) {
                        sendJson(["message" => "Technology photo not found."], 404);
                    }
                    $targetUnit = $normalizeTechUnit($targetRow['unit'] ?? 'dental-unit');

                    $clearStmt = $db->prepare("UPDATE `technology_gallery` SET `is_home_cover` = 0 WHERE `unit` = ?");
                    $clearStmt->execute([$targetUnit]);

                    $finalFlag = 0;
                    if ($wantCover) {
                        $pinStmt = $db->prepare("UPDATE `technology_gallery` SET `is_home_cover` = 1 WHERE `id` = ?");
                        $pinStmt->execute([$targetId]);
                        $finalFlag = 1;
                    }

                    logActivity(
                        "Technology home cover updated",
                        ($finalFlag ? "Pinned photo #" : "Cleared home cover #") . $targetId . " for " . $targetUnit,
                        "gallery"
                    );
                    sendJson([
                        "success" => true,
                        "item" => [
                            "id" => $targetId,
                            "image_url" => normalizeApiImageUrl($targetRow['image_url'] ?? ''),
                            "unit" => $targetUnit,
                            "caption" => isset($targetRow['caption']) ? (string)$targetRow['caption'] : '',
                            "is_home_cover" => $finalFlag
                        ]
                    ]);
                } catch (Exception $e) {
                    sendJson(["message" => "Failed to update home cover: " . $e->getMessage()], 500);
                }
            }

            // Bulk delete selected technology photos
            if ($action === 'bulk_delete') {
                $ids = isset($input['ids']) && is_array($input['ids']) ? array_values(array_filter(array_map('intval', $input['ids']))) : [];
                if (empty($ids)) {
                    sendJson(["success" => true, "deleted_ids" => []]);
                }
                try {
                    $placeholders = implode(',', array_fill(0, count($ids), '?'));
                    $selStmt = $db->prepare("SELECT `id`, `image_url` FROM `technology_gallery` WHERE `id` IN ({$placeholders})");
                    $selStmt->execute($ids);
                    $rowsToDelete = $selStmt->fetchAll();

                    $delStmt = $db->prepare("DELETE FROM `technology_gallery` WHERE `id` IN ({$placeholders})");
                    $delStmt->execute($ids);

                    foreach ($rowsToDelete as $r) {
                        if (!empty($r['image_url'])) {
                            cleanupOrphanUploadFile($db, $r['image_url']);
                        }
                    }

                    logActivity("Technology photos deleted", "Deleted " . count($rowsToDelete) . " technology photos", "gallery");
                    sendJson(["success" => true, "deleted_ids" => $ids]);
                } catch (Exception $e) {
                    sendJson(["message" => "Failed to delete technology photos: " . $e->getMessage()], 500);
                }
            }

            // Clear all (or one unit)
            if ($action === 'clear_all') {
                $unitParam = isset($_GET['unit']) ? strtolower(trim((string)$_GET['unit'])) : (isset($input['unit']) ? strtolower(trim((string)$input['unit'])) : 'all');
                try {
                    if (!empty($unitParam) && $unitParam !== 'all') {
                        $cleanUnit = $normalizeTechUnit($unitParam);
                        $selStmt = $db->prepare("SELECT `image_url` FROM `technology_gallery` WHERE `unit` = ?");
                        $selStmt->execute([$cleanUnit]);
                        $urls = $selStmt->fetchAll(PDO::FETCH_COLUMN);
                        $delStmt = $db->prepare("DELETE FROM `technology_gallery` WHERE `unit` = ?");
                        $delStmt->execute([$cleanUnit]);
                    } else {
                        $urls = $db->query("SELECT `image_url` FROM `technology_gallery`")->fetchAll(PDO::FETCH_COLUMN);
                        $db->exec("DELETE FROM `technology_gallery`");
                    }
                    foreach ($urls as $u) {
                        if (!empty($u)) cleanupOrphanUploadFile($db, $u);
                    }
                    sendJson(["success" => true, "cleared" => count($urls)]);
                } catch (Exception $e) {
                    sendJson(["message" => "Failed to clear technology photos: " . $e->getMessage()], 500);
                }
            }

            // WAF-safe single technology photo delete
            if ($action === 'delete') {
                $targetId = isset($_GET['id']) ? intval($_GET['id']) : (isset($input['id']) ? intval($input['id']) : 0);
                if ($targetId <= 0) {
                    sendJson(["message" => "Photo ID is required."], 400);
                }
                try {
                    $selStmt = $db->prepare("SELECT `image_url` FROM `technology_gallery` WHERE `id` = ?");
                    $selStmt->execute([$targetId]);
                    $oldUrl = $selStmt->fetchColumn();

                    $stmt = $db->prepare("DELETE FROM `technology_gallery` WHERE `id` = ?");
                    $stmt->execute([$targetId]);

                    if (!empty($oldUrl)) {
                        cleanupOrphanUploadFile($db, $oldUrl);
                    }

                    logActivity("Technology photo deleted", "Deleted technology photo ID " . $targetId, "gallery");
                    sendJson(["success" => true, "id" => $targetId]);
                } catch (Exception $e) {
                    sendJson(["message" => "Failed to delete technology photo: " . $e->getMessage()], 500);
                }
            }

            // Upload one or multiple technology images (multipart files OR JSON URLs/base64)
            $unit = $normalizeTechUnit($input['unit'] ?? ($input['category'] ?? 'dental-unit'));
            $defaultCaption = isset($input['caption']) ? trim((string)$input['caption']) : '';
            $uploadedFiles = extractUploadedFilesList(['photos', 'photo', 'files', 'file', 'image']);
            $inserted = [];

            try {
                $insStmt = $db->prepare("INSERT INTO `technology_gallery` (`image_url`, `unit`, `caption`) VALUES (?, ?, ?)");

                if (!empty($uploadedFiles)) {
                    $captionsArr = [];
                    if (isset($_POST['captions'])) {
                        $captionsArr = is_array($_POST['captions']) ? $_POST['captions'] : (json_decode((string)$_POST['captions'], true) ?: []);
                    }
                    foreach ($uploadedFiles as $idx => $fileEntry) {
                        $savedUrl = saveUploadedFile($fileEntry, 'tech', 'technologies');
                        if (!empty($savedUrl)) {
                            $cap = isset($captionsArr[$idx]) ? trim((string)$captionsArr[$idx]) : $defaultCaption;
                            $insStmt->execute([$savedUrl, $unit, $cap]);
                            $inserted[] = [
                                "id" => intval($db->lastInsertId()),
                                "image_url" => $savedUrl,
                                "unit" => $unit,
                                "caption" => $cap,
                                "is_home_cover" => 0
                            ];
                        }
                    }
                }

                // Also accept JSON batch `photos: [...]` or single `url` / `image_url`
                $jsonPhotos = [];
                if (isset($input['photos']) && is_array($input['photos'])) {
                    $jsonPhotos = $input['photos'];
                } elseif (!empty($input['image_url']) || !empty($input['url'])) {
                    $jsonPhotos = [[
                        'url' => trim((string)($input['image_url'] ?? $input['url'])),
                        'caption' => $defaultCaption,
                        'name' => $input['name'] ?? ''
                    ]];
                }

                foreach ($jsonPhotos as $entry) {
                    $rawUrl = is_array($entry) ? trim((string)($entry['image_url'] ?? ($entry['url'] ?? ''))) : trim((string)$entry);
                    $origName = is_array($entry) ? trim((string)($entry['name'] ?? '')) : '';
                    $cap = is_array($entry) && isset($entry['caption']) ? trim((string)$entry['caption']) : $defaultCaption;
                    $entryUnit = is_array($entry) && !empty($entry['unit']) ? $normalizeTechUnit($entry['unit']) : $unit;
                    if (empty($rawUrl)) continue;
                    $savedUrl = saveBase64Image(['url' => $rawUrl, 'name' => $origName], 'tech', 'technologies');
                    if (!empty($savedUrl)) {
                        $insStmt->execute([$savedUrl, $entryUnit, $cap]);
                        $inserted[] = [
                            "id" => intval($db->lastInsertId()),
                            "image_url" => $savedUrl,
                            "unit" => $entryUnit,
                            "caption" => $cap,
                            "is_home_cover" => 0
                        ];
                    }
                }

                if (empty($inserted)) {
                    sendJson(["message" => "Please select one or more image files from your computer or paste an image URL."], 400);
                }

                logActivity("Technology photos added", "Uploaded " . count($inserted) . " photo(s) to " . $unit, "gallery");
                sendJson([
                    "success" => true,
                    "items" => $inserted,
                    "item" => $inserted[0]
                ]);
            } catch (Exception $e) {
                sendJson(["message" => "Failed to upload technology photo(s): " . $e->getMessage()], 500);
            }
            break;

        case 'PUT':
            verifyAdminToken();
            if (!isset($_GET['id'])) {
                sendJson(["message" => "Photo ID is required."], 400);
            }
            $id = intval($_GET['id']);
            $input = getRequestPayload();
            try {
                $curStmt = $db->prepare("SELECT * FROM `technology_gallery` WHERE `id` = ?");
                $curStmt->execute([$id]);
                $current = $curStmt->fetch();
                if (!$current) {
                    sendJson(["message" => "Technology photo not found."], 404);
                }
                $newUnit = isset($input['unit']) ? $normalizeTechUnit($input['unit']) : $current['unit'];
                $newCaption = array_key_exists('caption', $input) ? trim((string)$input['caption']) : ($current['caption'] ?? '');
                $newUrl = $current['image_url'];
                $uploadedFiles = extractUploadedFilesList(['file', 'image', 'photo']);
                if (!empty($uploadedFiles)) {
                    $uploaded = saveUploadedFile($uploadedFiles[0], 'tech', 'technologies');
                    if (!empty($uploaded)) $newUrl = $uploaded;
                } elseif (!empty($input['image_url']) || !empty($input['url'])) {
                    $candidate = trim((string)($input['image_url'] ?? $input['url']));
                    if ($candidate !== $current['image_url']) {
                        $newUrl = saveBase64Image($candidate, 'tech', 'technologies');
                    }
                }

                $oldUnit = $normalizeTechUnit($current['unit'] ?? 'dental-unit');
                $currentCover = !empty($current['is_home_cover']) ? 1 : 0;
                $hasCoverInput = array_key_exists('is_home_cover', $input);
                if ($hasCoverInput) {
                    $rawFlag = $input['is_home_cover'];
                    $newIsHomeCover = ($rawFlag === true || $rawFlag === 1 || $rawFlag === '1' || $rawFlag === 'true') ? 1 : 0;
                } else {
                    // If moved to a different unit without explicitly pinning, clear cover flag so target unit's cover stays intact
                    $newIsHomeCover = ($newUnit !== $oldUnit) ? 0 : $currentCover;
                }

                if ($newIsHomeCover === 1) {
                    $clearStmt = $db->prepare("UPDATE `technology_gallery` SET `is_home_cover` = 0 WHERE `unit` = ? AND `id` <> ?");
                    $clearStmt->execute([$newUnit, $id]);
                }

                $updStmt = $db->prepare("UPDATE `technology_gallery` SET `image_url` = ?, `unit` = ?, `caption` = ?, `is_home_cover` = ? WHERE `id` = ?");
                $updStmt->execute([$newUrl, $newUnit, $newCaption, $newIsHomeCover, $id]);

                if ($newUrl !== $current['image_url'] && !empty($current['image_url'])) {
                    cleanupOrphanUploadFile($db, $current['image_url']);
                }

                sendJson([
                    "success" => true,
                    "item" => [
                        "id" => $id,
                        "image_url" => $newUrl,
                        "unit" => $newUnit,
                        "caption" => $newCaption,
                        "is_home_cover" => $newIsHomeCover
                    ]
                ]);
            } catch (Exception $e) {
                sendJson(["message" => "Failed to update technology photo: " . $e->getMessage()], 500);
            }
            break;

        case 'DELETE':
            verifyAdminToken();
            if ($action === 'clear_all') {
                $unitParam = isset($_GET['unit']) ? strtolower(trim((string)$_GET['unit'])) : 'all';
                try {
                    if (!empty($unitParam) && $unitParam !== 'all') {
                        $cleanUnit = $normalizeTechUnit($unitParam);
                        $selStmt = $db->prepare("SELECT `image_url` FROM `technology_gallery` WHERE `unit` = ?");
                        $selStmt->execute([$cleanUnit]);
                        $urls = $selStmt->fetchAll(PDO::FETCH_COLUMN);
                        $delStmt = $db->prepare("DELETE FROM `technology_gallery` WHERE `unit` = ?");
                        $delStmt->execute([$cleanUnit]);
                    } else {
                        $urls = $db->query("SELECT `image_url` FROM `technology_gallery`")->fetchAll(PDO::FETCH_COLUMN);
                        $db->exec("DELETE FROM `technology_gallery`");
                    }
                    foreach ($urls as $u) {
                        if (!empty($u)) cleanupOrphanUploadFile($db, $u);
                    }
                    sendJson(["success" => true, "cleared" => count($urls)]);
                } catch (Exception $e) {
                    sendJson(["message" => "Failed to clear technology photos: " . $e->getMessage()], 500);
                }
            }

            // WAF-safe single technology photo delete
            if ($action === 'delete') {
                $targetId = isset($_GET['id']) ? intval($_GET['id']) : (isset($input['id']) ? intval($input['id']) : 0);
                if ($targetId <= 0) {
                    sendJson(["message" => "Photo ID is required."], 400);
                }
                try {
                    $selStmt = $db->prepare("SELECT `image_url` FROM `technology_gallery` WHERE `id` = ?");
                    $selStmt->execute([$targetId]);
                    $oldUrl = $selStmt->fetchColumn();

                    $stmt = $db->prepare("DELETE FROM `technology_gallery` WHERE `id` = ?");
                    $stmt->execute([$targetId]);

                    if (!empty($oldUrl)) {
                        cleanupOrphanUploadFile($db, $oldUrl);
                    }

                    logActivity("Technology photo deleted", "Deleted technology photo ID " . $targetId, "gallery");
                    sendJson(["success" => true, "id" => $targetId]);
                } catch (Exception $e) {
                    sendJson(["message" => "Failed to delete technology photo: " . $e->getMessage()], 500);
                }
            }

            if (!isset($_GET['id'])) {
                sendJson(["message" => "Photo ID is required."], 400);
            }
            $id = intval($_GET['id']);
            try {
                $selStmt = $db->prepare("SELECT `image_url` FROM `technology_gallery` WHERE `id` = ?");
                $selStmt->execute([$id]);
                $oldUrl = $selStmt->fetchColumn();

                $stmt = $db->prepare("DELETE FROM `technology_gallery` WHERE `id` = ?");
                $stmt->execute([$id]);

                if (!empty($oldUrl)) {
                    cleanupOrphanUploadFile($db, $oldUrl);
                }

                logActivity("Technology photo deleted", "Deleted technology photo ID " . $id, "gallery");
                sendJson(["success" => true, "id" => $id]);
            } catch (Exception $e) {
                sendJson(["message" => "Failed to delete technology photo: " . $e->getMessage()], 500);
            }
            break;

        default:
            sendJson(["message" => "Method not allowed."], 405);
            break;
    }
    exit();
}

// =========================================================================
// GENERAL SHOWCASE GALLERY SCOPE (?scope=showcase)
// =========================================================================
if ($scope === 'showcase') {
    switch ($method) {
        case 'GET':
            try {
                $stmt = $db->query("SELECT * FROM `gallery_showcase` ORDER BY `id` DESC");
                $rows = $stmt->fetchAll();
                foreach ($rows as &$row) {
                    $row['id'] = intval($row['id']);
                    $row['url'] = normalizeApiImageUrl($row['url']);
                }
                sendJson($rows);
            } catch (Exception $e) {
                sendJson(["message" => "Failed to load showcase items: " . $e->getMessage()], 500);
            }
            break;

        case 'POST':
            verifyAdminToken();
            $input = getRequestPayload();
            $uploadedFiles = extractUploadedFilesList(['file', 'image', 'photo']);
            $rawUrl = isset($input['url']) ? trim((string)$input['url']) : '';
            $caption = isset($input['caption']) ? trim((string)$input['caption']) : '';
            $category = isset($input['category']) ? trim((string)$input['category']) : 'clinic';
            $type = isset($input['type']) ? trim((string)$input['type']) : 'photo';

            $savedUrl = '';
            if (!empty($uploadedFiles)) {
                $savedUrl = saveUploadedFile($uploadedFiles[0], 'showcase', 'showcase');
            } elseif (!empty($rawUrl)) {
                $savedUrl = saveBase64Image($rawUrl, 'showcase', 'showcase');
            }

            if (empty($savedUrl)) {
                sendJson(["message" => "Please upload an image file from your system or provide an image URL."], 400);
            }

            try {
                $stmt = $db->prepare("INSERT INTO `gallery_showcase` (`url`, `caption`, `category`, `type`) VALUES (?, ?, ?, ?)");
                $stmt->execute([$savedUrl, $caption, $category, $type]);
                $newId = intval($db->lastInsertId());

                logActivity("Showcase photo added", "Added showcase photo: " . ($caption ?: "ID $newId"), "gallery");
                sendJson([
                    "success" => true,
                    "item" => [
                        "id" => $newId,
                        "url" => $savedUrl,
                        "caption" => $caption,
                        "category" => $category,
                        "type" => $type
                    ]
                ]);
            } catch (Exception $e) {
                sendJson(["message" => "Failed to add showcase item: " . $e->getMessage()], 500);
            }
            break;

        case 'PUT':
            verifyAdminToken();
            if (!isset($_GET['id'])) {
                sendJson(["message" => "Showcase item ID is required."], 400);
            }
            $id = intval($_GET['id']);
            $input = getRequestPayload();

            try {
                $curStmt = $db->prepare("SELECT * FROM `gallery_showcase` WHERE `id` = ?");
                $curStmt->execute([$id]);
                $current = $curStmt->fetch();
                if (!$current) {
                    sendJson(["message" => "Showcase item not found."], 404);
                }

                $url = array_key_exists('url', $input) ? saveBase64Image(trim((string)$input['url']), 'showcase', 'showcase') : $current['url'];
                $caption = array_key_exists('caption', $input) ? trim((string)$input['caption']) : $current['caption'];
                $category = array_key_exists('category', $input) ? trim((string)$input['category']) : $current['category'];
                $type = array_key_exists('type', $input) ? trim((string)$input['type']) : $current['type'];

                $stmt = $db->prepare("UPDATE `gallery_showcase` SET `url` = ?, `caption` = ?, `category` = ?, `type` = ? WHERE `id` = ?");
                $stmt->execute([$url, $caption, $category, $type, $id]);

                logActivity("Showcase photo updated", "Updated showcase photo: " . ($caption ?: "ID $id"), "gallery");
                sendJson([
                    "success" => true,
                    "item" => [
                        "id" => $id,
                        "url" => $url,
                        "caption" => $caption,
                        "category" => $category,
                        "type" => $type
                    ]
                ]);
            } catch (Exception $e) {
                sendJson(["message" => "Failed to update showcase item: " . $e->getMessage()], 500);
            }
            break;

        case 'DELETE':
            verifyAdminToken();
            if (!isset($_GET['id'])) {
                sendJson(["message" => "Showcase item ID is required."], 400);
            }
            $id = intval($_GET['id']);
            try {
                $selStmt = $db->prepare("SELECT `url` FROM `gallery_showcase` WHERE `id` = ?");
                $selStmt->execute([$id]);
                $oldUrl = $selStmt->fetchColumn();

                $stmt = $db->prepare("DELETE FROM `gallery_showcase` WHERE `id` = ?");
                $stmt->execute([$id]);

                if (!empty($oldUrl)) {
                    cleanupOrphanUploadFile($db, $oldUrl);
                }

                logActivity("Showcase photo deleted", "Deleted showcase item ID " . $id, "gallery");
                sendJson(["success" => true]);
            } catch (Exception $e) {
                sendJson(["message" => "Failed to delete showcase item: " . $e->getMessage()], 500);
            }
            break;

        default:
            sendJson(["message" => "Method not allowed."], 405);
            break;
    }
    exit();
}

// =========================================================================
// EVENT ALBUMS SCOPE (Default)
// =========================================================================
$hasCaptionCol = hasTableColumn($db, 'gallery_event_photos', 'caption');
$hasPhotosInitCol = hasTableColumn($db, 'gallery_events', 'photos_initialized');
$hasStatusCol = hasTableColumn($db, 'gallery_events', 'status');

switch ($method) {
    case 'GET':
        $wantsAdminView = isset($_GET['admin']) && ($_GET['admin'] === '1' || $_GET['admin'] === 'true');
        $isAdminCheck = $wantsAdminView && isAdminAuthenticated();

        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            try {
                $stmt = $db->prepare("SELECT * FROM `gallery_events` WHERE `id` = ?");
                $stmt->execute([$id]);
                $event = $stmt->fetch();

                if ($event) {
                    $event['id'] = intval($event['id']);
                    $rawStatus = isset($event['status']) ? strtolower(trim((string)$event['status'])) : 'published';
                    $event['status'] = ($rawStatus === 'draft') ? 'draft' : 'published';

                    // Hide draft albums from public visitors (only authenticated admin requests can view drafts)
                    if ($event['status'] === 'draft' && !$isAdminCheck) {
                        sendJson(["message" => "Event not found."], 404);
                    }

                    $event['cover_image'] = normalizeApiImageUrl($event['cover_image'] ?? '');

                    // Column-safe SELECT: works whether or not `caption` column exists
                    $photoSql = $hasCaptionCol
                        ? "SELECT `id`, `image_url`, `caption` FROM `gallery_event_photos` WHERE `event_id` = ? AND `image_url` IS NOT NULL AND TRIM(`image_url`) != '' ORDER BY `id` ASC"
                        : "SELECT `id`, `image_url` FROM `gallery_event_photos` WHERE `event_id` = ? AND `image_url` IS NOT NULL AND TRIM(`image_url`) != '' ORDER BY `id` ASC";
                    $photoStmt = $db->prepare($photoSql);
                    $photoStmt->execute([$id]);
                    $photos = $photoStmt->fetchAll();

                    foreach ($photos as &$p) {
                        $p['id'] = intval($p['id']);
                        $p['image_url'] = normalizeApiImageUrl($p['image_url'] ?? '');
                        if (!array_key_exists('caption', $p)) {
                            $p['caption'] = null;
                        }
                    }

                    $event['photos'] = $photos;
                    $event['photo_count'] = count($photos);
                    sendJson($event);
                } else {
                    sendJson(["message" => "Event not found."], 404);
                }
            } catch (Exception $e) {
                sendJson(["message" => "Failed to fetch event details: " . $e->getMessage()], 500);
            }
        } else {
            try {
                if ($isAdminCheck || !$hasStatusCol) {
                    $sql = "SELECT e.*, COUNT(CASE WHEN p.image_url IS NOT NULL AND TRIM(p.image_url) != '' THEN 1 END) as photo_count
                            FROM `gallery_events` e
                            LEFT JOIN `gallery_event_photos` p ON e.id = p.event_id
                            GROUP BY e.id
                            ORDER BY e.id DESC";
                } else {
                    $sql = "SELECT e.*, COUNT(CASE WHEN p.image_url IS NOT NULL AND TRIM(p.image_url) != '' THEN 1 END) as photo_count
                            FROM `gallery_events` e
                            LEFT JOIN `gallery_event_photos` p ON e.id = p.event_id
                            WHERE e.status IS NULL OR TRIM(e.status) = '' OR LOWER(TRIM(e.status)) = 'published'
                            GROUP BY e.id
                            ORDER BY e.id DESC";
                }

                $stmt = $db->query($sql);
                $rows = $stmt->fetchAll();

                foreach ($rows as &$row) {
                    $row['id'] = intval($row['id']);
                    $row['photo_count'] = intval($row['photo_count']);
                    $rawStatus = isset($row['status']) ? strtolower(trim((string)$row['status'])) : 'published';
                    $row['status'] = ($rawStatus === 'draft') ? 'draft' : 'published';
                    $row['cover_image'] = normalizeApiImageUrl($row['cover_image'] ?? '');
                }
                sendJson($rows);
            } catch (Exception $e) {
                sendJson(["message" => "Failed to load events: " . $e->getMessage()], 500);
            }
        }
        break;

    case 'POST':
        verifyAdminToken();

        $action = isset($_GET['action']) ? $_GET['action'] : '';
        $input = getRequestPayload();

        if ($action === 'add_photos') {
            $eventId = isset($input['event_id']) ? intval($input['event_id']) : (isset($_GET['event_id']) ? intval($_GET['event_id']) : 0);
            $uploadedFiles = extractUploadedFilesList(['photos', 'photo', 'files', 'file']);
            $jsonPhotos = isset($input['photos']) && is_array($input['photos']) ? $input['photos'] : [];

            if ($eventId <= 0 || (empty($uploadedFiles) && empty($jsonPhotos))) {
                sendJson(["message" => "Event ID and at least one photo are required."], 400);
            }

            try {
                $db->beginTransaction();
                $insertSql = $hasCaptionCol
                    ? "INSERT INTO `gallery_event_photos` (`event_id`, `image_url`, `caption`) VALUES (?, ?, ?)"
                    : "INSERT INTO `gallery_event_photos` (`event_id`, `image_url`) VALUES (?, ?)";
                $stmt = $db->prepare($insertSql);
                $insertedPhotos = [];

                // 1. Handle binary multipart file uploads ($_FILES)
                $postCaptions = isset($_POST['captions']) && is_array($_POST['captions']) ? $_POST['captions'] : [];
                foreach ($uploadedFiles as $idx => $fileInfo) {
                    $savedUrl = saveUploadedFile($fileInfo, 'event_photo_' . $eventId, 'events');
                    if (!empty($savedUrl)) {
                        $caption = isset($postCaptions[$idx]) ? trim((string)$postCaptions[$idx]) : null;
                        if ($hasCaptionCol) {
                            $stmt->execute([$eventId, $savedUrl, $caption !== '' ? $caption : null]);
                        } else {
                            $stmt->execute([$eventId, $savedUrl]);
                        }
                        $insertedPhotos[] = [
                            "id" => intval($db->lastInsertId()),
                            "image_url" => $savedUrl,
                            "caption" => $caption !== '' ? $caption : null
                        ];
                    }
                }

                // 2. Handle JSON base64 or direct URL photo payloads
                foreach ($jsonPhotos as $photo) {
                    if (!empty($photo)) {
                        $savedUrl = saveBase64Image($photo, 'event_photo_' . $eventId, 'events');
                        if (!empty($savedUrl)) {
                            $caption = (is_array($photo) && isset($photo['caption'])) ? trim((string)$photo['caption']) : null;
                            if ($hasCaptionCol) {
                                $stmt->execute([$eventId, $savedUrl, $caption !== '' ? $caption : null]);
                            } else {
                                $stmt->execute([$eventId, $savedUrl]);
                            }
                            $insertedPhotos[] = [
                                "id" => intval($db->lastInsertId()),
                                "image_url" => $savedUrl,
                                "caption" => $caption !== '' ? $caption : null
                            ];
                        }
                    }
                }

                // If album currently has no cover image, auto-assign the first uploaded photo as cover
                if (!empty($insertedPhotos)) {
                    $curCoverStmt = $db->prepare("SELECT `cover_image` FROM `gallery_events` WHERE `id` = ?");
                    $curCoverStmt->execute([$eventId]);
                    $curCover = trim((string)$curCoverStmt->fetchColumn());
                    if ($curCover === '') {
                        $db->prepare("UPDATE `gallery_events` SET `cover_image` = ? WHERE `id` = ?")
                           ->execute([$insertedPhotos[0]['image_url'], $eventId]);
                    }
                }

                if ($hasPhotosInitCol) {
                    $db->prepare("UPDATE `gallery_events` SET `photos_initialized` = 1 WHERE `id` = ?")->execute([$eventId]);
                }

                $countStmt = $db->prepare("SELECT COUNT(*) FROM `gallery_event_photos` WHERE `event_id` = ?");
                $countStmt->execute([$eventId]);
                $totalCount = intval($countStmt->fetchColumn());

                $db->commit();

                logActivity("Added photos to event", "Added " . count($insertedPhotos) . " photos to event ID " . $eventId, "gallery");
                sendJson([
                    "success" => true,
                    "photos" => $insertedPhotos,
                    "photo_count" => $totalCount
                ]);
            } catch (Exception $e) {
                if ($db->inTransaction()) {
                    $db->rollBack();
                }
                sendJson(["message" => "Failed to add photos: " . $e->getMessage()], 500);
            }
        } elseif ($action === 'delete_photos') {
            $eventId = isset($input['event_id']) ? intval($input['event_id']) : 0;
            $photoIds = isset($input['photo_ids']) && is_array($input['photo_ids']) ? array_values(array_filter(array_map('intval', $input['photo_ids']))) : [];

            if (empty($photoIds)) {
                sendJson(["message" => "Photo IDs array is required."], 400);
            }

            try {
                $placeholders = implode(',', array_fill(0, count($photoIds), '?'));
                $selStmt = $db->prepare("SELECT `id`, `image_url`, `event_id` FROM `gallery_event_photos` WHERE `id` IN ({$placeholders})");
                $selStmt->execute($photoIds);
                $rowsToDelete = $selStmt->fetchAll();

                $db->beginTransaction();
                $delStmt = $db->prepare("DELETE FROM `gallery_event_photos` WHERE `id` IN ({$placeholders})");
                $delStmt->execute($photoIds);
                $db->commit();

                foreach ($rowsToDelete as $r) {
                    cleanupOrphanUploadFile($db, $r['image_url'] ?? '');
                }

                $totalCount = null;
                if ($eventId > 0) {
                    $countStmt = $db->prepare("SELECT COUNT(*) FROM `gallery_event_photos` WHERE `event_id` = ?");
                    $countStmt->execute([$eventId]);
                    $totalCount = intval($countStmt->fetchColumn());
                }

                logActivity("Bulk deleted event photos", "Deleted " . count($photoIds) . " photos", "gallery");
                sendJson([
                    "success" => true,
                    "deleted_ids" => $photoIds,
                    "photo_count" => $totalCount
                ]);
            } catch (Exception $e) {
                if ($db->inTransaction()) {
                    $db->rollBack();
                }
                sendJson(["message" => "Failed to delete photos: " . $e->getMessage()], 500);
            }
        } elseif ($action === 'update_event') {
            $id = isset($_GET['id']) ? intval($_GET['id']) : (isset($input['id']) ? intval($input['id']) : 0);
            if ($id <= 0) {
                sendJson(["message" => "Event ID is required for update."], 400);
            }

            try {
                $curStmt = $db->prepare("SELECT * FROM `gallery_events` WHERE `id` = ?");
                $curStmt->execute([$id]);
                $current = $curStmt->fetch();

                if (!$current) {
                    sendJson(["message" => "Event not found (ID $id)."], 404);
                }

                $title = array_key_exists('title', $input) ? trim((string)$input['title']) : $current['title'];
                $description = array_key_exists('description', $input) ? trim((string)$input['description']) : ($current['description'] ?: '');
                if (array_key_exists('event_date', $input)) {
                    $event_date = trim((string)$input['event_date']);
                } elseif (array_key_exists('date', $input)) {
                    $event_date = trim((string)$input['date']);
                } else {
                    $event_date = $current['event_date'];
                }

                $rawStatus = array_key_exists('status', $input) && trim((string)$input['status']) !== ''
                    ? strtolower(trim((string)$input['status']))
                    : strtolower(trim((string)($current['status'] ?? 'published')));
                $status = ($rawStatus === 'draft') ? 'draft' : 'published';

                $uploadedCover = extractUploadedFilesList(['cover_image', 'cover']);
                if (!empty($uploadedCover)) {
                    $coverUrl = saveUploadedFile($uploadedCover[0], 'event_cover', 'events');
                } elseif (array_key_exists('cover_image', $input)) {
                    $rawCover = trim((string)$input['cover_image']);
                    $coverUrl = !empty($rawCover) ? saveBase64Image($rawCover, 'event_cover', 'events') : '';
                } elseif (array_key_exists('coverImage', $input)) {
                    $rawCover = trim((string)$input['coverImage']);
                    $coverUrl = !empty($rawCover) ? saveBase64Image($rawCover, 'event_cover', 'events') : '';
                } else {
                    $coverUrl = $current['cover_image'];
                }

                if (empty($title) || empty($event_date)) {
                    sendJson(["message" => "Event Title and Date are required."], 400);
                }

                if ($hasPhotosInitCol && $hasStatusCol) {
                    $sql = "UPDATE `gallery_events` SET `title` = ?, `description` = ?, `event_date` = ?, `cover_image` = ?, `status` = ?, `photos_initialized` = 1 WHERE `id` = ?";
                    $stmt = $db->prepare($sql);
                    $stmt->execute([$title, $description, $event_date, $coverUrl, $status, $id]);
                } elseif ($hasStatusCol) {
                    $sql = "UPDATE `gallery_events` SET `title` = ?, `description` = ?, `event_date` = ?, `cover_image` = ?, `status` = ? WHERE `id` = ?";
                    $stmt = $db->prepare($sql);
                    $stmt->execute([$title, $description, $event_date, $coverUrl, $status, $id]);
                } else {
                    $sql = "UPDATE `gallery_events` SET `title` = ?, `description` = ?, `event_date` = ?, `cover_image` = ? WHERE `id` = ?";
                    $stmt = $db->prepare($sql);
                    $stmt->execute([$title, $description, $event_date, $coverUrl, $id]);
                }

                logActivity("Event updated", "Updated event: " . $title . " (status: " . $status . ")", "gallery");
                sendJson([
                    "success" => true,
                    "id" => $id,
                    "cover_image" => $coverUrl,
                    "status" => $status
                ]);
            } catch (Exception $e) {
                sendJson(["message" => "Failed to update event: " . $e->getMessage()], 500);
            }
        } elseif ($action === 'clear_album_photos') {
            $eventId = isset($input['event_id']) ? intval($input['event_id']) : (isset($_GET['event_id']) ? intval($_GET['event_id']) : 0);
            if ($eventId <= 0) {
                sendJson(["message" => "Event ID is required to clear album photos."], 400);
            }

            try {
                $selStmt = $db->prepare("SELECT `image_url` FROM `gallery_event_photos` WHERE `event_id` = ?");
                $selStmt->execute([$eventId]);
                $oldUrls = $selStmt->fetchAll(PDO::FETCH_COLUMN);

                $db->beginTransaction();
                $delStmt = $db->prepare("DELETE FROM `gallery_event_photos` WHERE `event_id` = ?");
                $delStmt->execute([$eventId]);
                if ($hasPhotosInitCol) {
                    $db->prepare("UPDATE `gallery_events` SET `photos_initialized` = 1 WHERE `id` = ?")->execute([$eventId]);
                }
                $db->commit();

                foreach ($oldUrls as $u) {
                    cleanupOrphanUploadFile($db, $u);
                }

                logActivity("Cleared album photos", "Cleared " . count($oldUrls) . " photos from event ID " . $eventId, "gallery");
                sendJson([
                    "success" => true,
                    "event_id" => $eventId,
                    "cleared_count" => count($oldUrls),
                    "photo_count" => 0
                ]);
            } catch (Exception $e) {
                if ($db->inTransaction()) {
                    $db->rollBack();
                }
                sendJson(["message" => "Failed to clear album photos: " . $e->getMessage()], 500);
            }
        } elseif ($action === 'delete_photo') {
            $photoId = isset($_GET['photo_id']) ? intval($_GET['photo_id']) : (isset($input['photo_id']) ? intval($input['photo_id']) : 0);
            if ($photoId <= 0) {
                sendJson(["message" => "Photo ID is required."], 400);
            }

            try {
                $selStmt = $db->prepare("SELECT `image_url`, `event_id` FROM `gallery_event_photos` WHERE `id` = ?");
                $selStmt->execute([$photoId]);
                $photoRow = $selStmt->fetch();

                $stmt = $db->prepare("DELETE FROM `gallery_event_photos` WHERE `id` = ?");
                $stmt->execute([$photoId]);

                if ($photoRow && !empty($photoRow['image_url'])) {
                    cleanupOrphanUploadFile($db, $photoRow['image_url']);
                }

                $remainingCount = null;
                if ($photoRow && !empty($photoRow['event_id'])) {
                    $cStmt = $db->prepare("SELECT COUNT(*) FROM `gallery_event_photos` WHERE `event_id` = ?");
                    $cStmt->execute([intval($photoRow['event_id'])]);
                    $remainingCount = intval($cStmt->fetchColumn());
                }

                logActivity("Deleted event photo", "Deleted photo ID " . $photoId, "gallery");
                sendJson([
                    "success" => true,
                    "deleted_id" => $photoId,
                    "photo_count" => $remainingCount
                ]);
            } catch (Exception $e) {
                sendJson(["message" => "Failed to delete photo: " . $e->getMessage()], 500);
            }
        } elseif ($action === 'delete_event') {
            $id = isset($_GET['id']) ? intval($_GET['id']) : (isset($input['id']) ? intval($input['id']) : 0);
            if ($id <= 0) {
                sendJson(["message" => "Event ID is required."], 400);
            }
            try {
                $db->beginTransaction();

                $stmt = $db->prepare("SELECT `title`, `cover_image` FROM `gallery_events` WHERE `id` = ?");
                $stmt->execute([$id]);
                $evRow = $stmt->fetch();
                $title = $evRow ? $evRow['title'] : "ID $id";

                $photoUrlsStmt = $db->prepare("SELECT `image_url` FROM `gallery_event_photos` WHERE `event_id` = ?");
                $photoUrlsStmt->execute([$id]);
                $photoUrls = $photoUrlsStmt->fetchAll(PDO::FETCH_COLUMN);

                $db->prepare("DELETE FROM `gallery_event_photos` WHERE `event_id` = ?")->execute([$id]);
                $db->prepare("DELETE FROM `gallery_events` WHERE `id` = ?")->execute([$id]);

                $db->commit();

                foreach ($photoUrls as $pUrl) {
                    cleanupOrphanUploadFile($db, $pUrl);
                }
                if ($evRow && !empty($evRow['cover_image'])) {
                    cleanupOrphanUploadFile($db, $evRow['cover_image']);
                }

                logActivity("Event deleted", "Deleted event: " . $title, "gallery");
                sendJson(["success" => true]);
            } catch (Exception $e) {
                if ($db->inTransaction()) {
                    $db->rollBack();
                }
                sendJson(["message" => "Failed to delete event: " . $e->getMessage()], 500);
            }
        } else {
            $title = isset($input['title']) ? trim((string)$input['title']) : '';
            $description = isset($input['description']) ? trim((string)$input['description']) : '';
            $event_date = isset($input['event_date']) ? trim((string)$input['event_date']) : (isset($input['date']) ? trim((string)$input['date']) : '');
            $cover_image = isset($input['cover_image']) ? trim((string)$input['cover_image']) : (isset($input['coverImage']) ? trim((string)$input['coverImage']) : '');
            $status = isset($input['status']) && $input['status'] !== '' ? trim((string)$input['status']) : 'published';
            $photos = isset($input['photos']) && is_array($input['photos']) ? $input['photos'] : [];
            $uploadedCover = extractUploadedFilesList(['cover_image', 'cover']);
            $uploadedPhotos = extractUploadedFilesList(['photos', 'files']);

            if (empty($title) || empty($event_date)) {
                sendJson(["message" => "Event Title and Date are required."], 400);
            }

            try {
                $db->beginTransaction();

                if (!empty($uploadedCover)) {
                    $coverUrl = saveUploadedFile($uploadedCover[0], 'event_cover', 'events');
                } else {
                    $coverUrl = !empty($cover_image) ? saveBase64Image($cover_image, 'event_cover', 'events') : '';
                }

                if ($hasPhotosInitCol && $hasStatusCol) {
                    $sql = "INSERT INTO `gallery_events` (`title`, `description`, `event_date`, `cover_image`, `status`, `photos_initialized`) VALUES (?, ?, ?, ?, ?, 1)";
                    $stmt = $db->prepare($sql);
                    $stmt->execute([$title, $description, $event_date, $coverUrl, $status]);
                } elseif ($hasStatusCol) {
                    $sql = "INSERT INTO `gallery_events` (`title`, `description`, `event_date`, `cover_image`, `status`) VALUES (?, ?, ?, ?, ?)";
                    $stmt = $db->prepare($sql);
                    $stmt->execute([$title, $description, $event_date, $coverUrl, $status]);
                } else {
                    $sql = "INSERT INTO `gallery_events` (`title`, `description`, `event_date`, `cover_image`) VALUES (?, ?, ?, ?)";
                    $stmt = $db->prepare($sql);
                    $stmt->execute([$title, $description, $event_date, $coverUrl]);
                }

                $eventId = intval($db->lastInsertId());
                $insertedPhotos = [];

                $insertPhotoSql = $hasCaptionCol
                    ? "INSERT INTO `gallery_event_photos` (`event_id`, `image_url`, `caption`) VALUES (?, ?, ?)"
                    : "INSERT INTO `gallery_event_photos` (`event_id`, `image_url`) VALUES (?, ?)";
                $photoStmt = $db->prepare($insertPhotoSql);

                foreach ($uploadedPhotos as $fileInfo) {
                    $savedUrl = saveUploadedFile($fileInfo, 'event_photo_' . $eventId, 'events');
                    if (!empty($savedUrl)) {
                        if ($hasCaptionCol) {
                            $photoStmt->execute([$eventId, $savedUrl, null]);
                        } else {
                            $photoStmt->execute([$eventId, $savedUrl]);
                        }
                        $insertedPhotos[] = [
                            "id" => intval($db->lastInsertId()),
                            "image_url" => $savedUrl,
                            "caption" => null
                        ];
                    }
                }

                foreach ($photos as $photo) {
                    if (!empty($photo)) {
                        $savedUrl = saveBase64Image($photo, 'event_photo_' . $eventId, 'events');
                        if (!empty($savedUrl)) {
                            $caption = (is_array($photo) && isset($photo['caption'])) ? trim((string)$photo['caption']) : null;
                            if ($hasCaptionCol) {
                                $photoStmt->execute([$eventId, $savedUrl, $caption !== '' ? $caption : null]);
                            } else {
                                $photoStmt->execute([$eventId, $savedUrl]);
                            }
                            $insertedPhotos[] = [
                                "id" => intval($db->lastInsertId()),
                                "image_url" => $savedUrl,
                                "caption" => $caption !== '' ? $caption : null
                            ];
                        }
                    }
                }

                if ($coverUrl === '' && !empty($insertedPhotos)) {
                    $coverUrl = $insertedPhotos[0]['image_url'];
                    $db->prepare("UPDATE `gallery_events` SET `cover_image` = ? WHERE `id` = ?")->execute([$coverUrl, $eventId]);
                }

                $db->commit();

                logActivity("New event created", "Created event: " . $title . " with " . count($insertedPhotos) . " photos", "gallery");
                sendJson([
                    "success" => true,
                    "id" => $eventId,
                    "cover_image" => $coverUrl,
                    "status" => $status,
                    "photos" => $insertedPhotos,
                    "photo_count" => count($insertedPhotos)
                ]);
            } catch (Exception $e) {
                if ($db->inTransaction()) {
                    $db->rollBack();
                }
                sendJson(["message" => "Failed to create event: " . $e->getMessage()], 500);
            }
        }
        break;

    case 'PUT':
        verifyAdminToken();

        if (!isset($_GET['id'])) {
            sendJson(["message" => "Event ID is required for update."], 400);
        }

        $id = intval($_GET['id']);
        $input = getRequestPayload();

        try {
            $curStmt = $db->prepare("SELECT * FROM `gallery_events` WHERE `id` = ?");
            $curStmt->execute([$id]);
            $current = $curStmt->fetch();

            if (!$current) {
                sendJson(["message" => "Event not found (ID $id)."], 404);
            }

            $title = array_key_exists('title', $input) ? trim((string)$input['title']) : $current['title'];
            $description = array_key_exists('description', $input) ? trim((string)$input['description']) : ($current['description'] ?: '');
            if (array_key_exists('event_date', $input)) {
                $event_date = trim((string)$input['event_date']);
            } elseif (array_key_exists('date', $input)) {
                $event_date = trim((string)$input['date']);
            } else {
                $event_date = $current['event_date'];
            }
            $rawStatus = array_key_exists('status', $input) && trim((string)$input['status']) !== ''
                ? strtolower(trim((string)$input['status']))
                : strtolower(trim((string)($current['status'] ?? 'published')));
            $status = ($rawStatus === 'draft') ? 'draft' : 'published';

            if (array_key_exists('cover_image', $input)) {
                $rawCover = trim((string)$input['cover_image']);
                $coverUrl = !empty($rawCover) ? saveBase64Image($rawCover, 'event_cover', 'events') : '';
            } elseif (array_key_exists('coverImage', $input)) {
                $rawCover = trim((string)$input['coverImage']);
                $coverUrl = !empty($rawCover) ? saveBase64Image($rawCover, 'event_cover', 'events') : '';
            } else {
                $coverUrl = $current['cover_image'];
            }

            if (empty($title) || empty($event_date)) {
                sendJson(["message" => "Event Title and Date are required."], 400);
            }

            if ($hasPhotosInitCol && $hasStatusCol) {
                $sql = "UPDATE `gallery_events` SET `title` = ?, `description` = ?, `event_date` = ?, `cover_image` = ?, `status` = ?, `photos_initialized` = 1 WHERE `id` = ?";
                $stmt = $db->prepare($sql);
                $stmt->execute([$title, $description, $event_date, $coverUrl, $status, $id]);
            } elseif ($hasStatusCol) {
                $sql = "UPDATE `gallery_events` SET `title` = ?, `description` = ?, `event_date` = ?, `cover_image` = ?, `status` = ? WHERE `id` = ?";
                $stmt = $db->prepare($sql);
                $stmt->execute([$title, $description, $event_date, $coverUrl, $status, $id]);
            } else {
                $sql = "UPDATE `gallery_events` SET `title` = ?, `description` = ?, `event_date` = ?, `cover_image` = ? WHERE `id` = ?";
                $stmt = $db->prepare($sql);
                $stmt->execute([$title, $description, $event_date, $coverUrl, $id]);
            }

            logActivity("Event updated", "Updated event: " . $title . " (status: " . $status . ")", "gallery");
            sendJson([
                "success" => true,
                "id" => $id,
                "cover_image" => $coverUrl,
                "status" => $status
            ]);
        } catch (Exception $e) {
            sendJson(["message" => "Failed to update event: " . $e->getMessage()], 500);
        }
        break;

    case 'DELETE':
        verifyAdminToken();

        $action = isset($_GET['action']) ? $_GET['action'] : '';

        if ($action === 'clear_album_photos') {
            $eventId = isset($_GET['event_id']) ? intval($_GET['event_id']) : (isset($_GET['id']) ? intval($_GET['id']) : 0);
            if ($eventId <= 0) {
                sendJson(["message" => "Event ID is required."], 400);
            }

            try {
                $selStmt = $db->prepare("SELECT `image_url` FROM `gallery_event_photos` WHERE `event_id` = ?");
                $selStmt->execute([$eventId]);
                $oldUrls = $selStmt->fetchAll(PDO::FETCH_COLUMN);

                $db->beginTransaction();
                $delStmt = $db->prepare("DELETE FROM `gallery_event_photos` WHERE `event_id` = ?");
                $delStmt->execute([$eventId]);
                if ($hasPhotosInitCol) {
                    $db->prepare("UPDATE `gallery_events` SET `photos_initialized` = 1 WHERE `id` = ?")->execute([$eventId]);
                }
                $db->commit();

                foreach ($oldUrls as $u) {
                    cleanupOrphanUploadFile($db, $u);
                }

                logActivity("Cleared album photos", "Cleared " . count($oldUrls) . " photos from event ID " . $eventId, "gallery");
                sendJson([
                    "success" => true,
                    "event_id" => $eventId,
                    "cleared_count" => count($oldUrls),
                    "photo_count" => 0
                ]);
            } catch (Exception $e) {
                if ($db->inTransaction()) {
                    $db->rollBack();
                }
                sendJson(["message" => "Failed to clear album photos: " . $e->getMessage()], 500);
            }
        } elseif ($action === 'delete_photo') {
            $photoId = isset($_GET['photo_id']) ? intval($_GET['photo_id']) : 0;
            if ($photoId <= 0) {
                sendJson(["message" => "Photo ID is required."], 400);
            }

            try {
                $selStmt = $db->prepare("SELECT `image_url`, `event_id` FROM `gallery_event_photos` WHERE `id` = ?");
                $selStmt->execute([$photoId]);
                $photoRow = $selStmt->fetch();

                $stmt = $db->prepare("DELETE FROM `gallery_event_photos` WHERE `id` = ?");
                $stmt->execute([$photoId]);

                if ($photoRow && !empty($photoRow['image_url'])) {
                    cleanupOrphanUploadFile($db, $photoRow['image_url']);
                }

                $remainingCount = null;
                if ($photoRow && !empty($photoRow['event_id'])) {
                    $cStmt = $db->prepare("SELECT COUNT(*) FROM `gallery_event_photos` WHERE `event_id` = ?");
                    $cStmt->execute([intval($photoRow['event_id'])]);
                    $remainingCount = intval($cStmt->fetchColumn());
                }

                logActivity("Deleted event photo", "Deleted photo ID " . $photoId, "gallery");
                sendJson([
                    "success" => true,
                    "deleted_id" => $photoId,
                    "photo_count" => $remainingCount
                ]);
            } catch (Exception $e) {
                sendJson(["message" => "Failed to delete photo: " . $e->getMessage()], 500);
            }
        } else {
            if (!isset($_GET['id'])) {
                sendJson(["message" => "Event ID is required."], 400);
            }

            $id = intval($_GET['id']);
            try {
                $db->beginTransaction();

                $stmt = $db->prepare("SELECT `title`, `cover_image` FROM `gallery_events` WHERE `id` = ?");
                $stmt->execute([$id]);
                $evRow = $stmt->fetch();
                $title = $evRow ? $evRow['title'] : "ID $id";

                $photoUrlsStmt = $db->prepare("SELECT `image_url` FROM `gallery_event_photos` WHERE `event_id` = ?");
                $photoUrlsStmt->execute([$id]);
                $photoUrls = $photoUrlsStmt->fetchAll(PDO::FETCH_COLUMN);

                $delPhotosStmt = $db->prepare("DELETE FROM `gallery_event_photos` WHERE `event_id` = ?");
                $delPhotosStmt->execute([$id]);

                $delEventStmt = $db->prepare("DELETE FROM `gallery_events` WHERE `id` = ?");
                $delEventStmt->execute([$id]);

                $db->commit();

                foreach ($photoUrls as $pUrl) {
                    cleanupOrphanUploadFile($db, $pUrl);
                }
                if ($evRow && !empty($evRow['cover_image'])) {
                    cleanupOrphanUploadFile($db, $evRow['cover_image']);
                }

                logActivity("Event deleted", "Deleted event: " . $title, "gallery");
                sendJson(["success" => true]);
            } catch (Exception $e) {
                if ($db->inTransaction()) {
                    $db->rollBack();
                }
                sendJson(["message" => "Failed to delete event: " . $e->getMessage()], 500);
            }
        }
        break;

    default:
        sendJson(["message" => "Method not allowed."], 405);
        break;
}
