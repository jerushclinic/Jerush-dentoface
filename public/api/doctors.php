<?php
require_once 'db.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];

// Ensure schema columns exist safely on live databases (zero manual SQL needed)
function ensureDoctorSchemaColumns($db) {
    $columns = [
        'sort_order' => "ALTER TABLE `doctors` ADD COLUMN `sort_order` INT DEFAULT 0",
        'centres'    => "ALTER TABLE `doctors` ADD COLUMN `centres` TEXT DEFAULT NULL"
    ];
    foreach ($columns as $col => $ddl) {
        try {
            $st = $db->query("SHOW COLUMNS FROM `doctors` LIKE " . $db->quote($col));
            if (!$st->fetch()) {
                $db->exec($ddl);
            }
        } catch (Exception $e) {
            // Ignore if already exists or ALTER permission restricted
        }
    }
}

function doctorHasColumn($db, $col) {
    static $cache = [];
    if (array_key_exists($col, $cache)) {
        return $cache[$col];
    }
    try {
        $st = $db->query("SHOW COLUMNS FROM `doctors` LIKE " . $db->quote($col));
        $cache[$col] = (bool)$st->fetch();
    } catch (Exception $e) {
        $cache[$col] = false;
    }
    return $cache[$col];
}

function normalizeCentresList($raw) {
    $validOrder = ['thuckalay', 'chennai', 'trichy', 'dubai'];
    if ($raw === null || $raw === '') {
        return [];
    }

    $items = [];
    if (is_array($raw)) {
        $items = $raw;
    } elseif (is_string($raw)) {
        $trimmed = trim($raw);
        if ($trimmed === '') return [];
        if ($trimmed[0] === '[') {
            $decoded = json_decode($trimmed, true);
            if (is_array($decoded)) {
                $items = $decoded;
            }
        } else {
            $items = preg_split('/[,|&\/]+/', $trimmed);
        }
    }

    $found = [];
    foreach ($items as $item) {
        $val = strtolower(trim((string)$item));
        if ($val === '') continue;
        if ($val === 'all' || strpos($val, 'all 4') !== false || strpos($val, 'all regional') !== false) {
            foreach ($validOrder as $v) $found[$v] = true;
            continue;
        }
        if (in_array($val, $validOrder, true)) {
            $found[$val] = true;
            continue;
        }
        if (strpos($val, 'thuckalay') !== false || strpos($val, 'thuckaly') !== false || strpos($val, 'kanyakumari') !== false || strpos($val, 'hq') !== false) {
            $found['thuckalay'] = true;
        }
        if (strpos($val, 'chennai') !== false || strpos($val, 'adyar') !== false) {
            $found['chennai'] = true;
        }
        if (strpos($val, 'trichy') !== false || strpos($val, 'tiruchirappalli') !== false) {
            $found['trichy'] = true;
        }
        if (strpos($val, 'dubai') !== false || strpos($val, 'uae') !== false) {
            $found['dubai'] = true;
        }
    }

    $ordered = [];
    foreach ($validOrder as $v) {
        if (!empty($found[$v])) {
            $ordered[] = $v;
        }
    }
    return $ordered;
}

function extractInputCentresJson($input, $defaultToHq = false) {
    $raw = null;
    if (isset($input['centres'])) {
        $raw = $input['centres'];
    } elseif (isset($input['centre'])) {
        $raw = $input['centre'];
    } elseif (isset($input['branch'])) {
        $raw = $input['branch'];
    }
    $normalized = normalizeCentresList($raw);
    if (empty($normalized)) {
        return $defaultToHq ? json_encode(['thuckalay']) : null;
    }
    return json_encode($normalized);
}

function formatDoctorRow($doc) {
    $doc['id'] = intval($doc['id']);
    $doc['sort_order'] = isset($doc['sort_order']) ? intval($doc['sort_order']) : 0;
    $specs = isset($doc['specialties']) ? json_decode($doc['specialties'], true) : [];
    $doc['specialties'] = is_array($specs) ? $specs : [];

    if (isset($doc['centres']) && $doc['centres'] !== null && trim((string)$doc['centres']) !== '') {
        $parsedCentres = normalizeCentresList($doc['centres']);
        $doc['centres'] = !empty($parsedCentres) ? $parsedCentres : null;
    } else {
        $doc['centres'] = null;
    }

    if (isset($doc['fallback_img']) && !isset($doc['fallbackImg'])) {
        $doc['fallbackImg'] = $doc['fallback_img'];
    }
    return $doc;
}

ensureDoctorSchemaColumns($db);
$hasCentresCol = doctorHasColumn($db, 'centres');

// Handle direct reorder action on doctors.php?action=reorder
if (isset($_GET['action']) && $_GET['action'] === 'reorder' && ($method === 'POST' || $method === 'PUT')) {
    verifyAdminToken();
    $input = json_decode(file_get_contents('php://input'), true);
    $doctorsList = isset($input['doctors']) && is_array($input['doctors']) ? $input['doctors'] : (is_array($input) ? $input : []);

    if (empty($doctorsList)) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Doctors payload is required."]);
        exit();
    }

    try {
        $db->beginTransaction();
        $stmt = $db->prepare("UPDATE `doctors` SET `sort_order` = ? WHERE `id` = ?");
        $updatedCount = 0;
        foreach ($doctorsList as $index => $item) {
            $docId = null;
            $order = $index + 1;
            if (is_array($item)) {
                $docId = isset($item['id']) ? intval($item['id']) : null;
                if (isset($item['sort_order']) && is_numeric($item['sort_order'])) {
                    $order = intval($item['sort_order']);
                }
            } elseif (is_numeric($item)) {
                $docId = intval($item);
            }

            if ($docId && $docId > 0) {
                $stmt->execute([$order, $docId]);
                $updatedCount++;
            }
        }
        $db->commit();
        logActivity("Doctors reordered", "Updated sequence of " . $updatedCount . " doctors", "doctor");
        echo json_encode(["success" => true, "updated" => $updatedCount, "message" => "Doctors reordered successfully."]);
        exit();
    } catch (Exception $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Failed to reorder doctors: " . $e->getMessage()]);
        exit();
    }
}

// Allow POST ?action=update&id=... as a WAF-safe alias for PUT
$effectiveMethod = $method;
if ($method === 'POST' && isset($_GET['action']) && $_GET['action'] === 'update' && isset($_GET['id'])) {
    $effectiveMethod = 'PUT';
}

switch ($effectiveMethod) {
    case 'GET':
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            try {
                $stmt = $db->prepare("SELECT * FROM doctors WHERE id = ?");
                $stmt->execute([$id]);
                $doc = $stmt->fetch();
                if ($doc) {
                    echo json_encode(formatDoctorRow($doc));
                } else {
                    http_response_code(404);
                    echo json_encode(["message" => "Doctor not found."]);
                }
            } catch (Exception $e) {
                http_response_code(500);
                echo json_encode(["message" => $e->getMessage()]);
            }
        } else {
            try {
                $stmt = $db->query("SELECT * FROM doctors ORDER BY sort_order ASC, id ASC");
                $rows = $stmt->fetchAll();
                foreach ($rows as &$row) {
                    $row = formatDoctorRow($row);
                }
                echo json_encode($rows);
            } catch (Exception $e) {
                http_response_code(500);
                echo json_encode(["message" => $e->getMessage()]);
            }
        }
        break;

    case 'POST':
        verifyAdminToken();
        $input = json_decode(file_get_contents('php://input'), true) ?: [];

        $name = isset($input['name']) ? trim($input['name']) : '';
        $role = isset($input['role']) ? trim($input['role']) : '';
        $qualification = isset($input['qualification']) ? trim($input['qualification']) : '';
        $experience = isset($input['experience']) ? trim($input['experience']) : '';
        $image = isset($input['image']) ? trim($input['image']) : '';
        $fallback_img = isset($input['fallbackImg']) ? trim($input['fallbackImg']) : (isset($input['fallback_img']) ? trim($input['fallback_img']) : '');
        $specialties = isset($input['specialties']) && is_array($input['specialties']) ? $input['specialties'] : [];
        $centresJson = extractInputCentresJson($input, true);
        $bio = isset($input['bio']) ? trim($input['bio']) : '';
        $schedule = isset($input['schedule']) ? trim($input['schedule']) : 'Mon - Sat (10:00 AM - 6:00 PM)';
        $facebook = isset($input['facebook']) ? trim($input['facebook']) : '';
        $instagram = isset($input['instagram']) ? trim($input['instagram']) : '';
        $linkedin = isset($input['linkedin']) ? trim($input['linkedin']) : '';
        $twitter = isset($input['twitter']) ? trim($input['twitter']) : '';

        $sort_order = isset($input['sort_order']) && is_numeric($input['sort_order']) ? intval($input['sort_order']) : 0;
        if ($sort_order <= 0) {
            try {
                $maxOrder = $db->query("SELECT MAX(sort_order) FROM doctors")->fetchColumn();
                $sort_order = ($maxOrder ? intval($maxOrder) : 0) + 1;
            } catch (Exception $e) {
                $sort_order = 1;
            }
        }

        if (empty($name) || empty($role)) {
            http_response_code(400);
            echo json_encode(["message" => "Name and Role are required."]);
            exit();
        }

        try {
            $specialtiesJson = json_encode($specialties);
            if ($hasCentresCol) {
                $sql = "INSERT INTO doctors (name, role, qualification, experience, image, fallback_img, specialties, centres, bio, schedule, facebook, instagram, linkedin, twitter, sort_order)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
                $stmt = $db->prepare($sql);
                $stmt->execute([$name, $role, $qualification, $experience, $image, $fallback_img, $specialtiesJson, $centresJson, $bio, $schedule, $facebook, $instagram, $linkedin, $twitter, $sort_order]);
            } else {
                $sql = "INSERT INTO doctors (name, role, qualification, experience, image, fallback_img, specialties, bio, schedule, facebook, instagram, linkedin, twitter, sort_order)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
                $stmt = $db->prepare($sql);
                $stmt->execute([$name, $role, $qualification, $experience, $image, $fallback_img, $specialtiesJson, $bio, $schedule, $facebook, $instagram, $linkedin, $twitter, $sort_order]);
            }

            $newId = $db->lastInsertId();
            logActivity("Doctor profile added", "Added " . $name . " as " . $role, "doctor");
            echo json_encode([
                "success" => true,
                "id" => intval($newId),
                "sort_order" => $sort_order,
                "centres" => json_decode($centresJson, true)
            ]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["message" => "Failed to add doctor: " . $e->getMessage()]);
        }
        break;

    case 'PUT':
        verifyAdminToken();
        if (!isset($_GET['id'])) {
            http_response_code(400);
            echo json_encode(["message" => "Doctor ID is required for update."]);
            exit();
        }
        $id = intval($_GET['id']);
        $input = json_decode(file_get_contents('php://input'), true) ?: [];

        $name = isset($input['name']) ? trim($input['name']) : '';
        $role = isset($input['role']) ? trim($input['role']) : '';
        $qualification = isset($input['qualification']) ? trim($input['qualification']) : '';
        $experience = isset($input['experience']) ? trim($input['experience']) : '';
        $image = isset($input['image']) ? trim($input['image']) : '';
        $fallback_img = isset($input['fallbackImg']) ? trim($input['fallbackImg']) : (isset($input['fallback_img']) ? trim($input['fallback_img']) : '');
        $specialties = isset($input['specialties']) && is_array($input['specialties']) ? $input['specialties'] : [];
        $centresJson = extractInputCentresJson($input, true);
        $bio = isset($input['bio']) ? trim($input['bio']) : '';
        $schedule = isset($input['schedule']) ? trim($input['schedule']) : '';
        $facebook = isset($input['facebook']) ? trim($input['facebook']) : '';
        $instagram = isset($input['instagram']) ? trim($input['instagram']) : '';
        $linkedin = isset($input['linkedin']) ? trim($input['linkedin']) : '';
        $twitter = isset($input['twitter']) ? trim($input['twitter']) : '';

        if (empty($name) || empty($role)) {
            http_response_code(400);
            echo json_encode(["message" => "Name and Role are required."]);
            exit();
        }

        try {
            $specialtiesJson = json_encode($specialties);
            $hasSortOrder = isset($input['sort_order']) && is_numeric($input['sort_order']);

            if ($hasCentresCol) {
                if ($hasSortOrder) {
                    $sort_order = intval($input['sort_order']);
                    $sql = "UPDATE doctors SET name = ?, role = ?, qualification = ?, experience = ?, image = ?, fallback_img = ?, specialties = ?, centres = ?, bio = ?, schedule = ?, facebook = ?, instagram = ?, linkedin = ?, twitter = ?, sort_order = ? WHERE id = ?";
                    $stmt = $db->prepare($sql);
                    $stmt->execute([$name, $role, $qualification, $experience, $image, $fallback_img, $specialtiesJson, $centresJson, $bio, $schedule, $facebook, $instagram, $linkedin, $twitter, $sort_order, $id]);
                } else {
                    $sql = "UPDATE doctors SET name = ?, role = ?, qualification = ?, experience = ?, image = ?, fallback_img = ?, specialties = ?, centres = ?, bio = ?, schedule = ?, facebook = ?, instagram = ?, linkedin = ?, twitter = ? WHERE id = ?";
                    $stmt = $db->prepare($sql);
                    $stmt->execute([$name, $role, $qualification, $experience, $image, $fallback_img, $specialtiesJson, $centresJson, $bio, $schedule, $facebook, $instagram, $linkedin, $twitter, $id]);
                }
            } else {
                if ($hasSortOrder) {
                    $sort_order = intval($input['sort_order']);
                    $sql = "UPDATE doctors SET name = ?, role = ?, qualification = ?, experience = ?, image = ?, fallback_img = ?, specialties = ?, bio = ?, schedule = ?, facebook = ?, instagram = ?, linkedin = ?, twitter = ?, sort_order = ? WHERE id = ?";
                    $stmt = $db->prepare($sql);
                    $stmt->execute([$name, $role, $qualification, $experience, $image, $fallback_img, $specialtiesJson, $bio, $schedule, $facebook, $instagram, $linkedin, $twitter, $sort_order, $id]);
                } else {
                    $sql = "UPDATE doctors SET name = ?, role = ?, qualification = ?, experience = ?, image = ?, fallback_img = ?, specialties = ?, bio = ?, schedule = ?, facebook = ?, instagram = ?, linkedin = ?, twitter = ? WHERE id = ?";
                    $stmt = $db->prepare($sql);
                    $stmt->execute([$name, $role, $qualification, $experience, $image, $fallback_img, $specialtiesJson, $bio, $schedule, $facebook, $instagram, $linkedin, $twitter, $id]);
                }
            }

            logActivity("Doctor profile updated", "Updated " . $name . " details", "doctor");
            echo json_encode([
                "success" => true,
                "centres" => json_decode($centresJson, true),
                "message" => "Doctor updated successfully."
            ]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["message" => "Failed to update doctor: " . $e->getMessage()]);
        }
        break;

    case 'DELETE':
        verifyAdminToken();
        if (!isset($_GET['id'])) {
            http_response_code(400);
            echo json_encode(["message" => "Doctor ID is required."]);
            exit();
        }
        $id = intval($_GET['id']);
        try {
            $nstmt = $db->prepare("SELECT name FROM doctors WHERE id = ?");
            $nstmt->execute([$id]);
            $docName = $nstmt->fetchColumn() ?: "ID $id";

            $stmt = $db->prepare("DELETE FROM doctors WHERE id = ?");
            $stmt->execute([$id]);

            logActivity("Doctor profile deleted", "Deleted doctor " . $docName, "doctor");
            echo json_encode(["success" => true, "message" => "Doctor deleted successfully."]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["message" => "Failed to delete doctor: " . $e->getMessage()]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(["message" => "Method not allowed."]);
        break;
}
