# Makes site\js\ulasan-data.js from bahan\ulasan.json.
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
if (-not (Test-Path $src)) { Write-Host "bahan\ulasan.json not found. Nothing changed."; exit 1 }

$raw = [IO.File]::ReadAllText($src, $utf8).Trim()
if ($raw.Length -gt 0 -and $raw[0] -eq [char]0xFEFF) { $raw = $raw.Substring(1) }
try { $list = @((ConvertFrom-Json $raw) | ForEach-Object { $_ }) } catch { Write-Host "bahan\ulasan.json is not valid JSON: $($_.Exception.Message)"; exit 1 }
foreach ($n in $Pilihan) { if ($n -lt 1 -or $n -gt $list.Count) { Write-Host "Review number $n does not exist (there are $($list.Count))."; exit 1 } }

$js = "/* Client reviews, copied word for word from bahan/ulasan.json by alat/rakit-ulasan.ps1.`n" +
      "   Do not edit by hand: change bahan/ulasan.json and run the script again. */`n" +
      "var STARRYANN_HOME_PICKS = [" + ($Pilihan -join ', ') + "];`n" +
      "var STARRYANN_REVIEWS = " + $raw + ";`n"
[IO.File]::WriteAllText($out, $js, $utf8)
"OK  $($list.Count) reviews -> site\js\ulasan-data.js (home: $($Pilihan -join ', '))"
