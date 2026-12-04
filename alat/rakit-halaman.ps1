# Menyalin menu (header), footer, dan status komisi dari alat\bagian\ ke semua halaman di site\.
# Jalankan setiap kali header.html, footer.html, atau status-komisi.txt diubah:
#   powershell -ExecutionPolicy Bypass -File alat\rakit-halaman.ps1
$root = Split-Path -Parent $PSScriptRoot
$parts = Join-Path $PSScriptRoot 'bagian'
$utf8 = New-Object System.Text.UTF8Encoding $false
$header = [IO.File]::ReadAllText((Join-Path $parts 'header.html'), $utf8).Trim()
$footer = [IO.File]::ReadAllText((Join-Path $parts 'footer.html'), $utf8).Trim()
$status = [IO.File]::ReadAllText((Join-Path $parts 'status-komisi.txt'), $utf8).Trim()

Get-ChildItem (Join-Path $root 'site') -Filter *.html | ForEach-Object {
  $html = [IO.File]::ReadAllText($_.FullName, $utf8)
  $slug = if ($_.BaseName -eq 'index') { '/' } else { '/' + $_.BaseName }
  $h = $header
  if ($slug -ne '/') { $h = $h.Replace("href=""$slug"">", "href=""$slug"" aria-current=""page"">") }
  $html = [regex]::Replace($html, '(?s)<header class="topbar">.*?</header>', { param($m) $h })
  $html = [regex]::Replace($html, '(?s)<footer class="site-foot">.*?</footer>', { param($m) $footer })
  $html = [regex]::Replace($html, '(<span class="comms[^"]*" data-comms>)[^<]*(</span>)', { param($m) $m.Groups[1].Value + $status + $m.Groups[2].Value })
  [IO.File]::WriteAllText($_.FullName, $html, $utf8)
  "OK  $($_.Name)"
}
