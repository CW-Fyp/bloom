<?php
// Dijalankan oleh Cron Jobs cPanel setiap 5 minit: hantar peringatan yang dah sampai masa, dan sediakan tip harian.
declare(strict_types=1);
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require __DIR__ . '/push.php';
require __DIR__ . '/tip.php';

$kini = getenv('BLOOM_KINI') ? (int) getenv('BLOOM_KINI') : time();
$giliran = ubahFail('langgan.json', function (array &$d) use ($kini) {
    $g = [];
    foreach ($d as &$s) {
        $hari = (new DateTime('@' . $kini))->setTimezone(new DateTimeZone($s['zon']));
        foreach ($s['masa'] as $m) {
            $t = (clone $hari)->setTime(intdiv($m, 60), $m % 60)->getTimestamp();
            // Peringatan yang terlepas lebih 30 minit tidak dihantar lagi.
            if ($t > $s['akhir'] && $t <= $kini && $kini - $t < 1800) {
                $g[$s['e']] = true;
            }
        }
        if (isset($g[$s['e']])) {
            $s['akhir'] = $kini;
        }
    }
    return array_keys($g);
}) ?? [];
$h = hantar($giliran);
echo date('c', $kini), ' dihantar ', count(array_filter($h, fn($k) => $k >= 200 && $k < 300)), '/', count($giliran), "\n";
if ((int) date('G', $kini) >= 5) {
    tipHariIni();
}
