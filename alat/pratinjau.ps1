# Pratinjau lokal folder site\ dengan alamat tanpa .html, seperti setelah tayang.
# Pakai: powershell -ExecutionPolicy Bypass -File alat\pratinjau.ps1   lalu buka http://localhost:8000/
# Hentikan dengan Ctrl+C atau tutup jendelanya. Hanya bisa dibuka dari laptop ini.
param([int]$Port = 8000)
$site = [IO.Path]::GetFullPath((Join-Path (Split-Path -Parent $PSScriptRoot) 'site'))
$types = @{ '.html' = 'text/html; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.json' = 'application/json; charset=utf-8';
  '.jpg' = 'image/jpeg'; '.jpeg' = 'image/jpeg'; '.png' = 'image/png'; '.webp' = 'image/webp'; '.svg' = 'image/svg+xml';
  '.ico' = 'image/x-icon'; '.txt' = 'text/plain; charset=utf-8'; '.xml' = 'application/xml'; '.mp4' = 'video/mp4' }
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "Pratinjau: http://localhost:$Port/"
try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $path = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath)
    $path = $path -replace '^/starryann-website(?=/|$)', ''   # base path GitHub Pages (dipakai 404.html)
    $file = [IO.Path]::GetFullPath((Join-Path $site $path.TrimStart('/')))
    $status = 200
    if ($path -eq '/studio') { $file = Join-Path (Split-Path -Parent $site) 'worker\studio.html' }   # Studio, mode contoh (tanpa kunci dan tanpa simpan)
    elseif ($path -eq '/api/queue') { $file = Join-Path $PSScriptRoot 'contoh-antrian.json' }   # isi contoh, hanya di laptop
    elseif ($path -match '^/worker/[a-z]+\.js(on)?$') { $file = Join-Path (Split-Path -Parent $site) $path.TrimStart('/') }   # dipakai mode contoh Studio
    elseif (-not $file.StartsWith($site)) { $file = '' }
    elseif (Test-Path $file -PathType Container) { $file = Join-Path $file 'index.html' }
    elseif (-not (Test-Path $file -PathType Leaf) -and (Test-Path "$($file.TrimEnd('\')).html" -PathType Leaf)) { $file = "$($file.TrimEnd('\')).html" }
    if (-not $file -or -not (Test-Path $file -PathType Leaf)) { $status = 404; $file = Join-Path $site '404.html' }
    $bytes = if (Test-Path $file) { [IO.File]::ReadAllBytes($file) } else { [Text.Encoding]::UTF8.GetBytes('404') }
    $ext = [IO.Path]::GetExtension($file).ToLower()
    $ctx.Response.StatusCode = $status
    $ctx.Response.ContentType = if ($types[$ext]) { $types[$ext] } else { 'application/octet-stream' }
    $ctx.Response.Headers.Add('Cache-Control', 'no-store')
    $ctx.Response.ContentLength64 = $bytes.Length
    try { $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length) } catch {}
    $ctx.Response.Close()
    Write-Host "$status $path"
  }
} finally { $listener.Stop() }
