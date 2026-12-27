<?php
// Langganan peringatan (Web Push). Server hanya simpan alamat notifikasi dan masa, bukan rekod kesihatan.
// Notifikasi dihantar tanpa isi; telefon sendiri yang susun ayat daripada rekod dalam telefon.
declare(strict_types=1);
require_once __DIR__ . '/lib.php';
const HAD_LANGGANAN = 500;
const HOS_PUSH = '/^(fcm\.googleapis\.com|jmt17\.google\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/';

function b64u(string $s): string
{
    return rtrim(strtr(base64_encode($s), '+/', '-_'), '=');
}

// Kunci notifikasi dicipta sekali sahaja di server ini dan tak pernah keluar.
function vapid(): ?array
{
    return ubahFail('vapid.json', function (array &$d) {
        if (empty($d['pem'])) {
            $k = openssl_pkey_new(['private_key_type' => OPENSSL_KEYTYPE_EC, 'curve_name' => 'prime256v1']);
            if (!$k || !openssl_pkey_export($k, $pem)) {
                return null;
            }
            $ec = openssl_pkey_get_details($k)['ec'];
            $d = ['pem' => $pem, 'awam' => b64u("\x04" . str_pad($ec['x'], 32, "\0", STR_PAD_LEFT) . str_pad($ec['y'], 32, "\0", STR_PAD_LEFT))];
        }
        return $d;
    });
}

function tandatangan(string $endpoint, array $v): string
{
    $u = parse_url($endpoint);
    $isi = b64u('{"typ":"JWT","alg":"ES256"}') . '.' . b64u((string) json_encode([
        'aud' => $u['scheme'] . '://' . $u['host'] . (isset($u['port']) ? ':' . $u['port'] : ''),
        'exp' => time() + 43200,
        'sub' => 'https://bloom.sabalaksa.cc',
    ], JSON_UNESCAPED_SLASHES));
    openssl_sign($isi, $der, $v['pem'], OPENSSL_ALGO_SHA256);
    // DER kepada 64 bait (r dan s)
    $p = 3;
    $rs = '';
    for ($i = 0; $i < 2; $i++) {
        $n = ord($der[$p]);
        $rs .= str_pad(ltrim(substr($der, $p + 1, $n), "\0"), 32, "\0", STR_PAD_LEFT);
        $p += $n + 2;
    }
    return $isi . '.' . b64u($rs);
}

// Hantar serentak. Memulangkan [alamat => kod HTTP].
function hantar(array $endpoints): array
{
    $v = vapid();
    $hasil = [];
    if (!$v) {
        return $hasil;
    }
    foreach (array_chunk($endpoints, 25) as $kumpulan) {
        $mh = curl_multi_init();
        $semua = [];
        foreach ($kumpulan as $e) {
            $c = curl_init($e);
            curl_setopt_array($c, [
                CURLOPT_POST => true,
                CURLOPT_POSTFIELDS => '',
                CURLOPT_HTTPHEADER => ['TTL: 3600', 'Urgency: high', 'Topic: bloom', 'Content-Length: 0', 'Content-Type:', 'Authorization: vapid t=' . tandatangan($e, $v) . ', k=' . $v['awam']],
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_CONNECTTIMEOUT => 5,
                CURLOPT_TIMEOUT => 15,
            ]);
            curl_multi_add_handle($mh, $c);
            $semua[$e] = $c;
        }
        do {
            $s = curl_multi_exec($mh, $jalan);
            if ($jalan) {
                curl_multi_select($mh, 1.0);
            }
        } while ($jalan && $s === CURLM_OK);
        foreach ($semua as $e => $c) {
            $hasil[$e] = (int) curl_getinfo($c, CURLINFO_RESPONSE_CODE);
            curl_multi_remove_handle($mh, $c);
        }
        curl_multi_close($mh);
    }
    // 404 dan 410 bermaksud telefon itu dah berhenti melanggan.
    $mati = array_keys(array_filter($hasil, fn($k) => $k === 404 || $k === 410));
    if ($mati) {
        ubahFail('langgan.json', function (array &$d) use ($mati) {
            foreach ($mati as $e) {
                unset($d[hash('sha256', $e)]);
            }
        });
    }
    return $hasil;
}

if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    kepala();
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
        $v = vapid();
        jawab($v ? 200 : 503, $v ? ['awam' => $v['awam']] : ['ralat' => 'belum']);
    }
    $m = masukan(8192);
    $e = is_string($m['alamat'] ?? null) ? $m['alamat'] : '';
    $u = parse_url($e);
    $uji = getenv('BLOOM_PUSH_UJI');
    $sah = strlen($e) < 2000 && is_array($u) && ((($u['scheme'] ?? '') === 'https' && !isset($u['port']) && !isset($u['user']) && preg_match(HOS_PUSH, $u['host'] ?? '')) || ($uji && strncmp($e, $uji, strlen($uji)) === 0));
    if (!$sah) {
        jawab(400, ['ralat' => 'alamat']);
    }
    $id = hash('sha256', $e);
    switch ($m['aksi'] ?? '') {
        case 'langgan':
            $masa = array_values(array_unique(array_filter(is_array($m['masa'] ?? null) ? array_slice($m['masa'], 0, 20) : [], fn($x) => is_int($x) && $x >= 0 && $x < 1440)));
            $zon = is_string($m['zon'] ?? null) && in_array($m['zon'], timezone_identifiers_list(DateTimeZone::ALL_WITH_BC), true) ? $m['zon'] : 'Asia/Kuala_Lumpur';
            $ok = ubahFail('langgan.json', function (array &$d) use ($id, $e, $masa, $zon) {
                if (!isset($d[$id]) && count($d) >= HAD_LANGGANAN) {
                    return false;
                }
                $d[$id] = ['e' => $e, 'masa' => $masa, 'zon' => $zon, 'akhir' => time(), 'uji' => $d[$id]['uji'] ?? 0];
                return true;
            });
            jawab($ok ? 200 : 503, $ok ? ['ok' => true] : ['ralat' => 'penuh']);
            // no break: jawab() menamatkan skrip
        case 'buang':
            ubahFail('langgan.json', function (array &$d) use ($id) {
                unset($d[$id]);
            });
            jawab(200, ['ok' => true]);
            // no break
        case 'uji':
            $boleh = ubahFail('langgan.json', function (array &$d) use ($id) {
                if (!isset($d[$id]) || time() - $d[$id]['uji'] < 20) {
                    return false;
                }
                $d[$id]['uji'] = time();
                return true;
            });
            if (!$boleh) {
                jawab(429, ['ralat' => 'had']);
            }
            $k = hantar([$e])[$e] ?? 0;
            jawab($k >= 200 && $k < 300 ? 200 : 502, ['kod' => $k]);
            // no break
        default:
            jawab(400, ['ralat' => 'aksi']);
    }
}
