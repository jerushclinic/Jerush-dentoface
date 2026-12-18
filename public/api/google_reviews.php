<?php
require_once 'db.php';

$db = getDB();

function ensureGoogleReviewSettingsTable($db) {
    $db->exec("CREATE TABLE IF NOT EXISTS `google_review_settings` (
        `id` INT AUTO_INCREMENT PRIMARY KEY,
        `enabled` TINYINT(1) NOT NULL DEFAULT 0,
        `api_key` VARCHAR(255) NOT NULL DEFAULT '',
        `place_id_thuckalay` VARCHAR(255) NOT NULL DEFAULT '',
        `place_id_chennai` VARCHAR(255) NOT NULL DEFAULT '',
        `place_id_trichy` VARCHAR(255) NOT NULL DEFAULT '',
        `place_id_uae` VARCHAR(255) NOT NULL DEFAULT '',
        `cache_hours` INT NOT NULL DEFAULT 12,
        `cached_payload` LONGTEXT DEFAULT NULL,
        `cached_at` INT NOT NULL DEFAULT 0,
        `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
}

function httpGetJsonWithHeaders($url, $headers = []) {
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_TIMEOUT => 10,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_HTTPHEADER => $headers
        ]);
        $body = curl_exec($ch);
        $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $err = curl_error($ch);
        curl_close($ch);
        if ($body === false) {
            return ['ok' => false, 'status' => 0, 'error' => $err ?: 'cURL request failed', 'data' => null];
        }
        $decoded = json_decode($body, true);
        $errMsg = "HTTP $code";
        if (is_array($decoded)) {
            if (!empty($decoded['error']['message'])) {
                $errMsg = $decoded['error']['message'];
            } elseif (!empty($decoded['error_message'])) {
                $errMsg = $decoded['error_message'];
            }
        }
        return [
            'ok' => $code >= 200 && $code < 300 && is_array($decoded),
            'status' => $code,
            'error' => $errMsg,
            'data' => $decoded
        ];
    }

    $ctx = stream_context_create([
        'http' => [
            'method' => 'GET',
            'timeout' => 10,
            'ignore_errors' => true,
            'header' => implode("\r\n", $headers)
        ]
    ]);
    $body = @file_get_contents($url, false, $ctx);
    if ($body === false) {
        return ['ok' => false, 'status' => 0, 'error' => 'HTTP stream request failed', 'data' => null];
    }
    $decoded = json_decode($body, true);
    return [
        'ok' => is_array($decoded) && empty($decoded['error']) && empty($decoded['error_message']),
        'status' => 200,
        'error' => is_array($decoded) ? ($decoded['error']['message'] ?? ($decoded['error_message'] ?? '')) : 'Invalid JSON',
        'data' => $decoded
    ];
}

function fetchGooglePlaceReviews($placeId, $apiKey, $branchLabel) {
    $cleanPlaceId = trim((string)$placeId);
    $cleanKey = trim((string)$apiKey);
    if ($cleanPlaceId === '' || $cleanKey === '') {
        return null;
    }

    // 1. Try Official Google Places API (New v1)
    $v1Url = 'https://places.googleapis.com/v1/places/' . rawurlencode($cleanPlaceId);
    $v1Res = httpGetJsonWithHeaders($v1Url, [
        'X-Goog-Api-Key: ' . $cleanKey,
        'X-Goog-FieldMask: id,displayName,rating,userRatingCount,googleMapsUri,reviews'
    ]);

    if ($v1Res['ok'] && is_array($v1Res['data']) && isset($v1Res['data']['rating'])) {
        $d = $v1Res['data'];
        $mapped = [];
        if (!empty($d['reviews']) && is_array($d['reviews'])) {
            foreach ($d['reviews'] as $idx => $r) {
                $author = $r['authorAttribution']['displayName'] ?? 'Google Patient';
                $text = $r['originalText']['text'] ?? ($r['text']['text'] ?? '');
                if (trim($text) === '') continue;
                $ts = !empty($r['publishTime']) ? strtotime($r['publishTime']) : (time() - ($idx * 86400));
                $mapped[] = [
                    'id' => 'g-' . substr(md5($cleanPlaceId . '-' . $author . '-' . substr($text, 0, 24)), 0, 12),
                    'source' => 'google',
                    'branch' => $branchLabel,
                    'location' => $branchLabel,
                    'name' => $author,
                    'rating' => max(1, min(5, intval($r['rating'] ?? 5))),
                    'treatment' => 'Google Business Review',
                    'image' => $r['authorAttribution']['photoUri'] ?? '',
                    'authorUrl' => $r['authorAttribution']['uri'] ?? ($d['googleMapsUri'] ?? ''),
                    'relativeTime' => $r['relativePublishTimeDescription'] ?? '',
                    'timestamp' => $ts ?: time(),
                    'text' => trim($text)
                ];
            }
        }
        return [
            'ok' => true,
            'rating' => floatval($d['rating']),
            'totalCount' => intval($d['userRatingCount'] ?? count($mapped)),
            'mapsUri' => $d['googleMapsUri'] ?? ("https://search.google.com/local/writereview?placeid=" . urlencode($cleanPlaceId)),
            'writeReviewUrl' => "https://search.google.com/local/writereview?placeid=" . urlencode($cleanPlaceId),
            'reviews' => $mapped
        ];
    }

    // 2. Automatic Fallback to Google Places API (Legacy Details Endpoint)
    $legacyUrl = 'https://maps.googleapis.com/maps/api/place/details/json?place_id='
        . urlencode($cleanPlaceId)
        . '&fields=name,rating,user_ratings_total,url,reviews'
        . '&reviews_sort=newest'
        . '&key=' . urlencode($cleanKey);
    $legacyRes = httpGetJsonWithHeaders($legacyUrl);

    if ($legacyRes['ok'] && is_array($legacyRes['data']) && ($legacyRes['data']['status'] ?? '') === 'OK') {
        $result = $legacyRes['data']['result'] ?? [];
        $mapped = [];
        if (!empty($result['reviews']) && is_array($result['reviews'])) {
            foreach ($result['reviews'] as $r) {
                $author = $r['author_name'] ?? 'Google Patient';
                $text = $r['text'] ?? '';
                if (trim($text) === '') continue;
                $mapped[] = [
                    'id' => 'g-' . substr(md5($cleanPlaceId . '-' . $author . '-' . substr($text, 0, 24)), 0, 12),
                    'source' => 'google',
                    'branch' => $branchLabel,
                    'location' => $branchLabel,
                    'name' => $author,
                    'rating' => max(1, min(5, intval($r['rating'] ?? 5))),
                    'treatment' => 'Google Business Review',
                    'image' => $r['profile_photo_url'] ?? '',
                    'authorUrl' => $r['author_url'] ?? ($result['url'] ?? ''),
                    'relativeTime' => $r['relative_time_description'] ?? '',
                    'timestamp' => intval($r['time'] ?? time()),
                    'text' => trim($text)
                ];
            }
        }
        return [
            'ok' => true,
            'rating' => floatval($result['rating'] ?? 4.8),
            'totalCount' => intval($result['user_ratings_total'] ?? count($mapped)),
            'mapsUri' => $result['url'] ?? ("https://search.google.com/local/writereview?placeid=" . urlencode($cleanPlaceId)),
            'writeReviewUrl' => "https://search.google.com/local/writereview?placeid=" . urlencode($cleanPlaceId),
            'reviews' => $mapped
        ];
    }

    $errorMsg = $v1Res['error'] ?: ($legacyRes['data']['error_message'] ?? ($legacyRes['data']['status'] ?? ($legacyRes['error'] ?: 'Unable to fetch Place details')));
    return [
        'ok' => false,
        'error' => $errorMsg
    ];
}

function buildWriteReviewLinks($row) {
    $branches = [
        'thuckalay' => trim((string)($row['place_id_thuckalay'] ?? '')),
        'chennai' => trim((string)($row['place_id_chennai'] ?? '')),
        'trichy' => trim((string)($row['place_id_trichy'] ?? ''))
    ];
    $fallbacks = [
        'thuckalay' => 'https://g.page/r/CWwRysJldQJZEBM/review',
        'chennai' => 'https://g.page/r/CSJXnBW82h8tEBM/review',
        'trichy' => 'https://g.page/r/CbXTRm8xYU3fEBM/review'
    ];
    $links = [];
    foreach ($branches as $key => $pid) {
        $links[$key] = $pid !== ''
            ? 'https://search.google.com/local/writereview?placeid=' . urlencode($pid)
            : $fallbacks[$key];
    }
    return $links;
}

function maskApiKey($key) {
    $k = trim((string)$key);
    if ($k === '') return '';
    $len = strlen($k);
    if ($len <= 8) return str_repeat('*', $len);
    return substr($k, 0, 4) . str_repeat('*', max(4, $len - 8)) . substr($k, -4);
}

function runSyncAndCache($db, $row) {
    $branches = [
        ['key' => 'thuckalay', 'label' => 'Thuckalay', 'pid' => trim((string)($row['place_id_thuckalay'] ?? ''))],
        ['key' => 'chennai', 'label' => 'Chennai', 'pid' => trim((string)($row['place_id_chennai'] ?? ''))],
        ['key' => 'trichy', 'label' => 'Trichy', 'pid' => trim((string)($row['place_id_trichy'] ?? ''))]
    ];

    $apiKey = trim((string)($row['api_key'] ?? ''));
    $allReviews = [];
    $weightedRatingSum = 0;
    $totalCountSum = 0;
    $fallbackRatingSum = 0;
    $fallbackRatingCount = 0;
    $errors = [];

    foreach ($branches as $b) {
        if ($b['pid'] === '') continue;
        $res = fetchGooglePlaceReviews($b['pid'], $apiKey, $b['label']);
        if (!$res) continue;
        if (!empty($res['ok'])) {
            $cnt = intval($res['totalCount'] ?? 0);
            $rat = floatval($res['rating'] ?? 4.8);
            if ($cnt > 0) {
                $weightedRatingSum += ($rat * $cnt);
                $totalCountSum += $cnt;
            } else {
                $fallbackRatingSum += $rat;
                $fallbackRatingCount += 1;
            }
            if (!empty($res['reviews'])) {
                foreach ($res['reviews'] as $rv) {
                    $allReviews[] = $rv;
                }
            }
        } else {
            $errors[] = $b['label'] . ': ' . ($res['error'] ?? 'Sync failed');
        }
    }

    if ($totalCountSum === 0 && $fallbackRatingCount === 0) {
        return [
            'ok' => false,
            'error' => !empty($errors) ? implode(' | ', $errors) : 'No valid Google Place IDs responded.'
        ];
    }

    usort($allReviews, function($a, $b) {
        return intval($b['timestamp'] ?? 0) <=> intval($a['timestamp'] ?? 0);
    });

    $avgRating = $totalCountSum > 0
        ? round($weightedRatingSum / $totalCountSum, 1)
        : round($fallbackRatingSum / max(1, $fallbackRatingCount), 1);

    $nowTs = time();
    $payload = [
        'connected' => true,
        'rating' => $avgRating,
        'totalReviews' => $totalCountSum,
        'reviews' => $allReviews,
        'errors' => $errors,
        'syncedAt' => $nowTs
    ];

    $stmt = $db->prepare("UPDATE `google_review_settings` SET `cached_payload` = ?, `cached_at` = ? WHERE `id` = ?");
    $stmt->execute([json_encode($payload), $nowTs, intval($row['id'])]);

    return array_merge(['ok' => true], $payload);
}

try {
    ensureGoogleReviewSettingsTable($db);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Failed to initialize google_review_settings table."]);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $isAdmin = isAdminAuthenticated();
    $stmt = $db->query("SELECT * FROM `google_review_settings` ORDER BY id ASC LIMIT 1");
    $row = $stmt->fetch();

    if (!$row) {
        $emptyRow = [
            'place_id_thuckalay' => '',
            'place_id_chennai' => '',
            'place_id_trichy' => '',
            'place_id_uae' => ''
        ];
        $resp = [
            'connected' => false,
            'enabled' => false,
            'rating' => 4.8,
            'totalReviews' => 1250,
            'lastSyncedAt' => null,
            'writeReviewUrls' => buildWriteReviewLinks($emptyRow),
            'reviews' => []
        ];
        if ($isAdmin) {
            $resp['config'] = [
                'enabled' => false,
                'hasApiKey' => false,
                'apiKeyMasked' => '',
                'placeIdThuckalay' => '',
                'placeIdChennai' => '',
                'placeIdTrichy' => '',
                'placeIdUae' => '',
                'cacheHours' => 12
            ];
        }
        echo json_encode($resp);
        exit();
    }

    $enabled = intval($row['enabled']) === 1;
    $hasCreds = trim((string)$row['api_key']) !== '' && (
        trim((string)$row['place_id_thuckalay']) !== '' ||
        trim((string)$row['place_id_chennai']) !== '' ||
        trim((string)$row['place_id_trichy']) !== ''
    );
    $cacheHours = max(1, min(168, intval($row['cache_hours'] ?: 12)));
    $cachedAt = intval($row['cached_at'] ?? 0);
    $cacheExpired = ($cachedAt <= 0) || ((time() - $cachedAt) >= ($cacheHours * 3600));
    $forceRefresh = $isAdmin && isset($_GET['refresh']) && $_GET['refresh'] === '1';

    $cached = null;
    if (!empty($row['cached_payload'])) {
        $decoded = json_decode($row['cached_payload'], true);
        if (is_array($decoded)) $cached = $decoded;
    }

    $syncError = null;
    if ($enabled && $hasCreds && ($cacheExpired || $forceRefresh || !$cached)) {
        $fresh = runSyncAndCache($db, $row);
        if (!empty($fresh['ok'])) {
            $cached = $fresh;
            $cachedAt = intval($fresh['syncedAt'] ?? time());
        } else {
            $syncError = $fresh['error'] ?? 'Sync error';
        }
    }

    $resp = [
        'connected' => $enabled && $hasCreds && is_array($cached) && !empty($cached['reviews']),
        'enabled' => $enabled,
        'rating' => is_array($cached) && isset($cached['rating']) ? floatval($cached['rating']) : 4.8,
        'totalReviews' => is_array($cached) && intval($cached['totalReviews'] ?? 0) > 0 ? intval($cached['totalReviews']) : 1250,
        'lastSyncedAt' => $cachedAt > 0 ? date('c', $cachedAt) : null,
        'writeReviewUrls' => buildWriteReviewLinks($row),
        'reviews' => (is_array($cached) && !empty($cached['reviews']) && $enabled) ? $cached['reviews'] : []
    ];

    if ($isAdmin) {
        $resp['syncError'] = $syncError ?: (is_array($cached) && !empty($cached['errors']) ? implode(' | ', $cached['errors']) : null);
        $resp['config'] = [
            'enabled' => $enabled,
            'hasApiKey' => trim((string)$row['api_key']) !== '',
            'apiKeyMasked' => maskApiKey($row['api_key'] ?? ''),
            'placeIdThuckalay' => $row['place_id_thuckalay'] ?? '',
            'placeIdChennai' => $row['place_id_chennai'] ?? '',
            'placeIdTrichy' => $row['place_id_trichy'] ?? '',
            'placeIdUae' => $row['place_id_uae'] ?? '',
            'cacheHours' => $cacheHours
        ];
    }

    echo json_encode($resp);
    exit();
}

if ($method === 'POST' || $method === 'PUT') {
    verifyAdminToken();
    $raw = file_get_contents('php://input');
    $input = $raw ? json_decode($raw, true) : [];
    if (!is_array($input)) $input = [];

    $stmt = $db->query("SELECT * FROM `google_review_settings` ORDER BY id ASC LIMIT 1");
    $existing = $stmt->fetch();

    $enabled = isset($input['enabled']) ? ($input['enabled'] ? 1 : 0) : ($existing ? intval($existing['enabled']) : 1);
    $newKey = isset($input['apiKey']) ? trim((string)$input['apiKey']) : '';
    $apiKey = ($newKey !== '' && strpos($newKey, '****') === false)
        ? $newKey
        : ($existing ? (string)$existing['api_key'] : '');

    $pidThuckalay = trim((string)($input['placeIdThuckalay'] ?? ($existing['place_id_thuckalay'] ?? '')));
    $pidChennai = trim((string)($input['placeIdChennai'] ?? ($existing['place_id_chennai'] ?? '')));
    $pidTrichy = trim((string)($input['placeIdTrichy'] ?? ($existing['place_id_trichy'] ?? '')));
    $pidUae = trim((string)($input['placeIdUae'] ?? ($existing['place_id_uae'] ?? '')));
    $cacheHours = max(1, min(168, intval($input['cacheHours'] ?? ($existing['cache_hours'] ?? 12))));

    if ($existing) {
        $up = $db->prepare("UPDATE `google_review_settings` SET `enabled` = ?, `api_key` = ?, `place_id_thuckalay` = ?, `place_id_chennai` = ?, `place_id_trichy` = ?, `place_id_uae` = ?, `cache_hours` = ? WHERE `id` = ?");
        $up->execute([$enabled, $apiKey, $pidThuckalay, $pidChennai, $pidTrichy, $pidUae, $cacheHours, intval($existing['id'])]);
        $rowId = intval($existing['id']);
    } else {
        $ins = $db->prepare("INSERT INTO `google_review_settings` (`enabled`, `api_key`, `place_id_thuckalay`, `place_id_chennai`, `place_id_trichy`, `place_id_uae`, `cache_hours`) VALUES (?, ?, ?, ?, ?, ?, ?)");
        $ins->execute([$enabled, $apiKey, $pidThuckalay, $pidChennai, $pidTrichy, $pidUae, $cacheHours]);
        $rowId = intval($db->lastInsertId());
    }

    $rowStmt = $db->prepare("SELECT * FROM `google_review_settings` WHERE id = ?");
    $rowStmt->execute([$rowId]);
    $savedRow = $rowStmt->fetch();

    $syncResult = null;
    if (!empty($input['syncNow']) && $savedRow) {
        $syncResult = runSyncAndCache($db, $savedRow);
    }

    logActivity("Google Reviews settings updated", "Updated Google Business sync configuration", "review");

    echo json_encode([
        "success" => true,
        "syncResult" => $syncResult,
        "writeReviewUrls" => buildWriteReviewLinks($savedRow ?: []),
        "config" => [
            'enabled' => intval($savedRow['enabled']) === 1,
            'hasApiKey' => trim((string)$savedRow['api_key']) !== '',
            'apiKeyMasked' => maskApiKey($savedRow['api_key'] ?? ''),
            'placeIdThuckalay' => $savedRow['place_id_thuckalay'] ?? '',
            'placeIdChennai' => $savedRow['place_id_chennai'] ?? '',
            'placeIdTrichy' => $savedRow['place_id_trichy'] ?? '',
            'placeIdUae' => $savedRow['place_id_uae'] ?? '',
            'cacheHours' => intval($savedRow['cache_hours'])
        ]
    ]);
    exit();
}

http_response_code(405);
echo json_encode(["message" => "Method not allowed."]);
