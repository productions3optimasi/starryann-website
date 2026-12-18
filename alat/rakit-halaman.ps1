# Menyalin menu (header), footer, tombol "Buy me chocolatte", dan status komisi dari alat\bagian\ ke semua halaman di site\.
# Jalankan setiap kali file di alat\bagian\ diubah:
#   powershell -ExecutionPolicy Bypass -File alat\rakit-halaman.ps1
# Layar Arcade (index.html) tidak punya header dan footer, jadi hanya tombol cokelat dan status komisinya yang ikut diganti.
$root = Split-Path -Parent $PSScriptRoot
$parts = Join-Path $PSScriptRoot 'bagian'
$utf8 = New-Object System.Text.UTF8Encoding $false
$header = [IO.File]::ReadAllText((Join-Path $parts 'header.html'), $utf8).Trim()
$footer = [IO.File]::ReadAllText((Join-Path $parts 'footer.html'), $utf8).Trim()
$cocoa  = [IO.File]::ReadAllText((Join-Path $parts 'cokelat.html'), $utf8).Trim()
$status = [IO.File]::ReadAllText((Join-Path $parts 'status-komisi.txt'), $utf8).Trim()

Get-ChildItem (Join-Path $root 'site') -Filter *.html | ForEach-Object {
  $html = [IO.File]::ReadAllText($_.FullName, $utf8)
  $slug = $_.Name
  $h = $header.Replace("href=""$slug"">", "href=""$slug"" aria-current=""page"">")
  $html = [regex]::Replace($html, '(?s)<header class="topbar">.*?</header>', { param($m) $h })
  $html = [regex]::Replace($html, '(?s)<footer class="site-foot">.*?</footer>', { param($m) $footer })
  $html = [regex]::Replace($html, '(?s)<a class="cocoa".*?</a>', { param($m) $cocoa })
  $html = [regex]::Replace($html, '(<span class="comms[^"]*" data-comms>)[^<]*(</span>)', { param($m) $m.Groups[1].Value + $status + $m.Groups[2].Value })
  if ($_.Name -eq '404.html') { $html = [regex]::Replace($html, 'href="(?=(play|anime-art-portfolio|commission-prices|commission-rules|client-reviews|about-starryann)\.html["#])', 'href="/starryann-website/') }
  [IO.File]::WriteAllText($_.FullName, $html, $utf8)
  "OK  $($_.Name)"
}
