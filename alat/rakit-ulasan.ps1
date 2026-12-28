# Makes site\js\ulasan-data.js from bahan\ulasan.json, and writes every review straight into site\client-reviews.html
# (the cards between <!--ULASAN--> and <!--/ULASAN-->, the JSON-LD between <!--ULASAN-LD--> and <!--/ULASAN-LD-->),
# so Google reads them without JavaScript. Never edit between those markers by hand.
# The review text is copied byte for byte (the JSON is wrapped, not rewritten), so no word changes.
# The pages read this file directly, without fetch, so reviews also show when a page is opened by double-click.
# Run every time bahan\ulasan.json changes:
#   powershell -ExecutionPolicy Bypass -File alat\rakit-ulasan.ps1
# Optional: pick which reviews show on /play (numbers start at 1):
#   powershell -ExecutionPolicy Bypass -File alat\rakit-ulasan.ps1 -Pilihan 1,8,10
param([int[]]$Pilihan = @(1, 8, 10))
$root = Split-Path -Parent $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding $false
$src = Join-Path $root 'bahan\ulasan.json'
$out = Join-Path $root 'site\js\ulasan-data.js'
$page = Join-Path $root 'site\client-reviews.html'
if (-not (Test-Path $src)) { Write-Host "bahan\ulasan.json not found. Nothing changed."; exit 1 }

$raw = [IO.File]::ReadAllText($src, $utf8).Trim()
if ($raw.Length -gt 0 -and $raw[0] -eq [char]0xFEFF) { $raw = $raw.Substring(1) }
try { $list = @((ConvertFrom-Json $raw) | ForEach-Object { $_ }) } catch { Write-Host "bahan\ulasan.json is not valid JSON: $($_.Exception.Message)"; exit 1 }
if ($list.Count -eq 0) { $Pilihan = @() }
foreach ($n in $Pilihan) { if ($n -lt 1 -or $n -gt $list.Count) { Write-Host "Review number $n does not exist (there are $($list.Count))."; exit 1 } }

# ---- the cards: same markup as card() in site\js\ulasan.js ----
function ConvertTo-HtmlText([string]$t) { $t.Replace('&', '&amp;').Replace('<', '&lt;').Replace('>', '&gt;') }
$cards = @(foreach ($r in $list) {
  $who = if ($r.anonymized) { 'ANONYMOUS CLIENT' } else { 'CLIENT' }
  if ($r.date) { $who += ' · ' + ([string]$r.date).ToUpperInvariant() }
  '        <article class="review-card"><p class="stars" aria-label="5 out of 5 stars">★★★★★</p><blockquote>' + (ConvertTo-HtmlText $r.text) + '</blockquote><p class="who">' + (ConvertTo-HtmlText $who) + '</p></article>'
})
if (-not $cards.Count) { $cards = @('        <article class="review-slot"><div class="stars" aria-hidden="true">★★★★★</div><p class="slot-name">SLOT EMPTY</p><p>Reviews from real clients will show up here.</p></article>') }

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

function Set-Between([string]$html, [string]$name, [string]$body) {
  $open = "<!--$name-->"; $close = "<!--/$name-->"
  $a = $html.IndexOf($open); $b = $html.IndexOf($close)
  if ($a -lt 0 -or $b -lt $a) { Write-Host "Marker $open ... $close not found in site\client-reviews.html. Nothing changed."; exit 1 }
  $html.Substring(0, $a + $open.Length) + "`n" + $body + $html.Substring($b)
}
$old = [IO.File]::ReadAllText($page, $utf8)
$html = $old.Replace("`r`n", "`n")
$html = Set-Between $html 'ULASAN-LD' $ld
$html = Set-Between $html 'ULASAN' (($cards -join "`n") + "`n        ")
if ($old.Contains("`r`n")) { $html = $html.Replace("`n", "`r`n") }

$js = "/* Client reviews, copied word for word from bahan/ulasan.json by alat/rakit-ulasan.ps1.`n" +
      "   Do not edit by hand: change bahan/ulasan.json and run the script again. */`n" +
      "var STARRYANN_HOME_PICKS = [" + ($Pilihan -join ', ') + "];`n" +
      "var STARRYANN_REVIEWS = " + $raw + ";`n"
[IO.File]::WriteAllText($out, $js, $utf8)
[IO.File]::WriteAllText($page, $html, $utf8)
"OK  $($list.Count) reviews -> site\js\ulasan-data.js + site\client-reviews.html (home: $($Pilihan -join ', '))"
