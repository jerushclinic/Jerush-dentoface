<?php
/**
 * Self-healing /uploads/ media responder.
 * Invoked internally via .htaccess ONLY when a requested file inside /uploads/ is missing on disk.
 * 1) Checks persistent out-of-webroot backup (../jerush_uploads_backup/) and auto-restores to /uploads/.
 * 2) Otherwise matches bundled assets inside /images/ via images-stem-manifest.json + DB context.
 */
define('JERUSH_MEDIA_RESPONDER', true);
require_once __DIR__ . '/db.php';

function sendNotFoundAndExit() {
    http_response_code(404);
    header('Content-Type: text/plain; charset=UTF-8');
    header('Cache-Control: no-store, max-age=0');
    echo 'Media not found.';
    exit();
}

function streamSafeMediaFile($filePath) {
    if (!is_file($filePath) || !is_readable($filePath)) {
        sendNotFoundAndExit();
    }
    $ext = strtolower(pathinfo($filePath, PATHINFO_EXTENSION));
    $mimeMap = [
        'webp' => 'image/webp',
        'jpg'  => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'png'  => 'image/png',
        'gif'  => 'image/gif',
        'mp4'  => 'video/mp4',
        'webm' => 'video/webm',
    ];
    if (!isset($mimeMap[$ext])) {
        sendNotFoundAndExit();
    }

    http_response_code(200);
    header('Content-Type: ' . $mimeMap[$ext]);
    header('Content-Length: ' . filesize($filePath));
    header('Cache-Control: public, max-age=86400');
    header('X-Content-Type-Options: nosniff');
    readfile($filePath);
    exit();
}

function resolveMilestoneFolderKey($year, $title) {
    $y = trim((string)$year);
    $t = strtolower((string)$title);

    if ($y === '2024' || strpos($t, '2024') !== false) {
        return (strpos($t, 'chennai') !== false || strpos($t, 'third') !== false || strpos($t, 'adyar') !== false)
            ? '2024-chennai-third-phase-opening'
            : '2024-trichy-branch-opening';
    }
    if ($y === '2002' || strpos($t, 'hope began') !== false) return '2002-first-jerush-building-inaguration';
    if ($y === '2007' || strpos($t, 'first floor') !== false) return '2007-first-floor-expansion';
    if ($y === '2008' || strpos($t, 'own building') !== false) return '2008-jerush-own-new-building';
    if ($y === '2009' || strpos($t, 'diagnostic') !== false) return '2009-jerush-medical-diagnostic-centre';
    if ($y === '2010' || strpos($t, 'technology') !== false || strpos($t, 'opg') !== false) return '2010-opg-digital-x-ray-centre-opening';
    if ($y === '2015' || (strpos($t, 'chennai') !== false && strpos($t, 'first') !== false)) return '2015-chennai-expansion';
    if ($y === '2017' || strpos($t, 'building expansion') !== false) return '2017-new-own-jerush-building-expansion';
    if ($y === '2022' || strpos($t, 'cosmetic') !== false) return '2022-cosmetic-centre-expansion';
    if ($y === '2023' || strpos($t, 'second phase') !== false) return '2023-chennai-second-phase';
    if ($y === '2026' || strpos($t, 'jerushaligne') !== false || strpos($t, 'manufacturing') !== false) return '2026-jerushaligne-manufacturing-unit';
    return '2008-jerush-own-new-building';
}

function resolveEventBannerKey($title) {
    $t = strtolower((string)$title);
    if (preg_match('/\b(x-?mas|christmas|joyful)\b/', $t)) return 'x-mas-24';
    if (preg_match('/\b(estrella|bethlehem)\b/', $t)) return 'estrella-25';
    if (preg_match('/\b(crescita|anniversary)\b/', $t)) return 'crescita-23';
    if (preg_match('/\b(jerushaligne|aligner|technology\s*units?)\b/', $t)) return 'jerushaligne-opening-event';
    if (preg_match('/\b(bladbin|birthday|chairman)\b/', $t)) return 'dr-bladbin-birthday';
    if (preg_match('/\bonam\b/', $t)) return 'onam-2025';
    if (preg_match('/\b(camp|medical)\b/', $t)) return 'medical-camp';
    return 'jerushaligne-opening-event';
}

$rawPath = $_GET['path'] ?? '';
if ($rawPath === '' && !empty($_SERVER['REQUEST_URI'])) {
    $uriPath = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    if (is_string($uriPath) && preg_match('#^/uploads/(.+)$#i', $uriPath, $m)) {
        $rawPath = $m[1];
    }
}
$rawPath = ltrim((string)$rawPath, '/');

if (!preg_match('#^([a-zA-Z0-9_\-]+)/([a-zA-Z0-9_.\-]+)$#', $rawPath, $parts) || strpos($rawPath, '..') !== false) {
    sendNotFoundAndExit();
}

$subFolder = strtolower($parts[1]);
$filename  = basename($parts[2]);

$allowedFolders = ['treatments', 'milestones', 'events', 'technologies', 'notifications', 'blogs'];
if (!in_array($subFolder, $allowedFolders, true)) {
    sendNotFoundAndExit();
}

$webRoot = realpath(dirname(__DIR__));
if (!$webRoot) {
    sendNotFoundAndExit();
}

// 1. Check persistent out-of-webroot backup and auto-restore into /uploads/
$backupBase = getPersistentUploadBackupBaseDir();
if ($backupBase) {
    $backupFile = $backupBase . '/' . $subFolder . '/' . $filename;
    if (@is_file($backupFile) && @is_readable($backupFile)) {
        $uploadsRoot = $webRoot . '/uploads';
        $targetDir   = $uploadsRoot . '/' . $subFolder;
        if (!@is_dir($uploadsRoot)) @mkdir($uploadsRoot, 0755, true);
        ensureUploadsSecurityHtaccess($uploadsRoot);
        if (!@is_dir($targetDir)) @mkdir($targetDir, 0755, true);
        $targetPath = $targetDir . '/' . $filename;
        if (@is_dir($targetDir) && @is_writable($targetDir) && !@is_file($targetPath)) {
            if (@copy($backupFile, $targetPath)) {
                @chmod($targetPath, 0644);
            }
        }
        streamSafeMediaFile($backupFile);
    }
}

// 2. Load build-time generated image stem manifest for bundled /images/* assets
$manifestPath = __DIR__ . '/images-stem-manifest.json';
if (!is_file($manifestPath) || !is_readable($manifestPath)) {
    sendNotFoundAndExit();
}
$manifest = json_decode((string)@file_get_contents($manifestPath), true);
if (!is_array($manifest)) {
    sendNotFoundAndExit();
}

$rawBase = pathinfo($filename, PATHINFO_FILENAME);
$stem = strtolower(preg_replace('/_\d{6,}(?:_[a-f0-9]+)?$/i', '', $rawBase));

$matchedRel = null;
$scoped = $manifest['scopedStems'][$subFolder] ?? [];
$globalStems = $manifest['stems'] ?? [];

if ($stem !== '') {
    if (isset($scoped[$stem])) {
        $matchedRel = $scoped[$stem];
    } elseif (isset($globalStems[$stem])) {
        $matchedRel = $globalStems[$stem];
    } elseif (strlen($stem) >= 35) {
        foreach ($scoped as $candidateStem => $relPath) {
            if (strpos($candidateStem, $stem) === 0) {
                $matchedRel = $relPath;
                break;
            }
        }
        if ($matchedRel === null) {
            foreach ($globalStems as $candidateStem => $relPath) {
                if (strpos($candidateStem, $stem) === 0) {
                    $matchedRel = $relPath;
                    break;
                }
            }
        }
    }
}

// 3. DB context lookup for auto-numbered / cover uploads (photo_0_..., event_cover_...)
if ($matchedRel === null && ($subFolder === 'milestones' || $subFolder === 'events')) {
    try {
        $db = getDB();
        $escapedName = str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $filename);
        $likePattern = '%/uploads/' . $subFolder . '/' . $escapedName . '%';

        if ($subFolder === 'milestones') {
            $stmt = $db->prepare("SELECT `year`, `title` FROM `milestones` WHERE `cover_image` LIKE ? OR `photos` LIKE ? LIMIT 1");
            $stmt->execute([$likePattern, $likePattern]);
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($row) {
                $folderKey = resolveMilestoneFolderKey($row['year'] ?? '', $row['title'] ?? '');
                $pool = $manifest['milestoneFolders'][$folderKey] ?? [];
                if (!empty($pool)) {
                    $idx = 0;
                    if (preg_match('/^photo_(\d+)_/i', $filename, $idxMatch)) {
                        $idx = intval($idxMatch[1]);
                    }
                    $matchedRel = $pool[$idx % count($pool)];
                }
            }
        } elseif ($subFolder === 'events') {
            $stmt = $db->prepare("SELECT `title` FROM `gallery_events` WHERE `cover_image` LIKE ? LIMIT 1");
            $stmt->execute([$likePattern]);
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($row && !empty($row['title'])) {
                $bannerKey = resolveEventBannerKey($row['title']);
                if (!empty($manifest['eventBanners'][$bannerKey])) {
                    $matchedRel = $manifest['eventBanners'][$bannerKey];
                }
            }
        }
    } catch (Exception $e) {
        // Ignore DB fallback failures safely
    }
}

if (empty($matchedRel)) {
    sendNotFoundAndExit();
}

// 4. Confinement check: resolved path must live inside webroot/images/
$imagesRoot = realpath($webRoot . '/images');
$resolvedFile = realpath($webRoot . '/' . ltrim($matchedRel, '/'));
if (
    !$imagesRoot ||
    !$resolvedFile ||
    strpos($resolvedFile, $imagesRoot . DIRECTORY_SEPARATOR) !== 0
) {
    sendNotFoundAndExit();
}

streamSafeMediaFile($resolvedFile);
