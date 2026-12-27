<?php
// Fungsi yang dikongsi oleh ai.php, tip.php, push.php dan cron.php.
// Rahsia (kunci API, kunci notifikasi, senarai langganan) disimpan di ~/bloom-rahsia, di luar folder laman.
declare(strict_types=1);
const MODEL = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
const HAD_SEMUA = 200;  // soalan AI sehari untuk seluruh laman
const HAD_ORANG = 20;   // soalan AI sehari untuk satu alamat internet
const HAD_MINIT = 5;    // soalan AI seminit untuk satu alamat internet

ini_set('display_errors', '0');
date_default_timezone_set('Asia/Kuala_Lumpur');

function folder(): string
{
    return getenv('BLOOM_RAHSIA') ?: dirname(__DIR__, 2) . '/bloom-rahsia';
}

function kepala(): void
{
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
}

function jawab(int $kod, array $isi): void
{
    http_response_code($kod);
    echo json_encode($isi, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

// Hanya halaman BLOOM sendiri boleh menghantar. Memulangkan isi JSON.
function masukan(int $had): array
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        jawab(405, ['ralat' => 'kaedah']);
    }
    $asal = parse_url($_SERVER['HTTP_ORIGIN'] ?? '', PHP_URL_HOST);
    $hos = parse_url('http://' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST);
    if (!$asal || $asal !== $hos || stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) {
        jawab(403, ['ralat' => 'asal']);
    }
    $m = json_decode((string) file_get_contents('php://input', false, null, 0, $had), true);
    return is_array($m) ? $m : [];
}

function kunciAI(): string
{
    return trim((string) @file_get_contents(folder() . '/kunci.txt'));
}

// Baca dan ubah satu fail JSON dengan selamat walaupun ramai guna serentak.
function ubahFail(string $nama, callable $ubah)
{
    $f = @fopen(folder() . '/' . $nama, 'c+');
    if (!$f || !flock($f, LOCK_EX)) {
        return null;
    }
    @chmod(folder() . '/' . $nama, 0600);
    $d = json_decode((string) stream_get_contents($f), true);
    $d = is_array($d) ? $d : [];
    $hasil = $ubah($d);
    rewind($f);
    ftruncate($f, 0);
    fwrite($f, json_encode($d, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE));
    fclose($f);
    return $hasil;
}

// Kira guna dahulu, kemudian baru hantar. Alamat internet disimpan sebagai cap sahaja.
function semakHad(string $folder, string $kunci): bool
{
    $f = @fopen("$folder/had.json", 'c+');
    if (!$f || !flock($f, LOCK_EX)) {
        return false;
    }
    $hari = date('Y-m-d');
    $minit = intdiv(time(), 60);
    $d = json_decode((string) stream_get_contents($f), true);
    if (!is_array($d) || ($d['hari'] ?? '') !== $hari) {
        $d = ['hari' => $hari, 'semua' => 0, 'orang' => []];
    }
    $id = substr(hash_hmac('sha256', $hari . ($_SERVER['REMOTE_ADDR'] ?? ''), $kunci), 0, 16);
    $o = $d['orang'][$id] ?? ['n' => 0, 'm' => 0, 'k' => 0];
    if ($o['m'] !== $minit) {
        $o['m'] = $minit;
        $o['k'] = 0;
    }
    $boleh = $d['semua'] < HAD_SEMUA && $o['n'] < HAD_ORANG && $o['k'] < HAD_MINIT;
    if ($boleh) {
        $d['semua']++;
        $o['n']++;
        $o['k']++;
        $d['orang'][$id] = $o;
        rewind($f);
        ftruncate($f, 0);
        fwrite($f, json_encode($d));
    }
    fclose($f);
    return $boleh;
}

// Tanya Gemini. Memulangkan [teks, kod HTTP].
function gemini(string $arahan, array $bahagian): array
{
    $badan = json_encode([
        'system_instruction' => ['parts' => [['text' => $arahan]]],
        'contents' => [['role' => 'user', 'parts' => $bahagian]],
        'generationConfig' => ['maxOutputTokens' => 1500],
    ], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    $pangkal = getenv('BLOOM_AI_URL') ?: 'https://generativelanguage.googleapis.com/v1beta/models/';
    $kod = 0;
    foreach (MODEL as $model) {
        $c = curl_init($pangkal . $model . ':generateContent');
        curl_setopt_array($c, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $badan,
            CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'x-goog-api-key: ' . kunciAI()],
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => 20,
        ]);
        $r = curl_exec($c);
        $kod = (int) curl_getinfo($c, CURLINFO_RESPONSE_CODE);
        if ($kod === 200) {
            $teks = '';
            $j = json_decode((string) $r, true);
            foreach ($j['candidates'][0]['content']['parts'] ?? [] as $p) {
                if (empty($p['thought'])) {
                    $teks .= $p['text'] ?? '';
                }
            }
            if (trim($teks) !== '') {
                return [trim($teks), 200];
            }
            continue;
        }
        // Tiada jawapan dalam masa (0), model sibuk, habis had atau dah ditamatkan: cuba model kedua. Ralat lain terus berhenti.
        if (!in_array($kod, [0, 404, 429, 500, 503, 504], true)) {
            break;
        }
    }
    error_log("BLOOM AI gagal, kod $kod");
    return ['', $kod];
}

function jsonDalam(string $teks): ?array
{
    $a = preg_match('/\{.*\}/s', $teks, $m) ? json_decode($m[0], true) : null;
    return is_array($a) ? $a : null;
}
