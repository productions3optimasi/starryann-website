# Writes the client reviews from bahan\ulasan.json straight into the pages, so Google reads them without JavaScript.
#   site\client-reviews.html: every review (<!--ULASAN-->), JSON-LD (<!--ULASAN-LD-->), ACHIEVEMENTS (<!--ULASAN-TAG-->)
#   site\play.html:           the picked reviews (<!--ULASAN-->)
# The review text is never changed. Never edit between those markers by hand.
# Run every time bahan\ulasan.json changes:
#   powershell -ExecutionPolicy Bypass -File alat\rakit-ulasan.ps1
# Optional: pick which reviews show on /play (numbers start at 1):
#   powershell -ExecutionPolicy Bypass -File alat\rakit-ulasan.ps1 -Pilihan 1,8,10
param([int[]]$Pilihan = @(1, 8, 10))
$root = Split-Path -Parent $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding $false
$src = Join-Path $root 'bahan\ulasan.json'
$home1 = Join-Path $root 'site\play.html'
$page = Join-Path $root 'site\client-reviews.html'
if (-not (Test-Path $src)) { Write-Host "bahan\ulasan.json not found. Nothing changed."; exit 1 }

$raw = [IO.File]::ReadAllText($src, $utf8).Trim()
if ($raw.Length -gt 0 -and $raw[0] -eq [char]0xFEFF) { $raw = $raw.Substring(1) }
try { $list = @((ConvertFrom-Json $raw) | ForEach-Object { $_ }) } catch { Write-Host "bahan\ulasan.json is not valid JSON: $($_.Exception.Message)"; exit 1 }
if ($list.Count -eq 0) { $Pilihan = @() }
foreach ($n in $Pilihan) { if ($n -lt 1 -or $n -gt $list.Count) { Write-Host "Review number $n does not exist (there are $($list.Count))."; exit 1 } }

# ---- the cards (reviews from the Google Sheet get the same look from site\js\reviews.js) ----
function ConvertTo-HtmlText([string]$t) { $t.Replace('&', '&amp;').Replace('<', '&lt;').Replace('>', '&gt;') }
$cards = @(foreach ($r in $list) {
  $who = if ($r.anonymized) { 'ANONYMOUS CLIENT' } else { 'CLIENT' }
  if ($r.date) { $who += ' · ' + ([string]$r.date).ToUpperInvariant() }
  '        <article class="review-card"><p class="stars" aria-label="5 out of 5 stars">★★★★★</p><blockquote>' + (ConvertTo-HtmlText $r.text) + '</blockquote><p class="who">' + (ConvertTo-HtmlText $who) + '</p></article>'
})
$slot = '        <article class="review-slot"><div class="stars" aria-hidden="true">★★★★★</div><p class="slot-name">SLOT EMPTY</p><p>Reviews from real clients will show up here.</p></article>'
$picks = @(foreach ($n in $Pilihan) { $cards[$n - 1] })
if (-not $cards.Count) { $cards = @($slot) }
if (-not $picks.Count) { $picks = @($slot) }

# ---- ACHIEVEMENTS: counted from the tags. No numbers are shown, and only tags earned in at least 10 reviews (Annie, 11 Dec 2026) ----
$count = New-Object 'Collections.Generic.Dictionary[string,int]'
$first = New-Object 'Collections.Generic.List[string]'
foreach ($r in $list) {
  foreach ($t in @($r.tags | Where-Object { $_ } | Select-Object -Unique)) {
    if ($count.ContainsKey($t)) { $count[$t]++ } else { $count[$t] = 1; $first.Add($t) }
  }
}
# most common first; ties keep the order in which the tag first appears
$names = @($first | Where-Object { $count[$_] -ge 10 } | Sort-Object @{ Expression = { $count[$_] }; Descending = $true }, @{ Expression = { $first.IndexOf($_) } })
$tags = if ($names.Count) {
  "        <ul>`n" + (@(foreach ($t in $names) {
    '          <li><span>' + (ConvertTo-HtmlText $t) + '</span><i aria-hidden="true" style="--fill: ' + [Math]::Floor(100 * $count[$t] / $list.Count + 0.5) + '%;"></i></li>'
  }) -join "`n") + "`n        </ul>`n        "
} else { '        <div class="loading-slot"><strong>LOADING…</strong><p>Achievements unlock once client reviews are added.</p></div>' + "`n        " }


# ---- structured data: only what bahan\ulasan.json holds (month without a day, no client names) ----
$ld = ''
if ($list.Count) {
  $en = [Globalization.CultureInfo]::InvariantCulture
  $reviews = @(foreach ($r in $list) {
    $o = [ordered]@{ '@type' = 'Review'; author = [ordered]@{ '@type' = 'Person'; name = $(if ($r.anonymized) { 'Anonymous client' } else { 'Client' }) } }
    $d = [DateTime]::MinValue
    if ([DateTime]::TryParseExact([string]$r.date, 'MMM yyyy', $en, 'None', [ref]$d)) { $o.datePublished = $d.ToString('yyyy-MM', $en) }
    $o.reviewBody = [string]$r.text
    $o.reviewRating = [ordered]@{ '@type' = 'Rating'; ratingValue = 5; bestRating = 5 }
    $o
  })
  $data = [ordered]@{ '@context' = 'https://schema.org'; '@type' = 'Organization'; name = 'StarryAnn'; url = 'https://starryann.com/'; review = $reviews }
  # "<" becomes \u003c, so review text can never close the script tag
  $ld = '<script type="application/ld+json">' + (ConvertTo-Json $data -Depth 6 -Compress).Replace('<', '\u003c') + '</script>' + "`n"
}

function Set-Between([string]$html, [string]$name, [string]$body, [string]$file) {
  $open = "<!--$name-->"; $close = "<!--/$name-->"
  $a = $html.IndexOf($open); $b = $html.IndexOf($close)
  if ($a -lt 0 -or $b -lt $a) { Write-Host "Marker $open ... $close not found in $file. Nothing changed."; exit 1 }
  $html.Substring(0, $a + $open.Length) + "`n" + $body + $html.Substring($b)
}
# both pages are prepared first and saved last, so a problem never leaves half a change
$oldPage = [IO.File]::ReadAllText($page, $utf8); $oldHome = [IO.File]::ReadAllText($home1, $utf8)
$html = $oldPage.Replace("`r`n", "`n")
$html = Set-Between $html 'ULASAN-LD' $ld $page
$html = Set-Between $html 'ULASAN-TAG' $tags $page
$html = Set-Between $html 'ULASAN' (($cards -join "`n") + "`n        ") $page
$play = Set-Between $oldHome.Replace("`r`n", "`n") 'ULASAN' (($picks -join "`n") + "`n        ") $home1
if ($oldPage.Contains("`r`n")) { $html = $html.Replace("`n", "`r`n") }
if ($oldHome.Contains("`r`n")) { $play = $play.Replace("`n", "`r`n") }
[IO.File]::WriteAllText($page, $html, $utf8)
[IO.File]::WriteAllText($home1, $play, $utf8)
"OK  $($list.Count) reviews -> site\client-reviews.html, site\play.html (home: $($Pilihan -join ', '))"
