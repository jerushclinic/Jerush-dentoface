<?php
require_once 'db.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];

// Ensure schema exists & auto-migrate safely on shared hosting upgrades
function ensureBlogsSchema($db) {
    $db->exec("CREATE TABLE IF NOT EXISTS `blogs` (
        `id` INT AUTO_INCREMENT PRIMARY KEY,
        `title` VARCHAR(255) NOT NULL,
        `slug` VARCHAR(255) UNIQUE NOT NULL,
        `excerpt` TEXT NOT NULL,
        `content` LONGTEXT NOT NULL,
        `category` VARCHAR(100) NOT NULL,
        `featured_image` MEDIUMTEXT DEFAULT NULL,
        `author_name` VARCHAR(255) NOT NULL DEFAULT '',
        `reviewed_by` VARCHAR(255) DEFAULT NULL,
        `published_date` VARCHAR(100) NOT NULL DEFAULT '',
        `reading_time` VARCHAR(100) DEFAULT '5 min read',
        `status` VARCHAR(50) DEFAULT 'draft',
        `seo_title` VARCHAR(255) DEFAULT NULL,
        `seo_description` TEXT DEFAULT NULL,
        `canonical_url` VARCHAR(255) DEFAULT NULL,
        `focus_keywords` TEXT DEFAULT NULL,
        `secondary_keywords` TEXT DEFAULT NULL,
        `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

    $optionalColumns = [
        'focus_keywords' => 'TEXT DEFAULT NULL',
        'secondary_keywords' => 'TEXT DEFAULT NULL',
        'canonical_url' => 'VARCHAR(255) DEFAULT NULL',
        'reviewed_by' => 'VARCHAR(255) DEFAULT NULL',
    ];
    foreach ($optionalColumns as $col => $def) {
        try {
            $db->query("SELECT `$col` FROM blogs LIMIT 1");
        } catch (Exception $e) {
            try {
                $db->exec("ALTER TABLE blogs ADD COLUMN `$col` $def");
            } catch (Exception $ex) {}
        }
    }

    // Upgrade legacy VARCHAR(255) featured_image so longer URLs or fallback data URLs never truncate
    try {
        $colStmt = $db->query("SHOW COLUMNS FROM blogs LIKE 'featured_image'");
        $colInfo = $colStmt ? $colStmt->fetch() : null;
        if ($colInfo && stripos((string)($colInfo['Type'] ?? ''), 'varchar') !== false) {
            $db->exec("ALTER TABLE blogs MODIFY COLUMN `featured_image` MEDIUMTEXT DEFAULT NULL");
        }
    } catch (Exception $e) {}
}

function seedStarterBlogOnce($db) {
    try {
        $db->exec("CREATE TABLE IF NOT EXISTS `blog_meta` (
            `meta_key` VARCHAR(100) PRIMARY KEY,
            `meta_value` VARCHAR(255) DEFAULT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        $flagStmt = $db->prepare("SELECT meta_value FROM blog_meta WHERE meta_key = ?");
        $flagStmt->execute(['starter_brazilian_seeded_v1']);
        if ($flagStmt->fetch()) {
            return;
        }

        $dupSeedStmt = $db->prepare("SELECT id FROM blogs WHERE slug = ? LIMIT 1");
        $dupSeedStmt->execute(['brazilian-laser-hair-removal-guide-india']);
        if (!$dupSeedStmt->fetch()) {
            $sampleHtml = <<<'HTML'
<p>Looking for a long-term, smooth solution to intimate grooming without painful waxing appointments, razor burns, or painful ingrown hairs? Medical-grade Brazilian laser hair reduction has become one of the most requested cosmetic laser procedures across India and the UAE when performed safely inside a doctor-supervised clinical centre.</p>
<p>At <a href="/treatments/full-body-laser-hair-reduction">Jerush Dentofacial &amp; Cosmetic Laser Centre</a>, every intimate laser session is performed using FDA-cleared <a href="/technologies">medical diode laser technology</a> calibrated specifically for Indian skin tones (Fitzpatrick III–V), combining chilled sapphire contact cooling with strict female clinician privacy.</p>

<h2 id="what-is-brazilian-laser">What Is Brazilian vs. Bikini Laser Hair Reduction?</h2>
<p>Patients often ask about the difference between standard bikini line laser and full Brazilian laser reduction before booking a consultation:</p>
<ul>
  <li><strong>Bikini Line Laser:</strong> Removes unwanted hair visible outside regular swimwear or underwear along the upper inner thighs and bikini crease.</li>
  <li><strong>Extended Bikini Laser:</strong> Treats a wider border inward on the front pubic area while leaving a neat customized shape.</li>
  <li><strong>Full Brazilian Laser:</strong> Targets hair cleanly across the front pelvic zone, labia, and perianal area—either removing hair completely or leaving a tailored front strip based on your comfort preference.</li>
</ul>

<div class="my-6 border-l-4 border-brandSky bg-sky-50/70 rounded-r-2xl px-5 py-4">
  <p class="text-slate-800 text-sm font-semibold leading-relaxed mb-0"><strong>Privacy &amp; Clinical Comfort Guarantee:</strong> All intimate laser sessions at Jerush Centres are performed in private, hospital-grade rooms by trained female aesthetic clinicians under specialist dermatologist supervision.</p>
</div>

<h2 id="laser-vs-waxing">Brazilian Laser vs. Waxing &amp; Shaving: Clinical Comparison</h2>
<p>Chronic hot-waxing pulls hairs out by trauma, which frequently triggers folliculitis, darkening (post-inflammatory hyperpigmentation), and trapped ingrown hairs in sensitive intimate skin.</p>
<table>
  <thead>
    <tr>
      <th>Feature</th>
      <th>Medical Diode Laser (Jerush)</th>
      <th>Brazilian Waxing / Shaving</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Result Duration</strong></td>
      <td>Long-term 80–90% permanent hair reduction</td>
      <td>Temporary regrowth in 2–14 days</td>
    </tr>
    <tr>
      <td><strong>Ingrown Hairs</strong></td>
      <td>Eliminates coarse follicle thickness &amp; bumps</td>
      <td>High risk of razor bumps &amp; trapped hairs</td>
    </tr>
    <tr>
      <td><strong>Skin Tone Impact</strong></td>
      <td>Reduces friction darkening &amp; razor shadow</td>
      <td>Repeated heat/blade trauma causes pigmentation</td>
    </tr>
    <tr>
      <td><strong>Comfort Level</strong></td>
      <td>Chilled sapphire tip minimizes discomfort</td>
      <td>Painful tearing or painful nicks</td>
    </tr>
  </tbody>
</table>

<h2 id="safety-indian-skin">Is Brazilian Laser Safe for Indian Skin Tones?</h2>
<p>Intimate skin naturally carries slightly higher melanin density than arms or legs. Ordinary beauty-parlour IPL machines scatter broad light that risks overheating darker skin. Medical-grade <strong>810nm / multi-wavelength diode lasers</strong> bypass surface melanin safely to heat only the deep hair bulb while protecting surrounding skin with active chilled cooling.</p>
<p>If you also manage <a href="/treatments/facial-hair-reduction">facial hair growth from PCOS or hormonal imbalance</a>, our doctors adjust energy fluence conservatively and perform a test patch before your first full session.</p>

<h2 id="sessions-timeline">How Many Sessions Do You Need &amp; What Happens Each Visit?</h2>
<p>Hair grows in staggered cycles (anagen, catagen, telogen), and laser targets hair best during its active growth phase. Most patients complete <strong>6 to 8 sessions</strong> spaced 4 to 6 weeks apart, followed by occasional maintenance once or twice a year if needed.</p>
<ol>
  <li><strong>Pre-Treatment Prep:</strong> Gently shave the area 12–24 hours beforehand. Avoid waxing, epilating, or depilatory creams for at least 3 weeks prior.</li>
  <li><strong>Clinical Assessment &amp; Cooling Gel:</strong> Your clinician checks skin sensitivity and applies soothing cooling gel.</li>
  <li><strong>Quick 20-Minute Laser Pass:</strong> Smooth gliding diode pulses treat the entire zone cleanly with minimal warmth.</li>
  <li><strong>Soothing Aftercare:</strong> Post-laser moisturizer is applied; wear breathable cotton clothing and avoid hot steam/sauna for 48 hours.</li>
</ol>

<h2 id="faq">Frequently Asked Questions</h2>
<h3>Does Brazilian laser hair removal hurt?</h3>
<p>With built-in chilled sapphire contact cooling, most patients describe it as a mild, warm tingling sensation—far more comfortable than traditional hot waxing.</p>
<h3>Can I get Brazilian laser during PCOS or irregular periods?</h3>
<p>Yes. Women with PCOS respond very well to medical diode laser for coarsened bikini and facial hair, though hormone-sensitive areas may benefit from periodic annual maintenance sessions.</p>
<h3>How much does Brazilian laser hair reduction cost?</h3>
<p>Session and multi-session package fees depend on coverage (bikini line vs. full Brazilian vs. full-body bundle). You can <a href="/contact">book a confidential consultation</a> at our Thuckalay, Chennai, Trichy, or UAE Centres for a transparent treatment plan.</p>
HTML;

            $insertStmt = $db->prepare("INSERT INTO blogs (title, slug, excerpt, content, category, featured_image, author_name, reviewed_by, published_date, reading_time, status, seo_title, seo_description, canonical_url, focus_keywords, secondary_keywords) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
            $insertStmt->execute([
                'Brazilian Laser Hair Removal in India: Safety, Privacy, Cost & Results Guide',
                'brazilian-laser-hair-removal-guide-india',
                'A complete doctor-reviewed guide to Brazilian and bikini diode laser hair reduction—covering safety for Indian skin tones, privacy, pain levels, session timelines, and laser vs. waxing results.',
                $sampleHtml,
                'Dermatology',
                '/images/medical-services/home-showcase/skin/laser-hair-removal.webp',
                'DR. C. BINILA BLADBIN',
                'Jerush Clinical Laser Board',
                'December 15, 2026',
                '6 min read',
                'published',
                'Brazilian Laser Hair Removal India | Safety, Cost & Results | Jerush',
                'Explore FDA-cleared diode Brazilian and bikini laser hair reduction for Indian skin tones at Jerush Centres. Safe, private, pain-minimized care in Tamil Nadu & UAE.',
                'https://www.jerushdentoface.com/blog/brazilian-laser-hair-removal-guide-india',
                'brazilian laser hair removal india',
                'bikini laser hair reduction, intimate laser hair removal, diode laser Chennai, PCOS hair removal'
            ]);
        }

        $db->prepare("INSERT INTO blog_meta (meta_key, meta_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE meta_value = VALUES(meta_value)")
           ->execute(['starter_brazilian_seeded_v1', '1']);
    } catch (Exception $e) {
        // Non-fatal seed check
    }
}

function saveBlogImageBytes($bytes, $prefix = 'blog_img') {
    $detected = detectSafeImageFormatFromBytes($bytes);
    if (!$detected) {
        return null;
    }

    $ext = $detected['ext'];
    $mime = $detected['mime'];
    $filename = $prefix . '_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . $ext;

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
        $uploadDir = $baseUploadDir . '/blogs';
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
        if (@file_put_contents($filepath, $bytes) !== false) {
            @chmod($filepath, 0644);
            mirrorUploadFileToBackup('blogs', $filename, $bytes);
            return '/uploads/blogs/' . $filename;
        }
    }

    // Graceful fallback when filesystem isn't writable on restricted dev hosts
    return 'data:' . $mime . ';base64,' . base64_encode($bytes);
}

function resolveIncomingBlogImage($rawImage, $prefix = 'blog_cover') {
    $value = trim((string)($rawImage ?? ''));
    if ($value === '') {
        return '';
    }
    if (preg_match('/^data:image\/[a-zA-Z0-9.+-]+;base64,(.*)$/s', $value, $matches)) {
        $bytes = base64_decode($matches[1], true);
        if ($bytes !== false) {
            $saved = saveBlogImageBytes($bytes, $prefix);
            if ($saved) {
                return $saved;
            }
        }
        return '';
    }
    return $value;
}

function normalizeBlogSlug($rawSlug, $fallbackTitle = '') {
    $source = trim((string)($rawSlug ?? ''));
    if ($source === '') {
        $source = trim((string)($fallbackTitle ?? ''));
    }
    $clean = strtolower($source);
    $clean = preg_replace('/[^a-z0-9-]+/', '-', $clean);
    $clean = trim($clean, '-');
    return $clean;
}

function formatBlogRow($row) {
    $docImage = trim((string)($row['doc_image'] ?? ''));
    return [
        "id" => intval($row['id']),
        "title" => (string)($row['title'] ?? ''),
        "slug" => (string)($row['slug'] ?? ''),
        "excerpt" => (string)($row['excerpt'] ?? ''),
        "content" => (string)($row['content'] ?? ''),
        "category" => (string)($row['category'] ?? 'General'),
        "featuredImage" => (string)($row['featured_image'] ?? ''),
        "publishedDate" => (string)($row['published_date'] ?? ''),
        "readingTime" => (string)($row['reading_time'] ?: '5 min read'),
        "status" => (string)($row['status'] ?: 'draft'),
        "seoTitle" => (string)($row['seo_title'] ?? ''),
        "seoDescription" => (string)($row['seo_description'] ?? ''),
        "canonicalUrl" => (string)($row['canonical_url'] ?? ''),
        "focusKeywords" => (string)($row['focus_keywords'] ?? ''),
        "secondaryKeywords" => (string)($row['secondary_keywords'] ?? ''),
        "reviewedBy" => (string)($row['reviewed_by'] ?? ''),
        "author" => [
            "name" => (string)($row['author_name'] ?? ''),
            "qualification" => (string)($row['doc_qualification'] ?? ''),
            "specialization" => (string)($row['doc_role'] ?? ''),
            "bio" => (string)($row['doc_bio'] ?? ''),
            "image" => $docImage !== '' ? $docImage : '/images/doctors/binila1.webp'
        ]
    ];
}

ensureBlogsSchema($db);
seedStarterBlogOnce($db);

// Upload image endpoint (multipart file OR base64 dataUrl)
if ($method === 'POST' && isset($_GET['action']) && $_GET['action'] === 'upload_image') {
    verifyAdminToken();

    $bytes = null;
    if (!empty($_FILES['image']['tmp_name'])) {
        $bytes = @file_get_contents($_FILES['image']['tmp_name']);
    } elseif (!empty($_FILES['file']['tmp_name'])) {
        $bytes = @file_get_contents($_FILES['file']['tmp_name']);
    } else {
        $rawBody = file_get_contents('php://input');
        $input = json_decode($rawBody, true);
        if (!empty($input['dataUrl']) && preg_match('/^data:image\/[a-zA-Z0-9.+-]+;base64,(.*)$/s', (string)$input['dataUrl'], $m)) {
            $bytes = base64_decode($m[1], true);
        }
    }

    if (!$bytes) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Please select a valid image file (WebP, PNG, JPEG, or GIF)."]);
        exit();
    }

    $url = saveBlogImageBytes($bytes, 'blog_media');
    if (!$url) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Unsupported or oversized image file (max 10MB)."]);
        exit();
    }

    echo json_encode(["success" => true, "url" => $url]);
    exit();
}

switch ($method) {
    case 'GET':
        $isAdmin = isAdminAuthenticated();
        if (isset($_GET['slug'])) {
            $slug = trim((string)$_GET['slug']);
            try {
                $sql = "SELECT b.*, d.qualification as doc_qualification, d.role as doc_role, d.bio as doc_bio, d.image as doc_image
                        FROM blogs b
                        LEFT JOIN doctors d ON LOWER(TRIM(b.author_name)) = LOWER(TRIM(d.name))
                        WHERE b.slug = ?";
                if (!$isAdmin) {
                    $sql .= " AND b.status = 'published'";
                }
                $stmt = $db->prepare($sql . " LIMIT 1");
                $stmt->execute([$slug]);
                $row = $stmt->fetch();
                if ($row) {
                    echo json_encode(formatBlogRow($row));
                } else {
                    http_response_code(404);
                    echo json_encode(["message" => "Blog article not found."]);
                }
            } catch (Exception $e) {
                http_response_code(500);
                echo json_encode(["message" => $e->getMessage()]);
            }
        } else {
            $statusFilter = isset($_GET['status']) ? trim((string)$_GET['status']) : '';
            if (!$isAdmin) {
                $statusFilter = 'published';
            }
            $limit = isset($_GET['limit']) ? intval($_GET['limit']) : 0;

            try {
                $sql = "SELECT b.*, d.qualification as doc_qualification, d.role as doc_role, d.bio as doc_bio, d.image as doc_image
                        FROM blogs b
                        LEFT JOIN doctors d ON LOWER(TRIM(b.author_name)) = LOWER(TRIM(d.name))";

                $params = [];
                if ($statusFilter !== '') {
                    $sql .= " WHERE b.status = ?";
                    $params[] = $statusFilter;
                }

                $sql .= " ORDER BY b.id DESC";
                if ($limit > 0) {
                    $sql .= " LIMIT " . $limit;
                }

                $stmt = $db->prepare($sql);
                $stmt->execute($params);
                $rows = $stmt->fetchAll();

                $formatted = [];
                foreach ($rows as $row) {
                    $formatted[] = formatBlogRow($row);
                }
                echo json_encode($formatted);
            } catch (Exception $e) {
                http_response_code(500);
                echo json_encode(["message" => $e->getMessage()]);
            }
        }
        break;

    case 'POST':
        verifyAdminToken();
        $input = json_decode(file_get_contents('php://input'), true) ?: [];

        $title = trim((string)($input['title'] ?? ''));
        $slug = normalizeBlogSlug($input['slug'] ?? '', $title);
        $excerpt = trim((string)($input['excerpt'] ?? ''));
        $content = trim((string)($input['content'] ?? ''));
        $category = trim((string)($input['category'] ?? 'General')) ?: 'General';
        $featured_image = resolveIncomingBlogImage($input['featuredImage'] ?? '', 'blog_cover');
        $author_name = is_array($input['author'] ?? null)
            ? trim((string)($input['author']['name'] ?? ''))
            : trim((string)($input['authorName'] ?? ''));
        $reviewed_by = trim((string)($input['reviewedBy'] ?? 'Jerush Clinical Board'));
        $published_date = trim((string)($input['publishedDate'] ?? ''));
        $reading_time = trim((string)($input['readingTime'] ?? '5 min read')) ?: '5 min read';
        $status = trim((string)($input['status'] ?? 'draft'));
        if (!in_array($status, ['draft', 'published'], true)) {
            $status = 'draft';
        }
        $seo_title = trim((string)($input['seoTitle'] ?? ''));
        $seo_description = trim((string)($input['seoDescription'] ?? ''));
        $canonical_url = trim((string)($input['canonicalUrl'] ?? ''));
        $focus_keywords = trim((string)($input['focusKeywords'] ?? ''));
        $secondary_keywords = trim((string)($input['secondaryKeywords'] ?? ''));

        if ($title === '' || $slug === '') {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Title and URL Slug are required before saving."]);
            exit();
        }

        try {
            $dupStmt = $db->prepare("SELECT id FROM blogs WHERE slug = ? LIMIT 1");
            $dupStmt->execute([$slug]);
            if ($dupStmt->fetch()) {
                http_response_code(409);
                echo json_encode(["success" => false, "message" => "Another article already uses the slug '/blog/" . $slug . "'. Please choose a unique slug."]);
                exit();
            }

            if ($published_date === '') {
                $published_date = date('F d, Y');
            }

            $sql = "INSERT INTO blogs (title, slug, excerpt, content, category, featured_image, author_name, reviewed_by, published_date, reading_time, status, seo_title, seo_description, canonical_url, focus_keywords, secondary_keywords)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
            $stmt = $db->prepare($sql);
            $stmt->execute([
                $title, $slug, $excerpt, $content, $category, $featured_image,
                $author_name, $reviewed_by, $published_date, $reading_time, $status,
                $seo_title, $seo_description, $canonical_url, $focus_keywords, $secondary_keywords
            ]);

            $newId = $db->lastInsertId();
            logActivity("Blog article saved", "Saved \"" . $title . "\" (" . $status . ")", "blog");
            echo json_encode(["success" => true, "id" => intval($newId), "slug" => $slug, "featuredImage" => $featured_image]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Failed to save blog article: " . $e->getMessage()]);
        }
        break;

    case 'PUT':
        verifyAdminToken();
        if (!isset($_GET['slug']) || trim((string)$_GET['slug']) === '') {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Target blog slug is required for update."]);
            exit();
        }
        $targetSlug = trim((string)$_GET['slug']);
        $input = json_decode(file_get_contents('php://input'), true) ?: [];

        $title = trim((string)($input['title'] ?? ''));
        $slug = normalizeBlogSlug($input['slug'] ?? '', $title);
        $excerpt = trim((string)($input['excerpt'] ?? ''));
        $content = trim((string)($input['content'] ?? ''));
        $category = trim((string)($input['category'] ?? 'General')) ?: 'General';
        $featured_image = resolveIncomingBlogImage($input['featuredImage'] ?? '', 'blog_cover');
        $author_name = is_array($input['author'] ?? null)
            ? trim((string)($input['author']['name'] ?? ''))
            : trim((string)($input['authorName'] ?? ''));
        $reviewed_by = trim((string)($input['reviewedBy'] ?? 'Jerush Clinical Board'));
        $published_date = trim((string)($input['publishedDate'] ?? ''));
        $reading_time = trim((string)($input['readingTime'] ?? '5 min read')) ?: '5 min read';
        $status = trim((string)($input['status'] ?? 'draft'));
        if (!in_array($status, ['draft', 'published'], true)) {
            $status = 'draft';
        }
        $seo_title = trim((string)($input['seoTitle'] ?? ''));
        $seo_description = trim((string)($input['seoDescription'] ?? ''));
        $canonical_url = trim((string)($input['canonicalUrl'] ?? ''));
        $focus_keywords = trim((string)($input['focusKeywords'] ?? ''));
        $secondary_keywords = trim((string)($input['secondaryKeywords'] ?? ''));

        if ($title === '' || $slug === '') {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Title and URL Slug are required before saving."]);
            exit();
        }

        try {
            $existStmt = $db->prepare("SELECT id FROM blogs WHERE slug = ? LIMIT 1");
            $existStmt->execute([$targetSlug]);
            $existingRow = $existStmt->fetch();
            if (!$existingRow) {
                http_response_code(404);
                echo json_encode(["success" => false, "message" => "Article to update was not found."]);
                exit();
            }

            if ($slug !== $targetSlug) {
                $dupStmt = $db->prepare("SELECT id FROM blogs WHERE slug = ? LIMIT 1");
                $dupStmt->execute([$slug]);
                if ($dupStmt->fetch()) {
                    http_response_code(409);
                    echo json_encode(["success" => false, "message" => "Another article already uses the slug '/blog/" . $slug . "'."]);
                    exit();
                }
            }

            if ($published_date === '') {
                $published_date = date('F d, Y');
            }

            $sql = "UPDATE blogs SET title = ?, slug = ?, excerpt = ?, content = ?, category = ?, featured_image = ?, author_name = ?, reviewed_by = ?, published_date = ?, reading_time = ?, status = ?, seo_title = ?, seo_description = ?, canonical_url = ?, focus_keywords = ?, secondary_keywords = ? WHERE id = ?";
            $stmt = $db->prepare($sql);
            $stmt->execute([
                $title, $slug, $excerpt, $content, $category, $featured_image,
                $author_name, $reviewed_by, $published_date, $reading_time, $status,
                $seo_title, $seo_description, $canonical_url, $focus_keywords, $secondary_keywords,
                intval($existingRow['id'])
            ]);

            logActivity("Blog article updated", "Updated \"" . $title . "\" (" . $status . ")", "blog");
            echo json_encode(["success" => true, "slug" => $slug, "featuredImage" => $featured_image, "message" => "Blog article updated successfully."]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Failed to update blog article: " . $e->getMessage()]);
        }
        break;

    case 'DELETE':
        verifyAdminToken();
        if (!isset($_GET['slug']) || trim((string)$_GET['slug']) === '') {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Blog slug is required."]);
            exit();
        }
        $slug = trim((string)$_GET['slug']);
        try {
            $bstmt = $db->prepare("SELECT title FROM blogs WHERE slug = ?");
            $bstmt->execute([$slug]);
            $bTitle = $bstmt->fetchColumn();
            if ($bTitle === false) {
                http_response_code(404);
                echo json_encode(["success" => false, "message" => "Blog article not found."]);
                exit();
            }

            $stmt = $db->prepare("DELETE FROM blogs WHERE slug = ?");
            $stmt->execute([$slug]);

            logActivity("Blog article deleted", "Deleted article \"" . $bTitle . "\"", "blog");
            echo json_encode(["success" => true, "message" => "Blog article deleted successfully."]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Failed to delete blog article: " . $e->getMessage()]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(["success" => false, "message" => "Method not allowed."]);
        break;
}
