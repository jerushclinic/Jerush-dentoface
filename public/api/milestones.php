<?php
@ini_set('memory_limit', '256M');
require_once 'db.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];
$action = isset($_GET['action']) ? strtolower(trim((string)$_GET['action'])) : '';

function sendMilestoneJson($payload, $statusCode = 200) {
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

function getMilestonePayload() {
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

function normalizeMilestoneImageUrl($url) {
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

function persistMilestoneImageBytes($bytes, $originalName = '') {
    $detected = detectSafeImageFormatFromBytes($bytes);
    if (!$detected) {
        error_log("Rejected invalid milestone image upload payload.");
        return '';
    }
    $ext = $detected['ext'];
    $mime = $detected['mime'];

    try {
        $uniqueSuffix = time() . '_' . bin2hex(random_bytes(3));
    } catch (Exception $e) {
        $uniqueSuffix = time() . '_' . mt_rand(1000, 9999);
    }

    $filename = 'milestone_' . $uniqueSuffix . '.' . $ext;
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
        $uploadDir = $baseUploadDir . '/milestones';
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
            return '/uploads/milestones/' . $filename;
        }
    }

    return 'data:' . $mime . ';base64,' . base64_encode($bytes);
}

function saveMilestoneSingleImage($rawValue, $originalName = '') {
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
                return persistMilestoneImageBytes($bytes, $originalName);
            }
        }
    }

    return normalizeMilestoneImageUrl($trimmed);
}

function normalizeAndPersistPhotos($rawPhotos) {
    if (is_string($rawPhotos)) {
        $decoded = json_decode($rawPhotos, true);
        $rawPhotos = is_array($decoded) ? $decoded : [];
    }
    if (!is_array($rawPhotos)) {
        return [];
    }

    $result = [];
    foreach ($rawPhotos as $idx => $item) {
        if (is_string($item)) {
            $url = saveMilestoneSingleImage($item, "photo_{$idx}");
            if ($url !== '') {
                $result[] = [
                    'id' => intval(round(microtime(true) * 1000)) + $idx,
                    'image_url' => $url,
                    'caption' => ''
                ];
            }
            continue;
        }
        if (is_array($item)) {
            $rawUrl = $item['image_url'] ?? ($item['url'] ?? '');
            $savedUrl = saveMilestoneSingleImage((string)$rawUrl, $item['name'] ?? "photo_{$idx}");
            if ($savedUrl !== '') {
                $result[] = [
                    'id' => isset($item['id']) && is_numeric($item['id']) ? intval($item['id']) : (intval(round(microtime(true) * 1000)) + $idx),
                    'image_url' => $savedUrl,
                    'caption' => isset($item['caption']) ? trim((string)$item['caption']) : ''
                ];
            }
        }
    }
    return $result;
}

function ensureMilestonesSchema($db) {
    try {
        $db->exec("
            CREATE TABLE IF NOT EXISTS `milestones` (
              `id` INT AUTO_INCREMENT PRIMARY KEY,
              `year` VARCHAR(50) NOT NULL,
              `title` VARCHAR(255) NOT NULL,
              `subtitle` VARCHAR(255) DEFAULT '',
              `description` TEXT DEFAULT NULL,
              `cover_image` MEDIUMTEXT DEFAULT NULL,
              `photos` LONGTEXT DEFAULT NULL,
              `sort_order` INT NOT NULL DEFAULT 0,
              `is_visible` TINYINT(1) NOT NULL DEFAULT 1,
              `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
              `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
              INDEX `idx_milestones_order` (`sort_order`, `id`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

            CREATE TABLE IF NOT EXISTS `milestones_meta` (
              `id` TINYINT PRIMARY KEY,
              `initialized` TINYINT(1) NOT NULL DEFAULT 0,
              `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");
    } catch (Exception $e) {
        error_log("Milestones schema init note: " . $e->getMessage());
    }
}

function formatMilestoneRow($row) {
    $photosRaw = [];
    if (!empty($row['photos'])) {
        $decoded = json_decode($row['photos'], true);
        if (is_array($decoded)) {
            foreach ($decoded as $idx => $p) {
                if (is_string($p) && trim($p) !== '') {
                    $photosRaw[] = ['id' => $idx + 1, 'image_url' => normalizeMilestoneImageUrl($p), 'caption' => ''];
                } elseif (is_array($p) && !empty($p['image_url'])) {
                    $photosRaw[] = [
                        'id' => isset($p['id']) ? intval($p['id']) : ($idx + 1),
                        'image_url' => normalizeMilestoneImageUrl($p['image_url']),
                        'caption' => isset($p['caption']) ? (string)$p['caption'] : ''
                    ];
                }
            }
        }
    }

    $cover = normalizeMilestoneImageUrl($row['cover_image'] ?? '');
    if ($cover === '' && count($photosRaw) > 0) {
        $cover = $photosRaw[0]['image_url'];
    }

    return [
        'id' => intval($row['id']),
        'year' => isset($row['year']) ? (string)$row['year'] : '',
        'title' => isset($row['title']) ? (string)$row['title'] : '',
        'subtitle' => isset($row['subtitle']) ? (string)$row['subtitle'] : '',
        'description' => isset($row['description']) ? (string)$row['description'] : '',
        'cover_image' => $cover,
        'photos' => $photosRaw,
        'photo_count' => count($photosRaw),
        'sort_order' => intval($row['sort_order'] ?? 0),
        'is_visible' => !empty($row['is_visible']),
        'created_at' => $row['created_at'] ?? null,
        'updated_at' => $row['updated_at'] ?? null
    ];
}

function getDefaultSeedMilestones() {
    return [
        [
            'year' => '2007',
            'title' => 'First Floor Expansion',
            'subtitle' => 'Thuckalay Founding Clinic',
            'description' => 'Expanded our foundational clinical facility in Thuckalay onto a dedicated upper floor, adding multiple consultation and treatment suites to welcome families across Kanyakumari district.',
            'cover_image' => '/images/events/jerushaligne-opening-event/jerush-ground-floor.webp',
            'photos' => [
                ['id' => 101, 'image_url' => '/images/events/jerushaligne-opening-event/jerush-ground-floor.webp', 'caption' => 'Ground & First Floor Reception Evolution'],
                ['id' => 102, 'image_url' => '/images/events/jerushaligne-opening-event/jerush-outdoor.webp', 'caption' => 'Thuckalay Clinical Campus Frontage'],
                ['id' => 103, 'image_url' => '/images/events/jerushaligne-opening-event/jerush-patient-waiting-area.webp', 'caption' => 'Family Patient Reception Area']
            ],
            'sort_order' => 1
        ],
        [
            'year' => '2008',
            'title' => 'Our Own Building',
            'subtitle' => 'Thuckalay Permanent Headquarters',
            'description' => 'Inaugurated our purpose-built standalone Jerush Dental Clinic building near Thuckalay Bus Stand, uniting specialized dental care with compassionate hospitality.',
            'cover_image' => '/images/events/jerushaligne-opening-event/jerush-thuckaly-entrance.webp',
            'photos' => [
                ['id' => 201, 'image_url' => '/images/events/jerushaligne-opening-event/jerush-thuckaly-entrance.webp', 'caption' => 'Jerush Flagship Campus Entrance in Thuckalay'],
                ['id' => 202, 'image_url' => '/images/infrastructure/centres-of-excellence.webp', 'caption' => 'Dedicated Multi-Speciality Dental Hospital Exterior'],
                ['id' => 203, 'image_url' => '/images/events/jerushaligne-opening-event/jerush-chapel.webp', 'caption' => 'Quiet Prayer & Reflection Space Inside Campus']
            ],
            'sort_order' => 2
        ],
        [
            'year' => '2010',
            'title' => 'Embracing New Technology',
            'subtitle' => 'Digital Diagnostics & Radiology',
            'description' => 'Commissioned high-precision 3D CBCT imaging, digital radiography, and modern endodontic equipment—bringing accurate, radiation-safe diagnostics to South Tamil Nadu.',
            'cover_image' => '/images/equipments/dental/cbct-room.webp',
            'photos' => [
                ['id' => 301, 'image_url' => '/images/equipments/dental/cbct-room.webp', 'caption' => '3D CBCT & Digital OPG Diagnostic Suite'],
                ['id' => 302, 'image_url' => '/images/equipments/dental/mini-x-ray-device.webp', 'caption' => 'Precision Portable Digital Intraoral X-Ray Unit'],
                ['id' => 303, 'image_url' => '/images/equipments/dental/fujifilm-fryPix-edge-printer.webp', 'caption' => 'High-Resolution Fujifilm DryPix Imaging Output'],
                ['id' => 304, 'image_url' => '/images/equipments/dental/fujifilm-dryPix-touchscreen-control-panel.webp', 'caption' => 'Digital Radiology Workstation']
            ],
            'sort_order' => 3
        ],
        [
            'year' => '2015',
            'title' => 'Chennai – First Phase',
            'subtitle' => 'Adyar Regional Centre Launch',
            'description' => 'Extended Jerush healthcare excellence to Adyar, Chennai—making specialist implantology, orthodontics, and aesthetic smile designing accessible in the metro.',
            'cover_image' => '/images/infrastructure/modern-outpatient.webp',
            'photos' => [
                ['id' => 401, 'image_url' => '/images/infrastructure/modern-outpatient.webp', 'caption' => 'Chennai Modern Outpatient Clinical Lounge'],
                ['id' => 402, 'image_url' => '/images/equipments/dental/modern-dental-clinic-operatory.webp', 'caption' => 'Specialist Operatory Suite in Adyar'],
                ['id' => 403, 'image_url' => '/images/equipments/dental/dental-chair.webp', 'caption' => 'Ergonomic Patient Treatment Bay']
            ],
            'sort_order' => 4
        ],
        [
            'year' => '2017',
            'title' => 'Thuckalay Building Expansion',
            'subtitle' => 'Multi-Storey Clinical Hub',
            'description' => 'Expanded the Thuckalay Headquarters into a spacious multi-floor medical complex featuring dedicated surgical theatres, inpatient recovery suites, and specialty wings.',
            'cover_image' => '/images/events/jerushaligne-opening-event/jerush-second-floor.webp',
            'photos' => [
                ['id' => 501, 'image_url' => '/images/events/jerushaligne-opening-event/jerush-second-floor.webp', 'caption' => 'Expanded Multi-Speciality Second Floor Wing'],
                ['id' => 502, 'image_url' => '/images/events/jerushaligne-opening-event/jerush-escalator.webp', 'caption' => 'Accessible Internal Patient Lift & Hallways'],
                ['id' => 503, 'image_url' => '/images/infrastructure/ip-op-facilities.webp', 'caption' => 'Integrated IP & OP Surgical Support Suites'],
                ['id' => 504, 'image_url' => '/images/infrastructure/bed-facility.webp', 'caption' => 'Post-Procedure Patient Recovery Suites']
            ],
            'sort_order' => 5
        ],
        [
            'year' => '2022',
            'title' => 'Cosmetic Centre Expansion',
            'subtitle' => 'Laser Skin, Hair & Aesthetics',
            'description' => 'A new chapter in cosmetic care at Thuckalay with the expansion of Jerush Cosmetic Centre—introducing US-FDA laser dermatology, hair restoration, and body contouring suites.',
            'cover_image' => '/images/equipments/dental/modern-dental-space.webp',
            'photos' => [
                ['id' => 601, 'image_url' => '/images/equipments/dental/modern-dental-space.webp', 'caption' => 'Cosmetic & Aesthetic Consultation Operatory'],
                ['id' => 602, 'image_url' => '/images/equipments/cosmetic/pico-laser-machine-full-view.webp', 'caption' => 'US-FDA Approved Pico Laser Aesthetic Wing'],
                ['id' => 603, 'image_url' => '/images/equipments/cosmetic/rosch-rf-cautery-machine.webp', 'caption' => 'Precision RF & Dermatological Treatment Console'],
                ['id' => 604, 'image_url' => '/images/equipments/body/cryolipolysis-body-contouring-machine.webp', 'caption' => 'Non-Surgical Body Sculpting & Cryolipolysis Suite'],
                ['id' => 605, 'image_url' => '/images/infrastructure/superior-patient-care.webp', 'caption' => 'Warm Hospitality & Aesthetic Lounge'],
                ['id' => 606, 'image_url' => '/images/infrastructure/sterile-operatory-suites.webp', 'caption' => 'Class-B Sterile Aesthetic Procedure Room']
            ],
            'sort_order' => 6
        ],
        [
            'year' => '2023',
            'title' => 'Chennai – Second Phase',
            'subtitle' => 'Shastri Nagar Growth Phase',
            'description' => 'Scaled Chennai operations with advanced multi-chair treatment bays, dedicated pediatric & orthodontic care rooms, and NRI medical tourism coordination.',
            'cover_image' => '/images/equipments/dental/advance-dental-chair.webp',
            'photos' => [
                ['id' => 701, 'image_url' => '/images/equipments/dental/advance-dental-chair.webp', 'caption' => 'Advanced Chennai Clinical Suite'],
                ['id' => 702, 'image_url' => '/images/equipments/dental/pediatric-dental-department-room.webp', 'caption' => 'Dedicated Child-Friendly Pediatric Room'],
                ['id' => 703, 'image_url' => '/images/equipments/cosmetic/pico-laser-machine.webp', 'caption' => 'Laser Dermatology & Skin Care Integration']
            ],
            'sort_order' => 7
        ],
        [
            'year' => '2024',
            'title' => 'A New Beginning in Trichy',
            'subtitle' => 'Central Tamil Nadu Centre',
            'description' => 'Launched our Trichy Regional Centre of Excellence, bringing painless laser dentistry, digital clear aligners, hair care, and skin rejuvenation closer to families in Central Tamil Nadu.',
            'cover_image' => '/images/events/jerushaligne-opening-event/jerush-doctors-trichy.webp',
            'photos' => [
                ['id' => 801, 'image_url' => '/images/events/jerushaligne-opening-event/jerush-doctors-trichy.webp', 'caption' => 'Specialist Clinical Leadership Team in Trichy'],
                ['id' => 802, 'image_url' => '/images/equipments/dental/dental-clinic-unit.webp', 'caption' => 'Integrated Digital Dental Suite in Trichy'],
                ['id' => 803, 'image_url' => '/images/infrastructure/modern-outpatient.webp', 'caption' => 'Patient Consultation & Reception Area']
            ],
            'sort_order' => 8
        ],
        [
            'year' => '2024',
            'title' => 'Chennai – Third Phase',
            'subtitle' => 'Digital CAD/CAM & Surgical Upgrade',
            'description' => 'Upgraded Chennai facilities with chairside CEREC digital milling, zirconia sintering workflows, and comprehensive non-surgical aesthetic technologies.',
            'cover_image' => '/images/equipments/dental/cerec-primemill-dental-milling-machine.webp',
            'photos' => [
                ['id' => 901, 'image_url' => '/images/equipments/dental/cerec-primemill-dental-milling-machine.webp', 'caption' => 'Chairside CEREC Primemill Digital Prosthodontics'],
                ['id' => 902, 'image_url' => '/images/equipments/dental/zirconia-milling-machine.webp', 'caption' => 'Precision Zirconia Crown & Veneer Fabrication'],
                ['id' => 903, 'image_url' => '/images/equipments/dental/dental-sintering-unit.webp', 'caption' => 'In-House Ceramic Glazing & Sintering Lab'],
                ['id' => 904, 'image_url' => '/images/equipments/body/cryolipolysis-rf-console-system.webp', 'caption' => 'Modern Body Aesthetics & Contouring Wing']
            ],
            'sort_order' => 9
        ],
        [
            'year' => '2026',
            'title' => 'Jerushaligne Manufacturing Unit',
            'subtitle' => 'In-House 3D Aligner Production Hub',
            'description' => 'Marked a bold new era with our Advanced Dental & Cosmetic Unit and the full-scale Jerushaligne Clear Aligner Manufacturing Unit delivering custom 3D orthodontic aligners.',
            'cover_image' => '/images/events/jerushaligne-opening-event/jerushaligne-clear-aligners-unit-open.webp',
            'photos' => [
                ['id' => 1001, 'image_url' => '/images/events/jerushaligne-opening-event/jerushaligne-clear-aligners-unit-open.webp', 'caption' => 'Inauguration of the Jerushaligne Clear Aligner Facility'],
                ['id' => 1002, 'image_url' => '/images/equipments/dental/clear-aligner-manufacturing-unit.webp', 'caption' => 'High-Precision 3D Aligner Production Line'],
                ['id' => 1003, 'image_url' => '/images/events/jerushaligne-opening-event/clear-aligner-sheet-printing-unit.webp', 'caption' => 'Automated 3D Arch Model Printing Bay'],
                ['id' => 1004, 'image_url' => '/images/events/jerushaligne-opening-event/clear-aligner-thermo-unit.webp', 'caption' => 'Biocompatible Aligner Thermoforming Station'],
                ['id' => 1005, 'image_url' => '/images/events/jerushaligne-opening-event/clear-aligner-jerushaligne-drilling-unit.webp', 'caption' => 'Precision Laser Trimming & Finishing Unit'],
                ['id' => 1006, 'image_url' => '/images/events/jerushaligne-opening-event/ceramic-teeth-manufacturing-unit.webp', 'caption' => 'Integrated Digital Dental Prosthesis Lab'],
                ['id' => 1007, 'image_url' => '/images/events/jerushaligne-opening-event/jerushaligne-manufacturing-units-open.webp', 'caption' => 'Leadership Ribbon Cutting at the Manufacturing Unit']
            ],
            'sort_order' => 10
        ]
    ];
}

function seedDefaultMilestonesIfUninitialized($db, $force = false) {
    $metaStmt = $db->query("SELECT `initialized` FROM `milestones_meta` WHERE `id` = 1");
    $meta = $metaStmt ? $metaStmt->fetch() : null;
    $countStmt = $db->query("SELECT COUNT(*) FROM `milestones`");
    $count = $countStmt ? intval($countStmt->fetchColumn()) : 0;

    if (!$force && $meta && intval($meta['initialized']) === 1) {
        return;
    }
    if (!$force && $count > 0) {
        $db->exec("INSERT INTO `milestones_meta` (`id`, `initialized`) VALUES (1, 1) ON DUPLICATE KEY UPDATE `initialized` = 1");
        return;
    }

    if ($force) {
        $db->exec("DELETE FROM `milestones`");
    }

    $insertStmt = $db->prepare("
        INSERT INTO `milestones` (`year`, `title`, `subtitle`, `description`, `cover_image`, `photos`, `sort_order`, `is_visible`)
        VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    ");

    foreach (getDefaultSeedMilestones() as $item) {
        $insertStmt->execute([
            $item['year'],
            $item['title'],
            $item['subtitle'],
            $item['description'],
            $item['cover_image'],
            json_encode($item['photos'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
            $item['sort_order']
        ]);
    }

    $db->exec("INSERT INTO `milestones_meta` (`id`, `initialized`) VALUES (1, 1) ON DUPLICATE KEY UPDATE `initialized` = 1");
}

ensureMilestonesSchema($db);
seedDefaultMilestonesIfUninitialized($db, false);

// Route WAF-safe POST actions cleanly
$effectiveMethod = $method;
if ($method === 'POST') {
    if ($action === 'update') {
        $effectiveMethod = 'PUT';
    } elseif ($action === 'delete') {
        $effectiveMethod = 'DELETE';
    }
}

if ($effectiveMethod === 'GET') {
    $includeHidden = isset($_GET['admin']) && intval($_GET['admin']) === 1 && isAdminAuthenticated();
    $sql = $includeHidden
        ? "SELECT * FROM `milestones` ORDER BY `sort_order` ASC, `id` ASC"
        : "SELECT * FROM `milestones` WHERE `is_visible` = 1 ORDER BY `sort_order` ASC, `id` ASC";
    try {
        $rows = $db->query($sql)->fetchAll();
        $out = [];
        foreach ($rows as $row) {
            $out[] = formatMilestoneRow($row);
        }
        sendMilestoneJson($out);
    } catch (Exception $e) {
        sendMilestoneJson(["success" => false, "message" => $e->getMessage()], 500);
    }
}

if ($method === 'POST' && $action === 'seed') {
    verifyAdminToken();
    try {
        seedDefaultMilestonesIfUninitialized($db, true);
        $rows = $db->query("SELECT * FROM `milestones` ORDER BY `sort_order` ASC, `id` ASC")->fetchAll();
        $out = array_map('formatMilestoneRow', $rows);
        logActivity("Milestones reset", "Restored default heritage milestones", "milestones");
        sendMilestoneJson(["success" => true, "milestones" => $out]);
    } catch (Exception $e) {
        sendMilestoneJson(["success" => false, "message" => "Failed to restore defaults: " . $e->getMessage()], 500);
    }
}

if ($method === 'POST' && $action === 'reorder') {
    verifyAdminToken();
    $input = getMilestonePayload();
    $items = isset($input['items']) && is_array($input['items']) ? $input['items'] : [];
    try {
        $stmt = $db->prepare("UPDATE `milestones` SET `sort_order` = ? WHERE `id` = ?");
        foreach ($items as $entry) {
            if (isset($entry['id']) && isset($entry['sort_order'])) {
                $stmt->execute([intval($entry['sort_order']), intval($entry['id'])]);
            }
        }
        logActivity("Milestones reordered", "Updated timeline ordering", "milestones");
        sendMilestoneJson(["success" => true, "message" => "Order updated successfully."]);
    } catch (Exception $e) {
        sendMilestoneJson(["success" => false, "message" => "Reorder failed: " . $e->getMessage()], 500);
    }
}

if ($effectiveMethod === 'POST') {
    verifyAdminToken();
    $input = getMilestonePayload();

    $year = isset($input['year']) ? trim((string)$input['year']) : '';
    $title = isset($input['title']) ? trim((string)$input['title']) : '';
    $subtitle = isset($input['subtitle']) ? trim((string)$input['subtitle']) : '';
    $description = isset($input['description']) ? trim((string)$input['description']) : '';
    $sortOrder = isset($input['sort_order']) ? intval($input['sort_order']) : 0;
    $isVisible = isset($input['is_visible']) ? (filter_var($input['is_visible'], FILTER_VALIDATE_BOOLEAN) ? 1 : 0) : 1;

    if ($year === '' || $title === '') {
        sendMilestoneJson(["success" => false, "message" => "Year and Title are required."], 400);
    }

    if ($sortOrder <= 0) {
        $maxStmt = $db->query("SELECT COALESCE(MAX(`sort_order`), 0) FROM `milestones`");
        $sortOrder = intval($maxStmt->fetchColumn()) + 1;
    }

    $coverImage = saveMilestoneSingleImage((string)($input['cover_image'] ?? ''), $title . '_cover');
    $photos = normalizeAndPersistPhotos($input['photos'] ?? []);
    if ($coverImage === '' && count($photos) > 0) {
        $coverImage = $photos[0]['image_url'];
    } elseif ($coverImage !== '' && count($photos) === 0) {
        $photos = [['id' => 1, 'image_url' => $coverImage, 'caption' => $title]];
    }

    try {
        $stmt = $db->prepare("
            INSERT INTO `milestones` (`year`, `title`, `subtitle`, `description`, `cover_image`, `photos`, `sort_order`, `is_visible`)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([
            $year,
            $title,
            $subtitle,
            $description,
            $coverImage,
            json_encode($photos, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
            $sortOrder,
            $isVisible
        ]);
        $newId = intval($db->lastInsertId());
        $db->exec("INSERT INTO `milestones_meta` (`id`, `initialized`) VALUES (1, 1) ON DUPLICATE KEY UPDATE `initialized` = 1");

        $rowStmt = $db->prepare("SELECT * FROM `milestones` WHERE `id` = ?");
        $rowStmt->execute([$newId]);
        $created = $rowStmt->fetch();
        logActivity("Milestone added", "Added {$year}: {$title}", "milestones");
        sendMilestoneJson(["success" => true, "milestone" => formatMilestoneRow($created)], 201);
    } catch (Exception $e) {
        sendMilestoneJson(["success" => false, "message" => "Failed to create milestone: " . $e->getMessage()], 500);
    }
}

if ($effectiveMethod === 'PUT') {
    verifyAdminToken();
    $input = getMilestonePayload();
    $id = isset($_GET['id']) ? intval($_GET['id']) : intval($input['id'] ?? 0);
    if ($id <= 0) {
        sendMilestoneJson(["success" => false, "message" => "Milestone ID is required."], 400);
    }

    $existingStmt = $db->prepare("SELECT * FROM `milestones` WHERE `id` = ?");
    $existingStmt->execute([$id]);
    $existing = $existingStmt->fetch();
    if (!$existing) {
        sendMilestoneJson(["success" => false, "message" => "Milestone not found."], 404);
    }

    $year = array_key_exists('year', $input) ? trim((string)$input['year']) : $existing['year'];
    $title = array_key_exists('title', $input) ? trim((string)$input['title']) : $existing['title'];
    $subtitle = array_key_exists('subtitle', $input) ? trim((string)$input['subtitle']) : $existing['subtitle'];
    $description = array_key_exists('description', $input) ? trim((string)$input['description']) : $existing['description'];
    $sortOrder = array_key_exists('sort_order', $input) ? intval($input['sort_order']) : intval($existing['sort_order']);
    $isVisible = array_key_exists('is_visible', $input)
        ? (filter_var($input['is_visible'], FILTER_VALIDATE_BOOLEAN) ? 1 : 0)
        : intval($existing['is_visible']);

    if ($year === '' || $title === '') {
        sendMilestoneJson(["success" => false, "message" => "Year and Title are required."], 400);
    }

    $coverImage = array_key_exists('cover_image', $input)
        ? saveMilestoneSingleImage((string)$input['cover_image'], $title . '_cover')
        : normalizeMilestoneImageUrl($existing['cover_image'] ?? '');

    $photos = array_key_exists('photos', $input)
        ? normalizeAndPersistPhotos($input['photos'])
        : normalizeAndPersistPhotos($existing['photos'] ?? '[]');

    if ($coverImage === '' && count($photos) > 0) {
        $coverImage = $photos[0]['image_url'];
    } elseif ($coverImage !== '' && count($photos) === 0) {
        $photos = [['id' => 1, 'image_url' => $coverImage, 'caption' => $title]];
    }

    try {
        $stmt = $db->prepare("
            UPDATE `milestones`
            SET `year` = ?, `title` = ?, `subtitle` = ?, `description` = ?, `cover_image` = ?, `photos` = ?, `sort_order` = ?, `is_visible` = ?
            WHERE `id` = ?
        ");
        $stmt->execute([
            $year,
            $title,
            $subtitle,
            $description,
            $coverImage,
            json_encode($photos, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
            $sortOrder,
            $isVisible,
            $id
        ]);

        $rowStmt = $db->prepare("SELECT * FROM `milestones` WHERE `id` = ?");
        $rowStmt->execute([$id]);
        $updated = $rowStmt->fetch();
        logActivity("Milestone updated", "Updated {$year}: {$title}", "milestones");
        sendMilestoneJson(["success" => true, "milestone" => formatMilestoneRow($updated)]);
    } catch (Exception $e) {
        sendMilestoneJson(["success" => false, "message" => "Failed to update milestone: " . $e->getMessage()], 500);
    }
}

if ($effectiveMethod === 'DELETE') {
    verifyAdminToken();
    $input = getMilestonePayload();
    $id = isset($_GET['id']) ? intval($_GET['id']) : intval($input['id'] ?? 0);
    if ($id <= 0) {
        sendMilestoneJson(["success" => false, "message" => "Milestone ID is required."], 400);
    }

    try {
        $stmt = $db->prepare("DELETE FROM `milestones` WHERE `id` = ?");
        $stmt->execute([$id]);
        $db->exec("INSERT INTO `milestones_meta` (`id`, `initialized`) VALUES (1, 1) ON DUPLICATE KEY UPDATE `initialized` = 1");
        logActivity("Milestone deleted", "Removed milestone ID {$id}", "milestones");
        sendMilestoneJson(["success" => true, "message" => "Milestone deleted."]);
    } catch (Exception $e) {
        sendMilestoneJson(["success" => false, "message" => "Failed to delete milestone: " . $e->getMessage()], 500);
    }
}

sendMilestoneJson(["success" => false, "message" => "Unsupported request method"], 405);
