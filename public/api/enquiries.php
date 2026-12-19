<?php
require_once 'db.php';
require_once 'mailer.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

function ensureEnquiriesTable($db) {
    static $ready = false;
    if ($ready) return;
    $db->exec("
        CREATE TABLE IF NOT EXISTS `enquiries` (
          `id` INT AUTO_INCREMENT PRIMARY KEY,
          `form_type` VARCHAR(60) NOT NULL DEFAULT 'contact',
          `source_page` VARCHAR(255) DEFAULT '/',
          `full_name` VARCHAR(160) NOT NULL,
          `email` VARCHAR(180) DEFAULT NULL,
          `phone` VARCHAR(60) NOT NULL,
          `country` VARCHAR(120) DEFAULT NULL,
          `centre` VARCHAR(150) DEFAULT NULL,
          `treatment` VARCHAR(255) DEFAULT NULL,
          `preferred_date` VARCHAR(80) DEFAULT NULL,
          `arrival_time` VARCHAR(80) DEFAULT NULL,
          `location` VARCHAR(180) DEFAULT NULL,
          `message` TEXT DEFAULT NULL,
          `mail_sent` TINYINT(1) NOT NULL DEFAULT 0,
          `mail_method` VARCHAR(40) DEFAULT NULL,
          `mail_error` TEXT DEFAULT NULL,
          `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          INDEX `idx_enquiries_created` (`created_at`),
          INDEX `idx_enquiries_type` (`form_type`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    $ready = true;
}

switch ($method) {
    case 'GET':
        if (($_GET['action'] ?? '') === 'challenge') {
            echo json_encode([
                "success" => true,
                "token" => issueFormChallengeToken()
            ]);
            break;
        }
        verifyAdminToken(); // Protect patient enquiry PII behind admin auth
        try {
            ensureEnquiriesTable($db);
            $stmt = $db->query("SELECT * FROM `enquiries` ORDER BY `id` DESC LIMIT 200");
            $rows = $stmt->fetchAll();
            foreach ($rows as &$row) {
                $row['id'] = intval($row['id']);
                $row['mail_sent'] = intval($row['mail_sent']) === 1;
            }
            echo json_encode($rows);
        } catch (Exception $e) {
            error_log("Enquiries GET error: " . $e->getMessage());
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Failed to fetch enquiries."]);
        }
        break;

    case 'POST':
        $clientIp = getClientIp();
        $rateKey = 'enquiry:' . $clientIp;
        $burstKey = 'enquiry_burst:' . $clientIp;
        checkRateLimit($burstKey, 2, 120);
        checkRateLimit($rateKey, 4, 900);

        $input = json_decode(file_get_contents('php://input'), true);
        if (!is_array($input)) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Invalid enquiry payload."]);
            exit();
        }

        // Silent honeypot guard against automated spam bots
        if (isFormHoneypotTripped($input)) {
            echo json_encode(["success" => true, "message" => "Enquiry received."]);
            exit();
        }

        // Signed time-challenge token verification blocks direct script/curl bot POST floods
        if (!verifyFormChallengeToken($input['_formToken'] ?? '', 1, 86400)) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Security verification expired or submitted too quickly. Please wait a moment and try again."]);
            exit();
        }

        // Google reCAPTCHA v2 ("I'm not a robot") verification
        $captchaCheck = verifyGoogleRecaptchaToken($input['_recaptchaToken'] ?? '', resolveRecaptchaSecret(), $clientIp);
        if (empty($captchaCheck['ok'])) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => $captchaCheck['message']]);
            exit();
        }

        $formType = isset($input['formType']) ? preg_replace('/[^a-zA-Z0-9_-]/', '', (string)$input['formType']) : 'contact';
        $formType = mb_substr($formType ?: 'contact', 0, 60);
        $sourcePage = isset($input['sourcePage']) ? mb_substr(trim((string)$input['sourcePage']), 0, 255) : '/';

        $fullName = isset($input['fullName']) ? mb_substr(trim((string)$input['fullName']), 0, 120) : '';
        $email = isset($input['email']) ? mb_substr(trim((string)$input['email']), 0, 160) : '';
        $countryCode = isset($input['countryCode']) ? mb_substr(trim((string)$input['countryCode']), 0, 16) : '';
        $rawPhone = isset($input['phone']) ? trim((string)$input['phone']) : '';
        $digitsOnly = preg_replace('/\D+/', '', $rawPhone);

        $countryPhoneBounds = [
            '+91'  => [10, 10],
            '+971' => [9, 9],
            '+1'   => [10, 10],
            '+44'  => [10, 11],
            '+966' => [9, 9],
            '+968' => [8, 8],
            '+974' => [8, 8],
            '+965' => [8, 8],
            '+973' => [8, 8],
            '+65'  => [8, 8],
            '+60'  => [9, 10],
            '+61'  => [9, 9],
            '+94'  => [9, 9],
            '+960' => [7, 7],
            '+49'  => [10, 11],
            '+33'  => [9, 9],
            '+81'  => [10, 10],
            '+82'  => [9, 10],
            '+86'  => [11, 11],
            '+39'  => [9, 10],
            '+34'  => [9, 9],
            '+7'   => [10, 10],
            '+27'  => [9, 9],
            '+55'  => [10, 11],
            '+52'  => [10, 10],
            '+64'  => [8, 10],
            '+90'  => [10, 10],
            '+92'  => [10, 10],
            '+880' => [10, 10],
            '+977' => [10, 10],
        ];
        $bounds = $countryPhoneBounds[$countryCode] ?? [7, 15];
        $minPhoneDigits = $bounds[0];
        $maxPhoneDigits = $bounds[1];
        $fullPhone = mb_substr(trim(($countryCode ? $countryCode . ' ' : '') . $digitsOnly), 0, 60);

        $country = isset($input['country']) ? mb_substr(trim((string)$input['country']), 0, 120) : '';
        $centre = isset($input['centre']) ? mb_substr(trim((string)$input['centre']), 0, 150) : '';
        $treatmentVal = $input['treatment'] ?? ($input['treatments'] ?? '');
        if (is_array($treatmentVal)) {
            $treatmentVal = implode(', ', array_map('strval', $treatmentVal));
        }
        $treatment = mb_substr(trim((string)$treatmentVal), 0, 255);
        $preferredDate = isset($input['preferredDate']) ? mb_substr(trim((string)$input['preferredDate']), 0, 80) : '';
        $arrivalTime = isset($input['arrivalTime']) ? mb_substr(trim((string)$input['arrivalTime']), 0, 80) : '';
        $location = isset($input['location']) ? mb_substr(trim((string)$input['location']), 0, 180) : '';
        $message = isset($input['message']) ? mb_substr(trim((string)$input['message']), 0, 3000) : '';

        if (mb_strlen($fullName) < 2) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Please enter your full name."]);
            exit();
        }
        if (strlen($digitsOnly) < $minPhoneDigits || strlen($digitsOnly) > $maxPhoneDigits) {
            $lenMsg = ($minPhoneDigits === $maxPhoneDigits)
                ? "{$minPhoneDigits}-digit"
                : "{$minPhoneDigits}–{$maxPhoneDigits} digit";
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Please enter a valid {$lenMsg} phone / WhatsApp number" . ($countryCode ? " for {$countryCode}" : "") . "."]);
            exit();
        }
        if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Please enter a valid email address."]);
            exit();
        }

        $spamError = inspectFormSubmissionSpam([
            'name' => $fullName,
            'email' => $email,
            'location' => $location,
            'message' => $message,
        ], false);
        if ($spamError !== null) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => $spamError]);
            exit();
        }

        $dedupSig = 'enq|' . $fullPhone . '|' . mb_strtolower($fullName) . '|' . mb_strtolower(mb_substr($message, 0, 120));
        if (checkDuplicateSubmission($dedupSig, 600)) {
            http_response_code(429);
            echo json_encode(["success" => false, "message" => "We already received this request just now. Our patient care desk will contact you shortly."]);
            exit();
        }

        try {
            ensureEnquiriesTable($db);
            $stmt = $db->prepare("
                INSERT INTO `enquiries`
                  (`form_type`, `source_page`, `full_name`, `email`, `phone`, `country`, `centre`, `treatment`, `preferred_date`, `arrival_time`, `location`, `message`)
                VALUES
                  (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ");
            $stmt->execute([
                $formType,
                $sourcePage,
                $fullName,
                $email !== '' ? $email : null,
                $fullPhone,
                $country !== '' ? $country : null,
                $centre !== '' ? $centre : null,
                $treatment !== '' ? $treatment : null,
                $preferredDate !== '' ? $preferredDate : null,
                $arrivalTime !== '' ? $arrivalTime : null,
                $location !== '' ? $location : null,
                $message !== '' ? $message : null
            ]);
            $newId = intval($db->lastInsertId());

            recordRateLimitHit($burstKey, 120);
            recordRateLimitHit($rateKey, 900);
            recordRateLimitHit('dup:' . $dedupSig, 600);

            $formLabelMap = [
                'home-contact' => 'Homepage Consultation Request',
                'contact-page' => 'Contact Us Consultation Form',
                'treatment' => 'Treatment Consultation Form',
                'medical-tourism' => 'Medical Tourism International Enquiry',
            ];
            $formTitle = $formLabelMap[$formType] ?? 'Website Patient Enquiry';
            $subjectContext = $treatment ?: ($centre ?: ($country ?: $formTitle));

            $mailResult = sendJerushFormEmail('enquiry', [
                'title' => $formTitle,
                'subtitle' => 'Enquiry #' . $newId . ' via jerushdentoface.com' . ($sourcePage ? ' (' . $sourcePage . ')' : ''),
                'subject' => 'New ' . $formTitle . ' from ' . $fullName . ($subjectContext ? ' - ' . $subjectContext : ''),
                'replyToEmail' => $email,
                'replyToName' => $fullName,
                'rows' => [
                    'Form Source' => $formTitle,
                    'Full Name' => $fullName,
                    'Phone / WhatsApp' => $fullPhone,
                    'Email Address' => $email ?: 'Not provided',
                    'Preferred Centre' => $centre,
                    'Treatment / Speciality' => $treatment,
                    'Preferred / Arrival Date' => $preferredDate,
                    'Arrival Time (IST)' => $arrivalTime,
                    'Country' => $country,
                    'Patient City / Location' => $location,
                    'Page Path' => $sourcePage,
                ],
                'messageLabel' => $formType === 'medical-tourism' ? 'Treatment Goals & Travel Notes' : 'Patient Message / Notes',
                'messageBody' => $message,
            ]);

            $up = $db->prepare("UPDATE `enquiries` SET `mail_sent` = ?, `mail_method` = ?, `mail_error` = ? WHERE `id` = ?");
            $up->execute([
                !empty($mailResult['sent']) ? 1 : 0,
                $mailResult['method'] ?? null,
                !empty($mailResult['error']) ? mb_substr((string)$mailResult['error'], 0, 1000) : null,
                $newId
            ]);

            if (function_exists('logActivity')) {
                logActivity(
                    "Patient Enquiry Received",
                    "{$formTitle} from {$fullName} ({$fullPhone})" . ($treatment ? " for {$treatment}" : ""),
                    "enquiry"
                );
            }

            echo json_encode([
                "success" => true,
                "id" => $newId,
                "mailSent" => !empty($mailResult['sent']),
                "targetEmail" => $mailResult['target'] ?? JERUSH_ENQUIRY_EMAIL,
                "message" => "Your enquiry has been submitted successfully."
            ]);
        } catch (Exception $e) {
            error_log("Enquiries POST error: " . $e->getMessage());
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Unable to submit enquiry right now. Please try again or call our desk."]);
        }
        break;

    case 'DELETE':
        verifyAdminToken();
        if (!isset($_GET['id'])) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Enquiry ID is required."]);
            exit();
        }
        $id = intval($_GET['id']);
        try {
            ensureEnquiriesTable($db);
            $stmt = $db->prepare("DELETE FROM `enquiries` WHERE `id` = ?");
            $stmt->execute([$id]);
            if (function_exists('logActivity')) {
                logActivity("Patient Enquiry Deleted", "Deleted enquiry ID: " . $id, "enquiry");
            }
            echo json_encode(["success" => true, "message" => "Enquiry deleted."]);
        } catch (Exception $e) {
            error_log("Enquiries DELETE error: " . $e->getMessage());
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Failed to delete enquiry."]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(["success" => false, "message" => "Method not allowed."]);
        break;
}
