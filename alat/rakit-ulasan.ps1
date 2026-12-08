# Memasang ulasan klien dari bahan\ulasan.json ke halaman /play (3 ulasan pilihan) dan /client-reviews (semua ulasan + papan ACHIEVEMENTS).
# Angka ACHIEVEMENTS dihitung dari tag di ulasan.json, tidak ditulis tangan. Teks ulasan dipasang apa adanya (hanya diamankan sebagai teks biasa).
# Jalankan setiap kali bahan\ulasan.json berubah:
#   powershell -ExecutionPolicy Bypass -File alat\rakit-ulasan.ps1
# Bentuk ulasan.json: daftar [ { "teks": "...", "bulan": "SEP 2026", "tag": ["Amazing skills", ...], "anonymized": false }, ... ]
param([int[]]$Pilihan = @(1, 8, 10))   # nomor ulasan (mulai dari 1) yang tampil di beranda
$root = Split-Path -Parent $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding $false
$src = Join-Path $root 'bahan\ulasan.json'
if (-not (Test-Path $src)) { Write-Host "bahan\ulasan.json belum ada. Halaman tetap memakai kotak SLOT EMPTY."; exit 0 }

$list = ConvertFrom-Json ([IO.File]::ReadAllText($src, $utf8))
function Get-Field($r, [string[]]$names) { foreach ($n in $names) { if ($r.PSObject.Properties[$n]) { return $r.$n } }; return $null }
function Enc([string]$t) { [Net.WebUtility]::HtmlEncode($t) }

$reviews = foreach ($r in $list) {
  [pscustomobject]@{
    Text = [string](Get-Field $r @('teks', 'text'))
    Month = ([string](Get-Field $r @('bulan', 'month'))).ToUpper()
    Tags = @(Get-Field $r @('tag', 'tags') | Where-Object { $_ })
    Anon = [bool](Get-Field $r @('anonymized', 'anonim'))
    Rating = $(if (Get-Field $r @('rating')) { [int](Get-Field $r @('rating')) } else { 5 })
  }
}
$reviews = @($reviews)
$total = $reviews.Count

function New-Card($rv, [string]$pad) {
  $who = if ($rv.Anon) { 'ANONYMOUS CLIENT' } else { 'CLIENT' }
  if ($rv.Month) { $who += ' ' + [char]0x00B7 + ' ' + $rv.Month }
  $stars = ([string][char]0x2605 * $rv.Rating) + ([string][char]0x2606 * (5 - $rv.Rating))
  "$pad<article class=""review-card""><p class=""stars"" aria-label=""$($rv.Rating) out of 5 stars"">$stars</p><blockquote>$(Enc $rv.Text)</blockquote><p class=""who"">$(Enc $who)</p></article>"
}

$homeCards = ($Pilihan | Where-Object { $_ -ge 1 -and $_ -le $total } | ForEach-Object { New-Card $reviews[$_ - 1] '        ' }) -join "`n"
$all = ($reviews | ForEach-Object { New-Card $_ '        ' }) -join "`n"

$counts = @{}
foreach ($rv in $reviews) { foreach ($t in ($rv.Tags | Select-Object -Unique)) { $counts[$t] = 1 + [int]$counts[$t] } }
$rows = ($counts.GetEnumerator() | Sort-Object @{ Expression = 'Value'; Descending = $true }, Name | ForEach-Object {
  $pct = [Math]::Round(100 * $_.Value / $total)
  "          <li><span>$(Enc $_.Name)</span><b>$($_.Value)/$total</b><i style=""--fill:$pct%"" aria-hidden=""true""></i></li>"
}) -join "`n"
$ach = @"
      <div class="achieve">
        <h2>ACHIEVEMENTS UNLOCKED</h2>
        <p class="total">TOTAL REVIEWS: <span data-review-total data-base="$total">$total</span></p>
        <ul>
$rows
        </ul>
      </div>
"@

function Set-Block($file, $name, $content) {
  $path = Join-Path $root "site\$file"
  $html = [IO.File]::ReadAllText($path, $utf8)
  $html = [regex]::Replace($html, "(?s)(<!-- reviews:$name -->\r?\n).*?(\r?\n<!-- /reviews:$name -->)", { param($m) $m.Groups[1].Value + $content + $m.Groups[2].Value })
  [IO.File]::WriteAllText($path, $html, $utf8)
}
Set-Block 'play.html' 'home' $homeCards
Set-Block 'client-reviews.html' 'all' $all
Set-Block 'client-reviews.html' 'achievements' $ach
$p = Join-Path $root 'site\play.html'
$h = [IO.File]::ReadAllText($p, $utf8)
$h = [regex]::Replace($h, '(<span data-review-count>)[^<]*(</span>)', { param($m) $m.Groups[1].Value + "ALL $total REVIEWS" + $m.Groups[2].Value })
[IO.File]::WriteAllText($p, $h, $utf8)
"OK  $total ulasan, $($counts.Count) tag"
