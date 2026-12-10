<?php
require_once 'db.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

switch ($method) {
    case 'GET':
        verifyAdminToken(); // Protect applicant PII and resumes
        try {
            $db->exec("CREATE TABLE IF NOT EXISTS `career_applications` (
              `id` INT AUTO_INCREMENT PRIMARY KEY,
              `name` VARCHAR(255) NOT NULL,
              `email` VARCHAR(255) NOT NULL,
              `phone` VARCHAR(100) NOT NULL,
              `position` VARCHAR(255) DEFAULT NULL,
              `experience` VARCHAR(255) DEFAULT NULL,
              `resumeName` VARCHAR(255) DEFAULT NULL,
              `resumeData` LONGTEXT DEFAULT NULL,
              `notes` TEXT DEFAULT NULL,
              `submitted_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

            $stmt = $db->query("SELECT * FROM career_applications ORDER BY id DESC");
            $rows = $stmt->fetchAll();
            foreach ($rows as &$row) {
                $row['id'] = intval($row['id']);
            }
            echo json_encode($rows);
        } catch (Exception $e) {
            error_log("Career applications GET error: " . $e->getMessage());
            http_response_code(500);
            echo json_encode(["message" => "Failed to fetch career applications."]);
        }
        break;

    case 'POST':
        $rateKey = 'career_apply:' . getClientIp();
        checkRateLimit($rateKey, 5, 3600);

        $input = json_decode(file_get_contents('php://input'), true);
        if (!is_array($input)) {
            http_response_code(400);
            echo json_encode(["message" => "Invalid application payload."]);
            exit();
        }

        $name = isset($input['name']) ? mb_substr(trim((string)$input['name']), 0, 120) : '';
        $email = isset($input['email']) ? mb_substr(trim((string)$input['email']), 0, 160) : '';
        $phone = isset($input['phone']) ? mb_substr(trim((string)$input['phone']), 0, 30) : '';
        $position = isset($input['position']) ? mb_substr(trim((string)$input['position']), 0, 150) : '';
        $experience = isset($input['experience']) ? mb_substr(trim((string)$input['experience']), 0, 100) : '';
        $rawResumeName = isset($input['resumeName']) ? basename(trim((string)$input['resumeName'])) : '';
        $resumeName = preg_replace('/[^a-zA-Z0-9._\-\s]/', '_', $rawResumeName);
        $resumeName = mb_substr($resumeName, 0, 120);
        $resumeData = isset($input['resumeData']) && is_string($input['resumeData']) ? trim($input['resumeData']) : null;
        $notes = isset($input['notes']) ? mb_substr(trim((string)$input['notes']), 0, 2000) : '';

        if (empty($name) || empty($email) || empty($phone)) {
            http_response_code(400);
            echo json_encode(["message" => "Name, Email, and Phone number are required."]);
            exit();
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            http_response_code(400);
            echo json_encode(["message" => "Please provide a valid email address."]);
            exit();
        }

        // Validate optional resume data URI strictly (PDF/DOC/DOCX up to 5 MB)
        if ($resumeData !== null && $resumeData !== '') {
            if (!preg_match('/^data:(application\/pdf|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document);base64,([A-Za-z0-9+\/=]+)$/i', $resumeData, $m)) {
                http_response_code(400);
                echo json_encode(["message" => "Unsupported resume format. Upload PDF, DOC, or DOCX only."]);
                exit();
            }
            $decodedResume = base64_decode($m[2], true);
            if ($decodedResume === false || strlen($decodedResume) === 0 || strlen($decodedResume) > 5242880) {
                http_response_code(400);
                echo json_encode(["message" => "Resume file is invalid or exceeds 5 MB limit."]);
                exit();
            }
            if (strtolower($m[1]) === 'application/pdf' && substr($decodedResume, 0, 5) !== '%PDF-') {
                http_response_code(400);
                echo json_encode(["message" => "Invalid PDF resume file."]);
                exit();
            }
        } else {
            $resumeData = null;
        }

        try {
            $db->exec("CREATE TABLE IF NOT EXISTS `career_applications` (
              `id` INT AUTO_INCREMENT PRIMARY KEY,
              `name` VARCHAR(255) NOT NULL,
              `email` VARCHAR(255) NOT NULL,
              `phone` VARCHAR(100) NOT NULL,
              `position` VARCHAR(255) DEFAULT NULL,
              `experience` VARCHAR(255) DEFAULT NULL,
              `resumeName` VARCHAR(255) DEFAULT NULL,
              `resumeData` LONGTEXT DEFAULT NULL,
              `notes` TEXT DEFAULT NULL,
              `submitted_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

            $sql = "INSERT INTO career_applications (name, email, phone, position, experience, resumeName, resumeData, notes) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
            $stmt = $db->prepare($sql);
            $stmt->execute([$name, $email, $phone, $position, $experience, $resumeName, $resumeData, $notes]);

            recordRateLimitHit($rateKey, 3600);

            $newId = $db->lastInsertId();
            if (function_exists('logActivity')) {
                logActivity("Career Application Received", "Application from " . $name . " for " . ($position ?: 'General'), "career");
            }
            echo json_encode(["success" => true, "id" => intval($newId)]);
        } catch (Exception $e) {
            error_log("Career application POST error: " . $e->getMessage());
            http_response_code(500);
            echo json_encode(["message" => "Failed to submit application."]);
        }
        break;

    case 'DELETE':
        verifyAdminToken(); // Secure endpoint for deletion
        if (!isset($_GET['id'])) {
            http_response_code(400);
            echo json_encode(["message" => "Application ID is required."]);
            exit();
        }
        $id = intval($_GET['id']);
        try {
            $stmt = $db->prepare("DELETE FROM career_applications WHERE id = ?");
            $stmt->execute([$id]);

            if (function_exists('logActivity')) {
                logActivity("Career Application Deleted", "Deleted application ID: " . $id, "career");
            }
            echo json_encode(["success" => true, "message" => "Application deleted successfully."]);
        } catch (Exception $e) {
            error_log("Career application DELETE error: " . $e->getMessage());
            http_response_code(500);
            echo json_encode(["message" => "Failed to delete application."]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(["message" => "Method not allowed."]);
        break;
}
