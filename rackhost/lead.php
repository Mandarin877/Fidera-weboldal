<?php
/* Fidera ajánlatkérés-fogadó (Rackhost, PHP 7.4+)
   A https://fiderageneral.com/kviz/ oldal POST-ol ide JSON-t. Ellenőrzés után levelet küld a lead-config.php-ban megadott címre. */
declare(strict_types=1);

$cfg = require __DIR__ . '/lead-config.php';

const AREA = [[1011, 1239], [2000, 2399], [2600, 2799]];
const CAMPS = ['kazan' => 'Kazáncsere', 'gepeszet' => 'Épületgépészet'];

function out(int $code, array $body, array $headers = []): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    foreach ($headers as $h) header($h);
    echo json_encode($body);
    exit;
}
function clean($v, int $max): string {
    if (!is_string($v)) return '';
    $v = preg_replace('/[\x00-\x1f\x7f]/u', ' ', $v) ?? '';
    return mb_substr(trim($v), 0, $max);
}
function area_ok(string $z): bool {
    if (!preg_match('/^\d{4}$/', $z)) return false;
    $n = (int)$z;
    foreach (AREA as $r) if ($n >= $r[0] && $n <= $r[1]) return true;
    return false;
}
function phone_norm(string $p): string {
    $d = preg_replace('/\D/', '', $p) ?? '';
    if (strpos($d, '36') === 0 || strpos($d, '06') === 0) $d = substr($d, 2);
    return (strlen($d) >= 8 && strlen($d) <= 9) ? '+36 ' . $d : '';
}
function rate_limited(string $ip, int $max, int $window): bool {
    $f = sys_get_temp_dir() . '/fidera_rl_' . md5($ip);
    $fh = @fopen($f, 'c+');
    if (!$fh) return false;
    flock($fh, LOCK_EX);
    $now = time();
    $times = array_filter(array_map('intval', explode(',', (string)stream_get_contents($fh))), function ($t) use ($now, $window) { return $t > $now - $window; });
    $limited = count($times) >= $max;
    if (!$limited) $times[] = $now;
    ftruncate($fh, 0); rewind($fh); fwrite($fh, implode(',', $times));
    flock($fh, LOCK_UN); fclose($fh);
    return $limited;
}

/* --- CORS --- */
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowed = in_array($origin, $cfg['allowed_origins'], true);
$cors = [
    'Access-Control-Allow-Origin: ' . ($allowed ? $origin : $cfg['allowed_origins'][0]),
    'Access-Control-Allow-Methods: POST, OPTIONS',
    'Access-Control-Allow-Headers: Content-Type',
    'Access-Control-Max-Age: 86400',
    'Vary: Origin',
];
$method = $_SERVER['REQUEST_METHOD'] ?? '';
if ($method === 'OPTIONS') out($allowed ? 204 : 403, [], $cors);
if ($method !== 'POST') out(405, ['error' => 'method'], $cors);
if (!$allowed) out(403, ['error' => 'origin'], $cors);

$raw = file_get_contents('php://input', false, null, 0, 8193);
if ($raw === false || strlen($raw) > 8192) out(413, ['error' => 'size'], $cors);
$d = json_decode($raw, true);
if (!is_array($d)) out(400, ['error' => 'json'], $cors);

$camp    = clean($d['campaign'] ?? '', 20);
$contact = is_array($d['contact'] ?? null) ? $d['contact'] : [];
$name    = clean($contact['name'] ?? '', 80);
$phone   = phone_norm(clean($contact['phone'] ?? '', 30));
$email   = clean($contact['email'] ?? '', 120);
$answers = is_array($d['answers'] ?? null) ? $d['answers'] : [];
$zip     = clean($answers['iranyitoszam'] ?? '', 4);
$consent = is_array($d['consents'] ?? null) ? $d['consents'] : [];

if (!isset(CAMPS[$camp]) || mb_strlen($name) < 2 || $phone === '') out(400, ['error' => 'invalid'], $cors);
if ($email !== '' && !preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/', $email)) out(400, ['error' => 'invalid'], $cors);
if (($consent['privacy'] ?? false) !== true) out(400, ['error' => 'consent'], $cors);
if (!area_ok($zip)) out(422, ['error' => 'area'], $cors);
/* túl gyors kitöltés = valószínűleg bot: sikert mutatunk, de nem küldünk */
if ((int)($d['elapsedMs'] ?? 0) < 2500) out(200, ['ok' => true], $cors);
if (rate_limited($_SERVER['REMOTE_ADDR'] ?? 'x', 5, 600)) out(429, ['error' => 'rate'], $cors);

$urgent = ($answers['helyzet'] ?? '') === 'surgos';
$lines = [];
foreach (array_slice(is_array($d['summary'] ?? null) ? $d['summary'] : [], 0, 8) as $r) {
    if (is_array($r)) $lines[] = clean($r['q'] ?? '', 120) . ' ' . clean($r['a'] ?? '', 120);
}
$lines[] = 'Irányítószám ' . $zip;
$at = is_array($d['attribution'] ?? null) ? $d['attribution'] : [];
$src = [];
foreach (['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'] as $k) {
    $v = clean($at[$k] ?? '', 120);
    if ($v !== '') $src[] = $k . '=' . $v;
}
$mk = array_filter([!empty($consent['sms']) ? 'SMS' : '', !empty($consent['email']) ? 'e-mail' : '']);

$subject = ($urgent ? 'SÜRGŐS · ' : '') . 'Új ajánlatkérés · ' . CAMPS[$camp] . ' · ' . $name;
$body = ($urgent ? "!!! SÜRGŐS: most nem működik / hiba van !!!\n" : '')
    . 'Kampány: ' . CAMPS[$camp] . "\n"
    . 'Név: ' . $name . "\nTelefon: " . $phone . "\nE-mail: " . ($email ?: '-') . "\n\n"
    . implode("\n", $lines) . "\n\n"
    . 'Marketing-hozzájárulás: ' . ($mk ? implode(', ', $mk) : 'nincs') . "\n"
    . 'Forrás: ' . ($src ? implode('  ', $src) : '-') . "\n";

$from = $cfg['from_email'];
$headers = [
    'From: =?UTF-8?B?' . base64_encode($cfg['from_name']) . '?= <' . $from . '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
];
if ($email !== '') $headers[] = 'Reply-To: ' . $email;
$subj = '=?UTF-8?B?' . base64_encode($subject) . '?=';

if (getenv('LEAD_DRYRUN')) { file_put_contents(getenv('LEAD_DRYRUN'), $subject . "\n" . $body); out(200, ['ok' => true], $cors); }
$sent = @mail($cfg['to_email'], $subj, $body, implode("\r\n", $headers), '-f' . $from);
if (!$sent) out(502, ['error' => 'mail'], $cors);
out(200, ['ok' => true], $cors);
