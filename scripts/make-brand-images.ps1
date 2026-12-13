# Draws the PNG copies of public/riavra-logo.svg (same shapes) for favicons, Google and link previews.
# Run from the project folder: powershell -File scripts/make-brand-images.ps1
Add-Type -AssemblyName System.Drawing
$public = Join-Path (Split-Path $PSScriptRoot -Parent) 'public'

function New-Point($x, $y) { New-Object System.Drawing.PointF([single]$x, [single]$y) }
function Get-Color($hex) { [System.Drawing.ColorTranslator]::FromHtml($hex) }

function New-Gradient($width, $height) {
  $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush((New-Point 0 $height), (New-Point $width 0), (Get-Color '#4F46E5'), (Get-Color '#EC4899'))
  $blend = New-Object System.Drawing.Drawing2D.ColorBlend(3)
  $blend.Colors = [System.Drawing.Color[]]@((Get-Color '#4F46E5'), (Get-Color '#7C3AED'), (Get-Color '#EC4899'))
  $blend.Positions = [single[]]@(0, 0.5, 1)
  $brush.InterpolationColors = $blend
  $brush
}

function Add-Mark($g, $x, $y, $size, [switch]$NoBackground) {
  $state = $g.Save()
  $g.TranslateTransform($x, $y)
  $g.ScaleTransform($size / 512, $size / 512)
  if (-not $NoBackground) {
    $box = New-Object System.Drawing.Drawing2D.GraphicsPath
    $box.AddArc(0, 0, 240, 240, 180, 90); $box.AddArc(272, 0, 240, 240, 270, 90)
    $box.AddArc(272, 272, 240, 240, 0, 90); $box.AddArc(0, 272, 240, 240, 90, 90)
    $box.CloseFigure()
    $g.FillPath((New-Gradient 512 512), $box)
  }
  $r = New-Object System.Drawing.Drawing2D.GraphicsPath
  $r.FillMode = 'Alternate'
  $r.StartFigure()
  $r.AddLine((New-Point 132 116), (New-Point 280 116))
  $r.AddBezier((New-Point 280 116), (New-Point 346 116), (New-Point 390 158), (New-Point 390 218))
  $r.AddBezier((New-Point 390 218), (New-Point 390 264), (New-Point 364 296), (New-Point 322 311))
  $r.AddLines([System.Drawing.PointF[]]@((New-Point 322 311), (New-Point 398 408), (New-Point 316 408), (New-Point 252 320), (New-Point 202 320), (New-Point 202 408), (New-Point 132 408)))
  $r.CloseFigure()
  $r.StartFigure()
  $r.AddLine((New-Point 202 178), (New-Point 202 260))
  $r.AddLine((New-Point 202 260), (New-Point 276 260))
  $r.AddBezier((New-Point 276 260), (New-Point 303 260), (New-Point 320 244), (New-Point 320 219))
  $r.AddBezier((New-Point 320 219), (New-Point 320 194), (New-Point 303 178), (New-Point 276 178))
  $r.CloseFigure()
  $g.FillPath([System.Drawing.Brushes]::White, $r)
  $star = [System.Drawing.PointF[]]@((New-Point 410 60), (New-Point 424 102), (New-Point 466 116), (New-Point 424 130), (New-Point 410 172), (New-Point 396 130), (New-Point 354 116), (New-Point 396 102))
  $g.FillPolygon((New-Object System.Drawing.SolidBrush((Get-Color '#FDE047'))), $star)
  $g.Restore($state)
}

function Save-Image($name, $width, $height, [scriptblock]$draw) {
  $bitmap = New-Object System.Drawing.Bitmap($width, $height)
  $g = [System.Drawing.Graphics]::FromImage($bitmap)
  $g.SmoothingMode = 'AntiAlias'
  $g.TextRenderingHint = 'AntiAliasGridFit'
  & $draw $g
  $bitmap.Save((Join-Path $public $name), [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bitmap.Dispose()
}

foreach ($size in 48, 180, 192, 512) {
  Save-Image "icon-$size.png" $size $size { param($g) Add-Mark $g 0 0 $size }
}

Save-Image 'og-image.png' 1200 630 {
  param($g)
  $g.FillRectangle((New-Gradient 1200 630), 0, 0, 1200, 630)
  $g.FillRectangle([System.Drawing.Brushes]::White, 60, 60, 1080, 510)
  Add-Mark $g 110 200 230
  $ink = New-Object System.Drawing.SolidBrush((Get-Color '#1E1B4B'))
  $violet = New-Object System.Drawing.SolidBrush((Get-Color '#6D28D9'))
  $grey = New-Object System.Drawing.SolidBrush((Get-Color '#475569'))
  $px = [System.Drawing.GraphicsUnit]::Pixel
  $bold = [System.Drawing.FontStyle]::Bold
  $g.DrawString('RIAVRA', (New-Object System.Drawing.Font('Segoe UI', 120, $bold, $px)), $ink, 375, 150)
  $g.DrawString('Automation Cloud', (New-Object System.Drawing.Font('Segoe UI', 54, $bold, $px)), $violet, 385, 300)
  $small = New-Object System.Drawing.Font('Segoe UI', 30, [System.Drawing.FontStyle]::Regular, $px)
  $g.DrawString('AI review replies, complaint alerts and CRM', $small, $grey, 388, 385)
  $g.DrawString('Founder: Naman Mishra', $small, $grey, 388, 430)
}

Get-ChildItem $public -Filter *.png | ForEach-Object { '{0} {1} bytes' -f $_.Name, $_.Length }
