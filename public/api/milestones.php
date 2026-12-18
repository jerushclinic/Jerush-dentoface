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
            mirrorUploadFileToBackup('milestones', $filename, $bytes);
            return '/uploads/milestones/' . $filename;
        }
    }

    return 'data:' . $mime . ';base64,' . base64_encode($bytes);
}

function saveMilestoneSingleImage($rawValue, $originalName = '', &$savedDataUriMap = []) {
    if (!is_string($rawValue)) {
        return '';
    }
    $trimmed = trim($rawValue);
    if ($trimmed === '') {
        return '';
    }

    if (preg_match('/^data:(image\/[a-zA-Z0-9.+-]+|application\/octet-stream);base64,/i', $trimmed)) {
        $hashKey = sha1($trimmed);
        if (isset($savedDataUriMap[$hashKey])) {
            return $savedDataUriMap[$hashKey];
        }
        $parts = explode(',', $trimmed, 2);
        if (count($parts) === 2) {
            $bytes = base64_decode($parts[1], true);
            if ($bytes === false) {
                $bytes = base64_decode($parts[1]);
            }
            if ($bytes !== false && strlen($bytes) > 0) {
                $savedUrl = persistMilestoneImageBytes($bytes, $originalName);
                if ($savedUrl !== '') {
                    $savedDataUriMap[$hashKey] = $savedUrl;
                }
                return $savedUrl;
            }
        }
    }

    return normalizeMilestoneImageUrl($trimmed);
}

function extractMilestoneUploadedFiles($fieldNames) {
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

function saveMilestoneUploadedFile($fileInfo, $fallbackPrefix = 'milestone_photo') {
    if (!is_array($fileInfo) || empty($fileInfo['tmp_name']) || !is_file($fileInfo['tmp_name'])) {
        return '';
    }
    if (isset($fileInfo['error']) && intval($fileInfo['error']) !== UPLOAD_ERR_OK) {
        return '';
    }
    $bytes = @file_get_contents($fileInfo['tmp_name']);
    if ($bytes === false || strlen($bytes) === 0) {
        return '';
    }
    $origName = !empty($fileInfo['name']) ? (string)$fileInfo['name'] : $fallbackPrefix;
    return persistMilestoneImageBytes($bytes, $origName);
}

function cleanupOrphanMilestoneFile($db, $imageUrl) {
    if (empty($imageUrl) || !is_string($imageUrl) || strpos($imageUrl, '/uploads/milestones/') !== 0) {
        return;
    }
    if (strpos($imageUrl, '..') !== false) {
        return;
    }
    try {
        $rows = $db->query("SELECT `cover_image`, `photos` FROM `milestones`")->fetchAll();
        foreach ($rows as $row) {
            if (normalizeMilestoneImageUrl($row['cover_image'] ?? '') === $imageUrl) {
                return;
            }
            $decoded = json_decode($row['photos'] ?? '[]', true);
            if (is_array($decoded)) {
                foreach ($decoded as $p) {
                    $u = is_string($p) ? normalizeMilestoneImageUrl($p) : normalizeMilestoneImageUrl($p['image_url'] ?? ($p['url'] ?? ''));
                    if ($u === $imageUrl) {
                        return;
                    }
                }
            }
        }
        $relative = ltrim($imageUrl, '/');
        $candidatePaths = [__DIR__ . '/../' . $relative];
        if (!empty($_SERVER['DOCUMENT_ROOT'])) {
            $candidatePaths[] = rtrim($_SERVER['DOCUMENT_ROOT'], '/\\') . '/' . $relative;
        }
        foreach (array_unique($candidatePaths) as $fullPath) {
            if (is_file($fullPath)) {
                @unlink($fullPath);
            }
        }
    } catch (Exception $e) {
        // Ignore orphan cleanup failure
    }
}

function getNextMilestonePhotoId($photosList) {
    $maxId = intval(round(microtime(true) * 1000));
    if (is_array($photosList)) {
        foreach ($photosList as $p) {
            if (is_array($p) && isset($p['id']) && is_numeric($p['id'])) {
                $val = intval($p['id']);
                if ($val >= $maxId) {
                    $maxId = $val + 1;
                }
            }
        }
    }
    return $maxId;
}

function allocateUniqueMilestonePhotoId($candidateId, &$usedIds, &$fallbackSeq) {
    $chosen = (is_numeric($candidateId) && intval($candidateId) > 0) ? intval($candidateId) : 0;
    if ($chosen <= 0 || isset($usedIds[$chosen])) {
        while (isset($usedIds[$fallbackSeq])) {
            $fallbackSeq++;
        }
        $chosen = $fallbackSeq++;
    }
    $usedIds[$chosen] = true;
    return $chosen;
}

function normalizeAndPersistPhotos($rawPhotos, &$savedDataUriMap = [], $existingPhotosById = []) {
    if (is_string($rawPhotos)) {
        $decoded = json_decode($rawPhotos, true);
        $rawPhotos = is_array($decoded) ? $decoded : [];
    }
    if (!is_array($rawPhotos)) {
        return [];
    }

    $usedIds = [];
    $fallbackSeq = 1;
    foreach ($rawPhotos as $entry) {
        if (is_array($entry) && isset($entry['id']) && is_numeric($entry['id'])) {
            $v = intval($entry['id']);
            if ($v >= $fallbackSeq) {
                $fallbackSeq = $v + 1;
            }
        }
    }

    $result = [];
    foreach ($rawPhotos as $idx => $item) {
        if (is_string($item)) {
            $url = saveMilestoneSingleImage($item, "photo_{$idx}", $savedDataUriMap);
            if ($url !== '') {
                $pid = allocateUniqueMilestonePhotoId(null, $usedIds, $fallbackSeq);
                $result[] = [
                    'id' => $pid,
                    'image_url' => $url,
                    'caption' => ''
                ];
            }
            continue;
        }
        if (is_array($item)) {
            $rawId = isset($item['id']) ? $item['id'] : null;
            $savedUrl = '';
            if (!empty($item['keep_existing']) && $rawId !== null && isset($existingPhotosById[strval($rawId)])) {
                $savedUrl = normalizeMilestoneImageUrl($existingPhotosById[strval($rawId)]['image_url'] ?? '');
            } else {
                $rawUrl = $item['image_url'] ?? ($item['url'] ?? '');
                $savedUrl = saveMilestoneSingleImage((string)$rawUrl, $item['name'] ?? "photo_{$idx}", $savedDataUriMap);
            }
            if ($savedUrl !== '') {
                $pid = allocateUniqueMilestonePhotoId($rawId, $usedIds, $fallbackSeq);
                $result[] = [
                    'id' => $pid,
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
            $usedIds = [];
            $fallbackSeq = 1;
            foreach ($decoded as $entry) {
                if (is_array($entry) && isset($entry['id']) && is_numeric($entry['id'])) {
                    $v = intval($entry['id']);
                    if ($v >= $fallbackSeq) {
                        $fallbackSeq = $v + 1;
                    }
                }
            }
            foreach ($decoded as $idx => $p) {
                if (is_string($p) && trim($p) !== '') {
                    $pid = allocateUniqueMilestonePhotoId(null, $usedIds, $fallbackSeq);
                    $photosRaw[] = ['id' => $pid, 'image_url' => normalizeMilestoneImageUrl($p), 'caption' => ''];
                } elseif (is_array($p) && !empty($p['image_url'])) {
                    $rawId = isset($p['id']) ? $p['id'] : null;
                    $pid = allocateUniqueMilestonePhotoId($rawId, $usedIds, $fallbackSeq);
                    $photosRaw[] = [
                        'id' => $pid,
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

if ($method === 'POST' && $action === 'upload_photos') {
    verifyAdminToken();
    $input = getMilestonePayload();
    $id = isset($_GET['id']) ? intval($_GET['id']) : intval($input['milestone_id'] ?? ($input['id'] ?? 0));
    if ($id <= 0) {
        sendMilestoneJson(["success" => false, "message" => "Milestone ID is required for photo upload."], 400);
    }

    $uploadedFiles = extractMilestoneUploadedFiles(['photos', 'photo', 'files', 'file']);
    $jsonPhotos = [];
    if (isset($input['photos'])) {
        $jsonPhotos = is_string($input['photos']) ? (json_decode($input['photos'], true) ?: []) : (is_array($input['photos']) ? $input['photos'] : []);
    } elseif (!empty($input['image_url']) || !empty($input['url'])) {
        $jsonPhotos = [['url' => $input['image_url'] ?? $input['url'], 'caption' => $input['caption'] ?? '', 'name' => $input['name'] ?? '']];
    }

    if (empty($uploadedFiles) && empty($jsonPhotos)) {
        sendMilestoneJson(["success" => false, "message" => "Please select at least one image or URL to upload."], 400);
    }

    try {
        $db->beginTransaction();
        $curStmt = $db->prepare("SELECT * FROM `milestones` WHERE `id` = ? FOR UPDATE");
        $curStmt->execute([$id]);
        $existing = $curStmt->fetch();
        if (!$existing) {
            $db->rollBack();
            sendMilestoneJson(["success" => false, "message" => "Milestone not found."], 404);
        }

        $savedDataUriMap = [];
        $currentPhotos = normalizeAndPersistPhotos($existing['photos'] ?? '[]', $savedDataUriMap);
        $usedIds = [];
        foreach ($currentPhotos as $cp) {
            if (isset($cp['id'])) {
                $usedIds[intval($cp['id'])] = true;
            }
        }
        $nextId = getNextMilestonePhotoId($currentPhotos);

        $added = [];
        $captionsArr = [];
        if (isset($_POST['captions'])) {
            $captionsArr = is_array($_POST['captions']) ? $_POST['captions'] : (json_decode((string)$_POST['captions'], true) ?: []);
        }

        foreach ($uploadedFiles as $idx => $fileInfo) {
            $savedUrl = saveMilestoneUploadedFile($fileInfo, "milestone_{$id}_photo_{$idx}");
            if ($savedUrl !== '') {
                $pid = allocateUniqueMilestonePhotoId(null, $usedIds, $nextId);
                $cap = isset($captionsArr[$idx]) ? trim((string)$captionsArr[$idx]) : '';
                $entry = [
                    'id' => $pid,
                    'image_url' => $savedUrl,
                    'caption' => $cap
                ];
                $currentPhotos[] = $entry;
                $added[] = $entry;
            }
        }

        foreach ($jsonPhotos as $idx => $item) {
            $rawUrl = is_array($item) ? (string)($item['image_url'] ?? ($item['url'] ?? '')) : (string)$item;
            $origName = is_array($item) ? (string)($item['name'] ?? "photo_{$idx}") : "photo_{$idx}";
            $cap = is_array($item) && isset($item['caption']) ? trim((string)$item['caption']) : '';
            $savedUrl = saveMilestoneSingleImage($rawUrl, $origName, $savedDataUriMap);
            if ($savedUrl !== '') {
                $pid = allocateUniqueMilestonePhotoId(null, $usedIds, $nextId);
                $entry = [
                    'id' => $pid,
                    'image_url' => $savedUrl,
                    'caption' => $cap
                ];
                $currentPhotos[] = $entry;
                $added[] = $entry;
            }
        }

        if (empty($added)) {
            $db->rollBack();
            sendMilestoneJson(["success" => false, "message" => "No valid images could be saved. Check format or file permissions."], 400);
        }

        $coverImage = normalizeMilestoneImageUrl($existing['cover_image'] ?? '');
        if ($coverImage === '' && !empty($currentPhotos)) {
            $coverImage = $currentPhotos[0]['image_url'];
        }

        $updStmt = $db->prepare("UPDATE `milestones` SET `cover_image` = ?, `photos` = ? WHERE `id` = ?");
        $updStmt->execute([
            $coverImage,
            json_encode($currentPhotos, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
            $id
        ]);
        $db->commit();

        $rowStmt = $db->prepare("SELECT * FROM `milestones` WHERE `id` = ?");
        $rowStmt->execute([$id]);
        $updated = $rowStmt->fetch();
        logActivity("Milestone photos uploaded", "Added " . count($added) . " photo(s) to milestone ID {$id}", "milestones");
        sendMilestoneJson([
            "success" => true,
            "added" => $added,
            "milestone" => formatMilestoneRow($updated)
        ]);
    } catch (Exception $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        sendMilestoneJson(["success" => false, "message" => "Failed to upload milestone photos: " . $e->getMessage()], 500);
    }
}

if (($method === 'POST' || $method === 'DELETE') && $action === 'delete_photos') {
    verifyAdminToken();
    $input = getMilestonePayload();
    $id = isset($_GET['id']) ? intval($_GET['id']) : intval($input['milestone_id'] ?? ($input['id'] ?? 0));
    $photoIds = isset($input['photo_ids']) && is_array($input['photo_ids'])
        ? array_values(array_unique(array_filter(array_map('strval', $input['photo_ids']), function ($v) { return $v !== ''; })))
        : [];

    if ($id <= 0 || empty($photoIds)) {
        sendMilestoneJson(["success" => false, "message" => "Milestone ID and photo IDs are required."], 400);
    }

    try {
        $db->beginTransaction();
        $curStmt = $db->prepare("SELECT * FROM `milestones` WHERE `id` = ? FOR UPDATE");
        $curStmt->execute([$id]);
        $existing = $curStmt->fetch();
        if (!$existing) {
            $db->rollBack();
            sendMilestoneJson(["success" => false, "message" => "Milestone not found."], 404);
        }

        $savedDataUriMap = [];
        $currentPhotos = normalizeAndPersistPhotos($existing['photos'] ?? '[]', $savedDataUriMap);
        $deleteLookup = array_flip($photoIds);
        $remaining = [];
        $removedUrls = [];

        foreach ($currentPhotos as $photo) {
            if (isset($deleteLookup[strval($photo['id'])])) {
                $removedUrls[] = $photo['image_url'];
            } else {
                $remaining[] = $photo;
            }
        }

        $coverImage = normalizeMilestoneImageUrl($existing['cover_image'] ?? '');
        if ($coverImage !== '' && in_array($coverImage, $removedUrls, true)) {
            $coverStillPresent = false;
            foreach ($remaining as $rem) {
                if ($rem['image_url'] === $coverImage) {
                    $coverStillPresent = true;
                    break;
                }
            }
            if (!$coverStillPresent) {
                $coverImage = !empty($remaining) ? $remaining[0]['image_url'] : '';
            }
        }

        $updStmt = $db->prepare("UPDATE `milestones` SET `cover_image` = ?, `photos` = ? WHERE `id` = ?");
        $updStmt->execute([
            $coverImage,
            json_encode($remaining, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
            $id
        ]);
        $db->commit();

        foreach (array_unique($removedUrls) as $oldUrl) {
            cleanupOrphanMilestoneFile($db, $oldUrl);
        }

        $rowStmt = $db->prepare("SELECT * FROM `milestones` WHERE `id` = ?");
        $rowStmt->execute([$id]);
        $updated = $rowStmt->fetch();
        logActivity("Milestone photos deleted", "Removed " . count($removedUrls) . " photo(s) from milestone ID {$id}", "milestones");
        sendMilestoneJson([
            "success" => true,
            "deleted_ids" => $photoIds,
            "milestone" => formatMilestoneRow($updated)
        ]);
    } catch (Exception $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        sendMilestoneJson(["success" => false, "message" => "Failed to delete milestone photos: " . $e->getMessage()], 500);
    }
}

if (($method === 'POST' || $method === 'DELETE') && $action === 'clear_photos') {
    verifyAdminToken();
    $input = getMilestonePayload();
    $id = isset($_GET['id']) ? intval($_GET['id']) : intval($input['milestone_id'] ?? ($input['id'] ?? 0));
    $clearCover = !array_key_exists('clear_cover', $input) || filter_var($input['clear_cover'], FILTER_VALIDATE_BOOLEAN);

    if ($id <= 0) {
        sendMilestoneJson(["success" => false, "message" => "Milestone ID is required."], 400);
    }

    try {
        $db->beginTransaction();
        $curStmt = $db->prepare("SELECT * FROM `milestones` WHERE `id` = ? FOR UPDATE");
        $curStmt->execute([$id]);
        $existing = $curStmt->fetch();
        if (!$existing) {
            $db->rollBack();
            sendMilestoneJson(["success" => false, "message" => "Milestone not found."], 404);
        }

        $savedDataUriMap = [];
        $currentPhotos = normalizeAndPersistPhotos($existing['photos'] ?? '[]', $savedDataUriMap);
        $oldUrls = [];
        foreach ($currentPhotos as $photo) {
            if (!empty($photo['image_url'])) {
                $oldUrls[] = $photo['image_url'];
            }
        }
        $oldCover = normalizeMilestoneImageUrl($existing['cover_image'] ?? '');
        $nextCover = $clearCover ? '' : $oldCover;
        if (!$clearCover && $oldCover !== '' && in_array($oldCover, $oldUrls, true)) {
            $nextCover = '';
        }
        if ($nextCover === '' && $oldCover !== '') {
            $oldUrls[] = $oldCover;
        }

        $updStmt = $db->prepare("UPDATE `milestones` SET `cover_image` = ?, `photos` = ? WHERE `id` = ?");
        $updStmt->execute([
            $nextCover,
            json_encode([], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
            $id
        ]);
        $db->commit();

        foreach (array_unique($oldUrls) as $oldUrl) {
            cleanupOrphanMilestoneFile($db, $oldUrl);
        }

        $rowStmt = $db->prepare("SELECT * FROM `milestones` WHERE `id` = ?");
        $rowStmt->execute([$id]);
        $updated = $rowStmt->fetch();
        logActivity("Milestone album cleared", "Cleared " . count($currentPhotos) . " photo(s) from milestone ID {$id}", "milestones");
        sendMilestoneJson([
            "success" => true,
            "cleared_count" => count($currentPhotos),
            "milestone" => formatMilestoneRow($updated)
        ]);
    } catch (Exception $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        sendMilestoneJson(["success" => false, "message" => "Failed to clear milestone photos: " . $e->getMessage()], 500);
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

    $savedDataUriMap = [];
    $uploadedCoverFiles = extractMilestoneUploadedFiles(['cover_image', 'cover']);
    $coverImage = !empty($uploadedCoverFiles)
        ? saveMilestoneUploadedFile($uploadedCoverFiles[0], $title . '_cover')
        : saveMilestoneSingleImage((string)($input['cover_image'] ?? ''), $title . '_cover', $savedDataUriMap);

    $photos = normalizeAndPersistPhotos($input['photos'] ?? [], $savedDataUriMap);
    $uploadedAlbumFiles = extractMilestoneUploadedFiles(['photos', 'files']);
    if (!empty($uploadedAlbumFiles)) {
        $usedIds = [];
        foreach ($photos as $p) {
            $usedIds[intval($p['id'])] = true;
        }
        $nextId = getNextMilestonePhotoId($photos);
        foreach ($uploadedAlbumFiles as $idx => $fileInfo) {
            $savedUrl = saveMilestoneUploadedFile($fileInfo, $title . '_photo_' . $idx);
            if ($savedUrl !== '') {
                $photos[] = [
                    'id' => allocateUniqueMilestonePhotoId(null, $usedIds, $nextId),
                    'image_url' => $savedUrl,
                    'caption' => ''
                ];
            }
        }
    }
    if ($coverImage === '' && count($photos) > 0) {
        $coverImage = $photos[0]['image_url'];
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

    $savedDataUriMap = [];
    $existingPhotosList = normalizeAndPersistPhotos($existing['photos'] ?? '[]', $savedDataUriMap);
    $existingPhotosById = [];
    $oldUploadUrls = [];
    foreach ($existingPhotosList as $ep) {
        $existingPhotosById[strval($ep['id'])] = $ep;
        if (!empty($ep['image_url'])) {
            $oldUploadUrls[] = $ep['image_url'];
        }
    }
    $oldCoverUrl = normalizeMilestoneImageUrl($existing['cover_image'] ?? '');
    if ($oldCoverUrl !== '') {
        $oldUploadUrls[] = $oldCoverUrl;
    }

    $uploadedCoverFiles = extractMilestoneUploadedFiles(['cover_image', 'cover']);
    if (!empty($uploadedCoverFiles)) {
        $coverImage = saveMilestoneUploadedFile($uploadedCoverFiles[0], $title . '_cover');
    } elseif (!empty($input['keep_existing_cover'])) {
        $coverImage = $oldCoverUrl;
    } elseif (array_key_exists('cover_image', $input)) {
        $coverImage = saveMilestoneSingleImage((string)$input['cover_image'], $title . '_cover', $savedDataUriMap);
    } else {
        $coverImage = $oldCoverUrl;
    }

    $photos = array_key_exists('photos', $input)
        ? normalizeAndPersistPhotos($input['photos'], $savedDataUriMap, $existingPhotosById)
        : $existingPhotosList;

    if ($coverImage === '' && count($photos) > 0) {
        $coverImage = $photos[0]['image_url'];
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

        $keptUrls = [];
        if ($coverImage !== '') $keptUrls[$coverImage] = true;
        foreach ($photos as $np) {
            if (!empty($np['image_url'])) $keptUrls[$np['image_url']] = true;
        }
        foreach (array_unique($oldUploadUrls) as $oldUrl) {
            if (!isset($keptUrls[$oldUrl])) {
                cleanupOrphanMilestoneFile($db, $oldUrl);
            }
        }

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
        $selStmt = $db->prepare("SELECT `cover_image`, `photos` FROM `milestones` WHERE `id` = ?");
        $selStmt->execute([$id]);
        $existing = $selStmt->fetch();
        $oldUrls = [];
        if ($existing) {
            if (!empty($existing['cover_image'])) {
                $oldUrls[] = normalizeMilestoneImageUrl($existing['cover_image']);
            }
            $decodedPhotos = json_decode($existing['photos'] ?? '[]', true);
            if (is_array($decodedPhotos)) {
                foreach ($decodedPhotos as $dp) {
                    if (is_array($dp) && !empty($dp['image_url'])) {
                        $oldUrls[] = normalizeMilestoneImageUrl($dp['image_url']);
                    }
                }
            }
        }

        $stmt = $db->prepare("DELETE FROM `milestones` WHERE `id` = ?");
        $stmt->execute([$id]);
        $db->exec("INSERT INTO `milestones_meta` (`id`, `initialized`) VALUES (1, 1) ON DUPLICATE KEY UPDATE `initialized` = 1");

        foreach (array_unique($oldUrls) as $oldUrl) {
            cleanupOrphanMilestoneFile($db, $oldUrl);
        }

        logActivity("Milestone deleted", "Removed milestone ID {$id}", "milestones");
        sendMilestoneJson(["success" => true, "message" => "Milestone deleted."]);
    } catch (Exception $e) {
        sendMilestoneJson(["success" => false, "message" => "Failed to delete milestone: " . $e->getMessage()], 500);
    }
}

sendMilestoneJson(["success" => false, "message" => "Unsupported request method"], 405);
