<?php
/**
 * Shared Hostinger Mailer Utility for Jerush Dentofacial & Cosmetic Laser Centre.
 * Supports authenticated Hostinger SMTP (SSL 465 / STARTTLS 587) with MIME HTML + attachments,
 * plus safe Hostinger PHP mail() fallback using domain-aligned From headers.
 */
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'mailer.php') {
    http_response_code(403);
    header('Content-Type: application/json; charset=UTF-8');
    echo json_encode(['success' => false, 'message' => 'Direct access forbidden.']);
    exit();
}

define('JERUSH_ENQUIRY_EMAIL', 'enquiry@jerushdentoface.com');
define('JERUSH_CAREERS_EMAIL', 'careers@jerushdentoface.com');

function sanitizeMailHeader($value) {
    $clean = str_replace(["\r", "\n", "\0"], ' ', (string)$value);
    return trim(preg_replace('/\s+/', ' ', $clean));
}

function sanitizeMailAddress($email) {
    $clean = sanitizeMailHeader($email);
    if (!$clean || !filter_var($clean, FILTER_VALIDATE_EMAIL)) {
        return '';
    }
    return $clean;
}

function escapeMailHtml($value) {
    return htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function getMailerEncryptionKey() {
    $seed = (defined('DB_NAME') ? DB_NAME : '') . '|' . (defined('DB_USER') ? DB_USER : '') . '|' . (defined('DB_PASS') ? DB_PASS : '') . '|jerush_hostinger_mailer_v1';
    return hash('sha256', $seed, true);
}

function encryptMailerSecret($plainText) {
    $plain = (string)$plainText;
    if ($plain === '') return '';
    if (function_exists('openssl_encrypt') && function_exists('random_bytes')) {
        $iv = random_bytes(16);
        $cipher = @openssl_encrypt($plain, 'aes-256-cbc', getMailerEncryptionKey(), OPENSSL_RAW_DATA, $iv);
        if ($cipher !== false) {
            return 'enc:' . base64_encode($iv . $cipher);
        }
    }
    return '';
}

function decryptMailerSecret($storedValue) {
    $raw = (string)$storedValue;
    if ($raw === '') return '';
    if (strpos($raw, 'enc:') === 0 && function_exists('openssl_decrypt')) {
        $decoded = base64_decode(substr($raw, 4), true);
        if ($decoded !== false && strlen($decoded) > 16) {
            $iv = substr($decoded, 0, 16);
            $cipher = substr($decoded, 16);
            $plain = @openssl_decrypt($cipher, 'aes-256-cbc', getMailerEncryptionKey(), OPENSSL_RAW_DATA, $iv);
            if ($plain !== false) {
                return $plain;
            }
        }
    }
    return '';
}

function ensureMailerSettingsTable($db) {
    static $ready = false;
    if ($ready) return;
    $db->exec("
        CREATE TABLE IF NOT EXISTS `mailer_settings` (
          `id` TINYINT PRIMARY KEY,
          `smtp_host` VARCHAR(255) NOT NULL DEFAULT 'smtp.hostinger.com',
          `smtp_port` INT NOT NULL DEFAULT 465,
          `smtp_encryption` VARCHAR(16) NOT NULL DEFAULT 'ssl',
          `enquiry_email` VARCHAR(255) NOT NULL DEFAULT 'enquiry@jerushdentoface.com',
          `enquiry_password` TEXT DEFAULT NULL,
          `careers_email` VARCHAR(255) NOT NULL DEFAULT 'careers@jerushdentoface.com',
          `careers_password` TEXT DEFAULT NULL,
          `recaptcha_secret` TEXT DEFAULT NULL,
          `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    // Safe upgrade for existing installations created before recaptcha_secret existed
    $colCheck = $db->query("SHOW COLUMNS FROM `mailer_settings` LIKE 'recaptcha_secret'");
    if ($colCheck && !$colCheck->fetch()) {
        @$db->exec("ALTER TABLE `mailer_settings` ADD COLUMN `recaptcha_secret` TEXT DEFAULT NULL AFTER `careers_password`");
    }
    $ready = true;
}

/**
 * Resolve optional Google reCAPTCHA v2 Secret Key from external config, env, or encrypted DB settings.
 */
function resolveRecaptchaSecret() {
    if (defined('RECAPTCHA_SECRET_KEY') && RECAPTCHA_SECRET_KEY !== '') {
        return (string)RECAPTCHA_SECRET_KEY;
    }
    $envVal = getenv('RECAPTCHA_SECRET_KEY');
    if ($envVal !== false && $envVal !== '') {
        return (string)$envVal;
    }
    if (function_exists('getDB')) {
        $dbRow = getMailerSettingsRow(getDB());
        if (!empty($dbRow['recaptcha_secret'])) {
            return decryptMailerSecret($dbRow['recaptcha_secret']);
        }
    }
    return '';
}

function getMailerSettingsRow($db) {
    try {
        ensureMailerSettingsTable($db);
        $stmt = $db->query("SELECT * FROM `mailer_settings` WHERE `id` = 1 LIMIT 1");
        $row = $stmt ? $stmt->fetch() : null;
        return is_array($row) ? $row : [];
    } catch (Exception $e) {
        error_log("Mailer settings fetch error: " . $e->getMessage());
        return [];
    }
}

/**
 * Resolve mailbox settings cleanly from external config (jerush-config.php / env) or DB mailer_settings.
 * Never returns plaintext password to API responses — server-side delivery use only.
 */
function resolveMailboxConfig($mailboxType = 'enquiry') {
    $isCareers = ($mailboxType === 'careers');
    $defaultEmail = $isCareers ? JERUSH_CAREERS_EMAIL : JERUSH_ENQUIRY_EMAIL;

    $dbRow = [];
    if (function_exists('getDB')) {
        $dbRow = getMailerSettingsRow(getDB());
    }

    $smtpHost = defined('SMTP_HOST') && SMTP_HOST
        ? SMTP_HOST
        : (getenv('SMTP_HOST') ?: (!empty($dbRow['smtp_host']) ? $dbRow['smtp_host'] : 'smtp.hostinger.com'));

    $smtpPort = defined('SMTP_PORT') && SMTP_PORT
        ? intval(SMTP_PORT)
        : (getenv('SMTP_PORT') ? intval(getenv('SMTP_PORT')) : (!empty($dbRow['smtp_port']) ? intval($dbRow['smtp_port']) : 465));

    $smtpEncryption = defined('SMTP_SECURE') && SMTP_SECURE
        ? strtolower((string)SMTP_SECURE)
        : (getenv('SMTP_SECURE') ? strtolower((string)getenv('SMTP_SECURE')) : (!empty($dbRow['smtp_encryption']) ? strtolower((string)$dbRow['smtp_encryption']) : ($smtpPort === 587 ? 'tls' : 'ssl')));

    $targetEmail = $isCareers
        ? (!empty($dbRow['careers_email']) ? sanitizeMailAddress($dbRow['careers_email']) : $defaultEmail)
        : (!empty($dbRow['enquiry_email']) ? sanitizeMailAddress($dbRow['enquiry_email']) : $defaultEmail);
    if (!$targetEmail) {
        $targetEmail = $defaultEmail;
    }

    $smtpPass = '';
    $source = 'none';

    if ($isCareers) {
        if (defined('SMTP_CAREERS_PASS') && SMTP_CAREERS_PASS !== '') {
            $smtpPass = (string)SMTP_CAREERS_PASS;
            $source = 'external';
        } elseif (defined('MAIL_CAREERS_PASS') && MAIL_CAREERS_PASS !== '') {
            $smtpPass = (string)MAIL_CAREERS_PASS;
            $source = 'external';
        } elseif (getenv('SMTP_CAREERS_PASS') !== false && getenv('SMTP_CAREERS_PASS') !== '') {
            $smtpPass = (string)getenv('SMTP_CAREERS_PASS');
            $source = 'env';
        } elseif (defined('SMTP_PASS') && SMTP_PASS !== '') {
            $smtpPass = (string)SMTP_PASS;
            $source = 'external';
        } elseif (!empty($dbRow['careers_password'])) {
            $smtpPass = decryptMailerSecret($dbRow['careers_password']);
            $source = $smtpPass !== '' ? 'database' : 'none';
        }
    } else {
        if (defined('SMTP_ENQUIRY_PASS') && SMTP_ENQUIRY_PASS !== '') {
            $smtpPass = (string)SMTP_ENQUIRY_PASS;
            $source = 'external';
        } elseif (defined('MAIL_ENQUIRY_PASS') && MAIL_ENQUIRY_PASS !== '') {
            $smtpPass = (string)MAIL_ENQUIRY_PASS;
            $source = 'external';
        } elseif (getenv('SMTP_ENQUIRY_PASS') !== false && getenv('SMTP_ENQUIRY_PASS') !== '') {
            $smtpPass = (string)getenv('SMTP_ENQUIRY_PASS');
            $source = 'env';
        } elseif (defined('SMTP_PASS') && SMTP_PASS !== '') {
            $smtpPass = (string)SMTP_PASS;
            $source = 'external';
        } elseif (!empty($dbRow['enquiry_password'])) {
            $smtpPass = decryptMailerSecret($dbRow['enquiry_password']);
            $source = $smtpPass !== '' ? 'database' : 'none';
        }
    }

    $smtpUser = $targetEmail;
    if ($isCareers && defined('SMTP_CAREERS_USER') && SMTP_CAREERS_USER) {
        $smtpUser = sanitizeMailAddress(SMTP_CAREERS_USER) ?: $targetEmail;
    } elseif (!$isCareers && defined('SMTP_ENQUIRY_USER') && SMTP_ENQUIRY_USER) {
        $smtpUser = sanitizeMailAddress(SMTP_ENQUIRY_USER) ?: $targetEmail;
    } elseif (defined('SMTP_USER') && SMTP_USER && $source === 'external') {
        $smtpUser = sanitizeMailAddress(SMTP_USER) ?: $targetEmail;
    }

    return [
        'mailboxType' => $mailboxType,
        'targetEmail' => $targetEmail,
        'smtpHost' => trim((string)$smtpHost),
        'smtpPort' => $smtpPort > 0 ? $smtpPort : 465,
        'smtpEncryption' => in_array($smtpEncryption, ['ssl', 'tls', 'none'], true) ? $smtpEncryption : 'ssl',
        'smtpUser' => $smtpUser,
        'smtpPass' => $smtpPass,
        'hasPassword' => $smtpPass !== '',
        'source' => $source,
    ];
}

function encodeMailHeaderValue($value) {
    $clean = sanitizeMailHeader($value);
    if ($clean === '') return '';
    // Keep pure ASCII headers readable to avoid unnecessary RFC-2047 Base64 spam penalties
    if (preg_match('/[^\x20-\x7E]/', $clean)) {
        return '=?UTF-8?B?' . base64_encode($clean) . '?=';
    }
    return $clean;
}

function formatMailAddressHeader($email, $displayName = '') {
    $cleanEmail = sanitizeMailAddress($email);
    if ($cleanEmail === '') return '';
    $cleanName = sanitizeMailHeader($displayName);
    if ($cleanName === '') {
        return '<' . $cleanEmail . '>';
    }
    if (preg_match('/[^\x20-\x7E]/', $cleanName)) {
        return '=?UTF-8?B?' . base64_encode($cleanName) . '?= <' . $cleanEmail . '>';
    }
    $safeQuoted = str_replace(['"', '\\'], '', $cleanName);
    return '"' . $safeQuoted . '" <' . $cleanEmail . '>';
}

function buildMimeEmailPackage($params) {
    $toEmail = sanitizeMailAddress($params['toEmail'] ?? '');
    $fromEmail = sanitizeMailAddress($params['fromEmail'] ?? '');
    $fromName = sanitizeMailHeader($params['fromName'] ?? 'Jerush Dentofacial');
    $replyToEmail = sanitizeMailAddress($params['replyToEmail'] ?? '');
    $replyToName = sanitizeMailHeader($params['replyToName'] ?? '');
    $subject = sanitizeMailHeader($params['subject'] ?? 'Website Enquiry');
    $textBody = (string)($params['textBody'] ?? '');
    $htmlBody = (string)($params['htmlBody'] ?? '');
    $attachments = is_array($params['attachments'] ?? null) ? $params['attachments'] : [];

    $encodedSubject = encodeMailHeaderValue($subject);
    $domain = substr(strrchr($fromEmail, '@') ?: '@jerushdentoface.com', 1);
    $messageId = '<' . bin2hex(random_bytes(12)) . '@' . $domain . '>';
    $altBoundary = '=_JerushAlt_' . bin2hex(random_bytes(10));
    $mixedBoundary = '=_JerushMix_' . bin2hex(random_bytes(10));

    $headers = [
        'Date: ' . date('r'),
        'Message-ID: ' . $messageId,
        'From: ' . formatMailAddressHeader($fromEmail, $fromName),
        'X-Mailer: JerushMailer/2.0',
        'X-Auto-Response-Suppress: OOF, AutoReply',
        'MIME-Version: 1.0',
    ];

    if ($replyToEmail !== '') {
        $headers[] = 'Reply-To: ' . formatMailAddressHeader($replyToEmail, $replyToName);
    }

    $normText = str_replace(["\r\n", "\r"], "\n", $textBody);
    $normText = str_replace("\n", "\r\n", $normText);
    $normHtml = str_replace(["\r\n", "\r"], "\n", $htmlBody);
    $normHtml = str_replace("\n", "\r\n", $normHtml);

    $altPart = "--{$altBoundary}\r\n"
        . "Content-Type: text/plain; charset=UTF-8\r\n"
        . "Content-Transfer-Encoding: quoted-printable\r\n\r\n"
        . quoted_printable_encode($normText) . "\r\n"
        . "--{$altBoundary}\r\n"
        . "Content-Type: text/html; charset=UTF-8\r\n"
        . "Content-Transfer-Encoding: quoted-printable\r\n\r\n"
        . quoted_printable_encode($normHtml) . "\r\n"
        . "--{$altBoundary}--\r\n";

    $hasValidAttachment = false;
    $attachmentParts = '';
    foreach ($attachments as $att) {
        if (empty($att['bytes']) || empty($att['filename'])) continue;
        $safeFilename = sanitizeMailHeader(str_replace(['"', '\\', '/'], '_', basename($att['filename'])));
        $mimeType = sanitizeMailHeader($att['mime'] ?? 'application/octet-stream');
        $attachmentParts .= "--{$mixedBoundary}\r\n"
            . "Content-Type: {$mimeType}; name=\"{$safeFilename}\"\r\n"
            . "Content-Transfer-Encoding: base64\r\n"
            . "Content-Disposition: attachment; filename=\"{$safeFilename}\"\r\n\r\n"
            . chunk_split(base64_encode($att['bytes'])) . "\r\n";
        $hasValidAttachment = true;
    }

    if ($hasValidAttachment) {
        $headers[] = 'Content-Type: multipart/mixed; boundary="' . $mixedBoundary . '"';
        $body = "--{$mixedBoundary}\r\n"
            . 'Content-Type: multipart/alternative; boundary="' . $altBoundary . "\"\r\n\r\n"
            . $altPart . "\r\n"
            . $attachmentParts
            . "--{$mixedBoundary}--\r\n";
    } else {
        $headers[] = 'Content-Type: multipart/alternative; boundary="' . $altBoundary . '"';
        $body = $altPart;
    }

    return [
        'to' => $toEmail,
        'subject' => $subject,
        'encodedSubject' => $encodedSubject,
        'headers' => $headers,
        'body' => $body,
    ];
}

function readSmtpResponse($fp) {
    $response = '';
    $code = 0;
    while (!feof($fp)) {
        $line = fgets($fp, 515);
        if ($line === false) break;
        $response .= $line;
        if (preg_match('/^(\d{3})([\s-])/', $line, $m)) {
            $code = intval($m[1]);
            if ($m[2] === ' ') {
                break;
            }
        } else {
            break;
        }
    }
    return ['code' => $code, 'raw' => trim($response)];
}

function sendSmtpCommand($fp, $command, $expectedCodes) {
    if ($command !== null) {
        fwrite($fp, $command . "\r\n");
    }
    $resp = readSmtpResponse($fp);
    $expected = is_array($expectedCodes) ? $expectedCodes : [$expectedCodes];
    if (!in_array($resp['code'], $expected, true)) {
        throw new Exception("SMTP unexpected response (" . $resp['code'] . "): " . $resp['raw']);
    }
    return $resp;
}

function sendViaHostingerSmtp($config, $mimePackage, $toEmail) {
    $host = $config['smtpHost'];
    $port = intval($config['smtpPort']);
    $enc = $config['smtpEncryption'];
    $user = $config['smtpUser'];
    $pass = $config['smtpPass'];

    if (!$host || !$user || $pass === '') {
        throw new Exception("SMTP credentials are not configured.");
    }

    $transport = ($enc === 'ssl') ? "ssl://{$host}:{$port}" : "tcp://{$host}:{$port}";
    $ctx = stream_context_create([
        'ssl' => [
            'verify_peer' => true,
            'verify_peer_name' => true,
            'allow_self_signed' => false,
        ],
    ]);

    $errno = 0;
    $errstr = '';
    $fp = @stream_socket_client($transport, $errno, $errstr, 15, STREAM_CLIENT_CONNECT, $ctx);
    if (!$fp) {
        throw new Exception("Could not connect to SMTP {$host}:{$port} ({$errno}: {$errstr})");
    }
    stream_set_timeout($fp, 15);

    try {
        sendSmtpCommand($fp, null, 220);
        $ehloHost = preg_replace('/[^a-zA-Z0-9.\-]/', '', $_SERVER['HTTP_HOST'] ?? 'www.jerushdentoface.com') ?: 'www.jerushdentoface.com';
        sendSmtpCommand($fp, "EHLO {$ehloHost}", 250);

        if ($enc === 'tls') {
            sendSmtpCommand($fp, "STARTTLS", 220);
            $cryptoMethod = defined('STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT')
                ? (defined('STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT')
                    ? (STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT | STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT)
                    : STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT)
                : STREAM_CRYPTO_METHOD_TLS_CLIENT;
            if (!@stream_socket_enable_crypto($fp, true, $cryptoMethod)) {
                throw new Exception("Failed enabling STARTTLS encryption.");
            }
            sendSmtpCommand($fp, "EHLO {$ehloHost}", 250);
        }

        sendSmtpCommand($fp, "AUTH LOGIN", 334);
        sendSmtpCommand($fp, base64_encode($user), 334);
        sendSmtpCommand($fp, base64_encode($pass), 235);

        sendSmtpCommand($fp, "MAIL FROM:<{$user}>", 250);
        sendSmtpCommand($fp, "RCPT TO:<{$toEmail}>", [250, 251]);
        sendSmtpCommand($fp, "DATA", 354);

        $allHeaders = array_merge(
            [
                'To: <' . $toEmail . '>',
                'Subject: ' . $mimePackage['encodedSubject'],
            ],
            $mimePackage['headers']
        );

        $rawMessage = implode("\r\n", $allHeaders) . "\r\n\r\n" . $mimePackage['body'];
        $rawMessage = str_replace(["\r\n", "\r"], "\n", $rawMessage);
        $rawMessage = str_replace("\n", "\r\n", $rawMessage);
        // Dot-stuff lines beginning with '.' per RFC 5321
        $rawMessage = preg_replace('/^\./m', '..', $rawMessage);

        fwrite($fp, $rawMessage . "\r\n.\r\n");
        sendSmtpCommand($fp, null, 250);
        @fwrite($fp, "QUIT\r\n");
        fclose($fp);
        return true;
    } catch (Exception $e) {
        @fwrite($fp, "QUIT\r\n");
        @fclose($fp);
        throw $e;
    }
}

function sendViaPhpMail($mimePackage, $fromEmail) {
    if (!function_exists('mail')) {
        throw new Exception("PHP mail() function is unavailable on this server.");
    }
    $eol = PHP_EOL;
    $headerString = implode($eol, $mimePackage['headers']);
    $bodyString = str_replace(["\r\n", "\r"], "\n", $mimePackage['body']);
    if ($eol !== "\n") {
        $bodyString = str_replace("\n", $eol, $bodyString);
    }
    $ok = @mail($mimePackage['to'], $mimePackage['encodedSubject'], $bodyString, $headerString, '-f' . $fromEmail);
    if (!$ok) {
        $ok = @mail($mimePackage['to'], $mimePackage['encodedSubject'], $bodyString, $headerString);
    }
    if (!$ok) {
        $lastErr = error_get_last();
        throw new Exception("Hostinger PHP mail() rejected message" . (!empty($lastErr['message']) ? ": " . $lastErr['message'] : "."));
    }
    return true;
}

function buildJerushMailHtml($title, $subtitle, $rows, $messageLabel = '', $messageBody = '', $footerNote = '') {
    $rowsHtml = '';
    foreach ($rows as $label => $value) {
        $valStr = trim((string)$value);
        if ($valStr === '') continue;
        $rowsHtml .= '<tr>'
            . '<td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:0.04em;width:36%;vertical-align:top;">'
            . escapeMailHtml($label)
            . '</td>'
            . '<td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:14px;font-weight:600;color:#0f172a;vertical-align:top;">'
            . nl2br(escapeMailHtml($valStr))
            . '</td>'
            . '</tr>';
    }

    $messageBlock = '';
    if (trim((string)$messageBody) !== '') {
        $messageBlock = '<div style="margin-top:18px;padding:14px 16px;background:#f8fafc;border:1px solid #e2e8f0;border-left:4px solid #1E97D4;border-radius:10px;">'
            . '<div style="font-size:11px;font-weight:700;color:#2853A4;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:6px;">'
            . escapeMailHtml($messageLabel ?: 'Message')
            . '</div>'
            . '<div style="font-size:14px;line-height:1.6;color:#1e293b;">'
            . nl2br(escapeMailHtml($messageBody))
            . '</div>'
            . '</div>';
    }

    return '<!DOCTYPE html><html><body style="margin:0;padding:20px;background-color:#f1f5f9;font-family:Inter,Segoe UI,Arial,sans-serif;color:#0f172a;">'
        . '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 10px 30px rgba(15,23,42,0.08);">'
        . '<tr><td style="padding:24px 28px;background:linear-gradient(135deg,#071324 0%,#2853A4 65%,#1E97D4 100%);color:#ffffff;">'
        . '<div style="font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#7dd3fc;margin-bottom:6px;">JERUSH DENTOFACIAL &amp; COSMETIC LASER CENTRE</div>'
        . '<h1 style="margin:0;font-size:20px;line-height:1.35;font-weight:800;color:#ffffff;">' . escapeMailHtml($title) . '</h1>'
        . ($subtitle ? '<p style="margin:6px 0 0 0;font-size:13px;color:#dbeafe;">' . escapeMailHtml($subtitle) . '</p>' : '')
        . '</td></tr>'
        . '<tr><td style="padding:24px 28px;">'
        . '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">'
        . $rowsHtml
        . '</table>'
        . $messageBlock
        . ($footerNote ? '<p style="margin:20px 0 0 0;font-size:11.5px;color:#64748b;line-height:1.5;">' . escapeMailHtml($footerNote) . '</p>' : '')
        . '</td></tr>'
        . '</table>'
        . '</body></html>';
}

function buildJerushMailText($title, $rows, $messageLabel = '', $messageBody = '', $footerNote = '') {
    $lines = [
        'JERUSH DENTOFACIAL & COSMETIC LASER CENTRE',
        strtoupper($title),
        str_repeat('-', 50),
    ];
    foreach ($rows as $label => $value) {
        $valStr = trim((string)$value);
        if ($valStr !== '') {
            $lines[] = $label . ': ' . $valStr;
        }
    }
    if (trim((string)$messageBody) !== '') {
        $lines[] = '';
        $lines[] = ($messageLabel ?: 'Message') . ':';
        $lines[] = $messageBody;
    }
    if ($footerNote !== '') {
        $lines[] = '';
        $lines[] = $footerNote;
    }
    return implode("\n", $lines);
}

/**
 * Send a structured website notification email to Hostinger mailbox ('enquiry' or 'careers').
 * Returns ['sent' => bool, 'method' => 'smtp'|'php_mail'|'none', 'target' => string, 'error' => ?string]
 */
function sendJerushFormEmail($mailboxType, $options = []) {
    $config = resolveMailboxConfig($mailboxType);
    $toEmail = $config['targetEmail'];
    $fromEmail = $config['smtpUser'] ?: $toEmail;

    $title = (string)($options['title'] ?? 'New Website Submission');
    $subtitle = (string)($options['subtitle'] ?? 'Submitted via www.jerushdentoface.com');
    $subject = (string)($options['subject'] ?? $title);
    $rows = is_array($options['rows'] ?? null) ? $options['rows'] : [];
    $messageLabel = (string)($options['messageLabel'] ?? 'Message');
    $messageBody = (string)($options['messageBody'] ?? '');
    $footerNote = (string)($options['footerNote'] ?? ('Received on ' . date('d M Y, h:i A T') . ' • Reply directly to contact the sender.'));

    $mimePackage = buildMimeEmailPackage([
        'toEmail' => $toEmail,
        'fromEmail' => $fromEmail,
        'fromName' => $mailboxType === 'careers' ? 'Jerush Careers Portal' : 'Jerush Patient Desk',
        'replyToEmail' => (string)($options['replyToEmail'] ?? ''),
        'replyToName' => (string)($options['replyToName'] ?? ''),
        'subject' => $subject,
        'textBody' => buildJerushMailText($title, $rows, $messageLabel, $messageBody, $footerNote),
        'htmlBody' => buildJerushMailHtml($title, $subtitle, $rows, $messageLabel, $messageBody, $footerNote),
        'attachments' => $options['attachments'] ?? [],
    ]);

    $strictSmtpOnly = !empty($options['strictSmtpOnly']);
    $smtpError = null;

    if ($config['hasPassword']) {
        try {
            sendViaHostingerSmtp($config, $mimePackage, $toEmail);
            return [
                'sent' => true,
                'method' => 'smtp',
                'target' => $toEmail,
                'error' => null,
            ];
        } catch (Exception $e) {
            $smtpError = $e->getMessage();
            error_log("Hostinger SMTP error ({$toEmail}): " . $smtpError);
            if ($strictSmtpOnly) {
                return [
                    'sent' => false,
                    'method' => 'smtp',
                    'target' => $toEmail,
                    'error' => $smtpError,
                ];
            }
        }
    }

    // Fallback to Hostinger server mail() when SMTP isn't configured yet or if fallback permitted
    try {
        sendViaPhpMail($mimePackage, $fromEmail);
        return [
            'sent' => true,
            'method' => 'php_mail',
            'target' => $toEmail,
            'error' => $smtpError,
        ];
    } catch (Exception $e) {
        $mailErr = $e->getMessage();
        error_log("Hostinger mail() error ({$toEmail}): " . $mailErr);
        return [
            'sent' => false,
            'method' => $config['hasPassword'] ? 'smtp+php_mail' : 'php_mail',
            'target' => $toEmail,
            'error' => $smtpError ? ($smtpError . ' | Fallback: ' . $mailErr) : $mailErr,
        ];
    }
}
