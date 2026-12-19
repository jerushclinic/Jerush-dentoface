<?php
require_once 'db.php';
require_once 'mailer.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = $_GET['action'] ?? '';

verifyAdminToken(); // Strict admin-only access for SMTP mailer configuration

switch ($method) {
    case 'GET':
        try {
            $enquiryCfg = resolveMailboxConfig('enquiry');
            $careersCfg = resolveMailboxConfig('careers');
            echo json_encode([
                "success" => true,
                "smtpHost" => $enquiryCfg['smtpHost'],
                "smtpPort" => $enquiryCfg['smtpPort'],
                "smtpEncryption" => $enquiryCfg['smtpEncryption'],
                "enquiryEmail" => $enquiryCfg['targetEmail'],
                "careersEmail" => $careersCfg['targetEmail'],
                "hasEnquiryPassword" => $enquiryCfg['hasPassword'],
                "hasCareersPassword" => $careersCfg['hasPassword'],
                "enquirySource" => $enquiryCfg['source'],
                "careersSource" => $careersCfg['source'],
                "hasRecaptchaSecret" => resolveRecaptchaSecret() !== '',
            ]);
        } catch (Exception $e) {
            error_log("Mailer settings GET error: " . $e->getMessage());
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Failed to read mailer configuration."]);
        }
        break;

    case 'POST':
        $input = json_decode(file_get_contents('php://input'), true);
        if (!is_array($input)) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Invalid JSON payload."]);
            exit();
        }

        if ($action === 'test') {
            $mailbox = ($input['mailbox'] ?? 'enquiry') === 'careers' ? 'careers' : 'enquiry';
            $target = $mailbox === 'careers' ? JERUSH_CAREERS_EMAIL : JERUSH_ENQUIRY_EMAIL;

            $result = sendJerushFormEmail($mailbox, [
                'strictSmtpOnly' => true,
                'title' => 'Hostinger Mailer Diagnostic Test',
                'subtitle' => 'Sent from Jerush Admin Settings to verify ' . $target,
                'subject' => 'Jerush Hostinger Mailer Verification for ' . $target,
                'rows' => [
                    'Target Mailbox' => $target,
                    'Triggered By' => 'Jerush Admin Console',
                    'Server Host' => $_SERVER['HTTP_HOST'] ?? 'localhost',
                    'Timestamp' => date('d M Y, h:i:s A T'),
                ],
                'messageLabel' => 'Diagnostic Status',
                'messageBody' => 'If you received this message inside ' . $target . ', your Hostinger website mailer integration is live and working properly.',
            ]);

            if (!empty($result['sent'])) {
                if (function_exists('logActivity')) {
                    logActivity("Mailer Test Sent", "Verified test email to {$result['target']} via {$result['method']}", "settings");
                }
                echo json_encode([
                    "success" => true,
                    "method" => $result['method'],
                    "target" => $result['target'],
                    "message" => "Test email delivered to {$result['target']} via {$result['method']}."
                ]);
            } else {
                http_response_code(500);
                echo json_encode([
                    "success" => false,
                    "method" => $result['method'] ?? 'none',
                    "target" => $result['target'] ?? $target,
                    "message" => $result['error'] ?: "Failed to deliver test email to {$target}."
                ]);
            }
            exit();
        }

        try {
            ensureMailerSettingsTable($db);
            $existing = getMailerSettingsRow($db);

            $smtpHost = trim((string)($input['smtpHost'] ?? ($existing['smtp_host'] ?? 'smtp.hostinger.com')));
            if (!preg_match('/^[a-zA-Z0-9.\-]+$/', $smtpHost)) {
                $smtpHost = 'smtp.hostinger.com';
            }

            $smtpPort = intval($input['smtpPort'] ?? ($existing['smtp_port'] ?? 465));
            if ($smtpPort <= 0 || $smtpPort > 65535) {
                $smtpPort = 465;
            }

            $smtpEncryption = strtolower(trim((string)($input['smtpEncryption'] ?? ($existing['smtp_encryption'] ?? 'ssl'))));
            if (!in_array($smtpEncryption, ['ssl', 'tls', 'none'], true)) {
                $smtpEncryption = 'ssl';
            }

            $enquiryEmail = sanitizeMailAddress($input['enquiryEmail'] ?? '') ?: JERUSH_ENQUIRY_EMAIL;
            $careersEmail = sanitizeMailAddress($input['careersEmail'] ?? '') ?: JERUSH_CAREERS_EMAIL;

            $newEnquiryPass = isset($input['enquiryPassword']) ? (string)$input['enquiryPassword'] : '';
            $newCareersPass = isset($input['careersPassword']) ? (string)$input['careersPassword'] : '';
            $newRecaptchaSecret = isset($input['recaptchaSecret']) ? trim((string)$input['recaptchaSecret']) : '';

            $storedEnquiryPass = $newEnquiryPass !== ''
                ? encryptMailerSecret($newEnquiryPass)
                : ($existing['enquiry_password'] ?? null);

            $storedCareersPass = $newCareersPass !== ''
                ? encryptMailerSecret($newCareersPass)
                : ($existing['careers_password'] ?? null);

            $storedRecaptchaSecret = $newRecaptchaSecret !== ''
                ? encryptMailerSecret($newRecaptchaSecret)
                : ($existing['recaptcha_secret'] ?? null);

            if (!empty($input['clearEnquiryPassword'])) $storedEnquiryPass = null;
            if (!empty($input['clearCareersPassword'])) $storedCareersPass = null;
            if (!empty($input['clearRecaptchaSecret'])) $storedRecaptchaSecret = null;

            $stmt = $db->prepare("
                INSERT INTO `mailer_settings`
                  (`id`, `smtp_host`, `smtp_port`, `smtp_encryption`, `enquiry_email`, `enquiry_password`, `careers_email`, `careers_password`, `recaptcha_secret`)
                VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                  `smtp_host` = VALUES(`smtp_host`),
                  `smtp_port` = VALUES(`smtp_port`),
                  `smtp_encryption` = VALUES(`smtp_encryption`),
                  `enquiry_email` = VALUES(`enquiry_email`),
                  `enquiry_password` = VALUES(`enquiry_password`),
                  `careers_email` = VALUES(`careers_email`),
                  `careers_password` = VALUES(`careers_password`),
                  `recaptcha_secret` = VALUES(`recaptcha_secret`)
            ");
            $stmt->execute([
                $smtpHost,
                $smtpPort,
                $smtpEncryption,
                $enquiryEmail,
                $storedEnquiryPass,
                $careersEmail,
                $storedCareersPass,
                $storedRecaptchaSecret
            ]);

            if (function_exists('logActivity')) {
                logActivity("Mailer Settings Updated", "Updated Hostinger SMTP configuration ({$smtpHost}:{$smtpPort})", "settings");
            }

            $enquiryCfg = resolveMailboxConfig('enquiry');
            $careersCfg = resolveMailboxConfig('careers');

            echo json_encode([
                "success" => true,
                "message" => "Hostinger mailer settings saved securely.",
                "smtpHost" => $enquiryCfg['smtpHost'],
                "smtpPort" => $enquiryCfg['smtpPort'],
                "smtpEncryption" => $enquiryCfg['smtpEncryption'],
                "enquiryEmail" => $enquiryCfg['targetEmail'],
                "careersEmail" => $careersCfg['targetEmail'],
                "hasEnquiryPassword" => $enquiryCfg['hasPassword'],
                "hasCareersPassword" => $careersCfg['hasPassword'],
                "enquirySource" => $enquiryCfg['source'],
                "careersSource" => $careersCfg['source'],
                "hasRecaptchaSecret" => resolveRecaptchaSecret() !== '',
            ]);
        } catch (Exception $e) {
            error_log("Mailer settings POST error: " . $e->getMessage());
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Failed to save mailer settings."]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(["success" => false, "message" => "Method not allowed."]);
        break;
}
