# Menyiapkan gambar untuk web dari folder bahan/ ke site/gallery/.
# Gambar digambar ulang ke kanvas baru, jadi data tersembunyi (EXIF, nama software) tidak ikut.
# Pakai: powershell -ExecutionPolicy Bypass -File alat\siapkan-gambar.ps1
# Hanya sebagian: tambahkan -Hanya live2d (nama file web yang mengandung kata itu); maskot, favicon, dan gambar share dilewati.
param([string]$Hanya = '')
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$src = Join-Path $root 'bahan'
$out = Join-Path $root 'site\gallery'
$ico = Join-Path $root 'site\icons'
New-Item -ItemType Directory -Force $out, $ico | Out-Null

$jpg = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'

function Save-Resized($file, $name, $long, $quality, [switch]$png) {
  $img = [Drawing.Image]::FromFile((Join-Path $src $file))
  $scale = [Math]::Min(1.0, $long / [Math]::Max($img.Width, $img.Height))
  $w = [int][Math]::Round($img.Width * $scale); $h = [int][Math]::Round($img.Height * $scale)
  $bmp = New-Object Drawing.Bitmap $w, $h
  $g = [Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = 'HighQualityBicubic'; $g.SmoothingMode = 'HighQuality'; $g.PixelOffsetMode = 'HighQuality'
  if (-not $png) { $g.Clear([Drawing.Color]::FromArgb(7, 13, 43)) }
  $g.DrawImage($img, 0, 0, $w, $h)
  if ($png) {
    $bmp.Save((Join-Path $out "$name.png"), [Drawing.Imaging.ImageFormat]::Png)
  } else {
    $p = New-Object Drawing.Imaging.EncoderParameters 1
    $p.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), ([long]$quality)
    $bmp.Save((Join-Path $out "$name.jpg"), $jpg, $p)
  }
  "{0}  {1}x{2}" -f $name, $w, $h
  $g.Dispose(); $bmp.Dispose(); $img.Dispose()
}

$works = @(
  @('Shybocchi - Anime Illustration.png', 'shybocchi-anime-illustration'),
  @('RosurinVT.png', 'rosurinvt-anime-illustration'),
  @('261030-ANIMEILLUST-VENOMSCALES.png', 'venomscales-anime-illustration'),
  @('ANIMEILLUST-VENOMSCALES.jpg', 'venomscales-portrait-anime-illustration'),
  @('260929-ANIMEILLUST-BELETHRINDOU.jpg', 'belethrindou-anime-illustration'),
  @('Vain - Anime Illustration.png', 'vain-anime-illustration'),
  @('Shybocchi - Eye Banner.png', 'shybocchi-eye-banner'),
  @('Starryann - Eye Banner.png', 'starryann-eye-banner'),
  @('STARRYANN_S EYEBANNER.jpg', 'starryann-eye-banner-night'),
  @('eye-hachimitsuvespa.png', 'hachimitsu-vespa-eye-banner'),
  @('eye-kittyko.png', 'kittyko-eye-banner'),
  @('eye-sunnyinorbit.png', 'sunnyinorbit-eye-banner'),
  @('live2d\Shenanigami.png', 'shenanigami-live2d-model'),
  @('live2d\Starryann.png', 'katsumi-nata-live2d-model'),
  @('live2d\WeatheringCandy.png', 'weatheringcandy-live2d-model'),
  @('live2d\TimberTallow Model.png', 'timbertallow-live2d-model'),
  @('live2d\Velora Jester Model.png', 'velora-jester-live2d-model'),
  @('live2d\Zaire Kallen Model.png', 'zaire-kallen-live2d-model'),
  @('live2d\Shylily Chibi.png', 'shylily-chibi-live2d-model'),
  @('live2d\DefnotaCat Chibi.png', 'defnotacat-chibi-live2d-model'),
  @('live2d\Timber Tallow Chibi.png', 'timbertallow-chibi-live2d-model'),
  @('animasi\mollytherave-static.png', 'mollytherave-anime-illustration'),
  @('ilustrasi\witchhazelhyena.png', 'witchhazelhyena-anime-illustration'),
  @('ilustrasi\mollytherave-autumn.png', 'mollytherave-autumn-anime-illustration')
)
foreach ($w in $works) {
  if ($Hanya -and $w[1] -notlike "*$Hanya*") { continue }
  Save-Resized $w[0] "$($w[1])-1600" 1600 82
  Save-Resized $w[0] "$($w[1])-800" 800 80
}
if ($Hanya) { exit 0 }
Save-Resized 'Starryann png.png' 'starryann-wolf-mascot' 800 0 -png

# Gambar pratinjau link 1200x630 dari Shybocchi
$img = [Drawing.Image]::FromFile((Join-Path $src 'Shybocchi - Anime Illustration.png'))
$bmp = New-Object Drawing.Bitmap 1200, 630
$g = [Drawing.Graphics]::FromImage($bmp); $g.InterpolationMode = 'HighQualityBicubic'
$srcH = [int]($img.Width * 630 / 1200); $y = [int](($img.Height - $srcH) / 2)
$g.DrawImage($img, (New-Object Drawing.Rectangle 0, 0, 1200, 630), (New-Object Drawing.Rectangle 0, $y, $img.Width, $srcH), 'Pixel')
$p = New-Object Drawing.Imaging.EncoderParameters 1
$p.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), ([long]80)
$bmp.Save((Join-Path $ico 'starryann-share.jpg'), $jpg, $p)
$g.Dispose(); $bmp.Dispose(); $img.Dispose()

# Favicon dari kepala maskot
$img = [Drawing.Image]::FromFile((Join-Path $src 'Starryann png.png'))
foreach ($s in 32, 180) {
  $bmp = New-Object Drawing.Bitmap $s, $s
  $g = [Drawing.Graphics]::FromImage($bmp); $g.InterpolationMode = 'HighQualityBicubic'
  $g.Clear([Drawing.Color]::FromArgb(7, 13, 43))
  $g.DrawImage($img, (New-Object Drawing.Rectangle 0, 0, $s, $s), (New-Object Drawing.Rectangle 60, 40, 420, 420), 'Pixel')
  $bmp.Save((Join-Path $ico "starryann-$s.png"), [Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}
$img.Dispose()

