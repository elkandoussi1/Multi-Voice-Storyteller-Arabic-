# Generates the PWA icons from the app's book-and-star mark.
# Requires Windows PowerShell 5.1+ (System.Drawing).
#
#   powershell -ExecutionPolicy Bypass -File scripts/generate-icons.ps1

Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$outDir = Join-Path $root 'public\icons'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

function New-RoundedPath {
    param(
        [float]$X,
        [float]$Y,
        [float]$Width,
        [float]$Height,
        [float]$Radius
    )

    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $diameter = $Radius * 2
    $path.AddArc($X, $Y, $diameter, $diameter, 180, 90)
    $path.AddArc($X + $Width - $diameter, $Y, $diameter, $diameter, 270, 90)
    $path.AddArc($X + $Width - $diameter, $Y + $Height - $diameter, $diameter, $diameter, 0, 90)
    $path.AddArc($X, $Y + $Height - $diameter, $diameter, $diameter, 90, 90)
    $path.CloseFigure()
    return $path
}

function New-StarPath {
    param(
        [float]$CenterX,
        [float]$CenterY,
        [float]$Radius
    )

    $inner = $Radius * 0.24
    $points = @(
        [System.Drawing.PointF]::new($CenterX, $CenterY - $Radius),
        [System.Drawing.PointF]::new($CenterX + $inner, $CenterY - $inner),
        [System.Drawing.PointF]::new($CenterX + $Radius, $CenterY),
        [System.Drawing.PointF]::new($CenterX + $inner, $CenterY + $inner),
        [System.Drawing.PointF]::new($CenterX, $CenterY + $Radius),
        [System.Drawing.PointF]::new($CenterX - $inner, $CenterY + $inner),
        [System.Drawing.PointF]::new($CenterX - $Radius, $CenterY),
        [System.Drawing.PointF]::new($CenterX - $inner, $CenterY - $inner)
    )

    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $path.AddPolygon($points)
    return $path
}

function New-Icon {
    param(
        [int]$Size,
        [ValidateSet('rounded', 'maskable', 'apple')]
        [string]$Mode,
        [string]$File
    )

    $bitmap = New-Object System.Drawing.Bitmap($Size, $Size)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $graphics.ScaleTransform($Size / 512.0, $Size / 512.0)

    $bounds = New-Object System.Drawing.RectangleF(0, 0, 512, 512)
    $background = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        $bounds,
        [System.Drawing.Color]::FromArgb(255, 27, 41, 76),
        [System.Drawing.Color]::FromArgb(255, 4, 8, 18),
        58
    )

    if ($Mode -eq 'rounded') {
        $plate = New-RoundedPath -X 0 -Y 0 -Width 512 -Height 512 -Radius 116
        $graphics.FillPath($background, $plate)
    }
    else {
        $graphics.FillRectangle($background, $bounds)
    }

    # Warm glow behind the book.
    $glowPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $glowPath.AddEllipse(76, 76, 360, 380)
    $glow = New-Object System.Drawing.Drawing2D.PathGradientBrush($glowPath)
    $glow.CenterColor = [System.Drawing.Color]::FromArgb(95, 244, 196, 106)
    $glow.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 244, 196, 106))
    $graphics.FillPath($glow, $glowPath)

    if ($Mode -eq 'rounded') {
        $ringPath = New-RoundedPath -X 22 -Y 22 -Width 468 -Height 468 -Radius 98
        $ringPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(45, 244, 196, 106), 2)
        $graphics.DrawPath($ringPen, $ringPath)
        $ringPen.Dispose()
        $ringPath.Dispose()
    }

    if ($Mode -eq 'maskable') {
        $graphics.TranslateTransform(256, 256)
        $graphics.ScaleTransform(0.72, 0.72)
        $graphics.TranslateTransform(-256, -256)
    }
    elseif ($Mode -eq 'apple') {
        $graphics.TranslateTransform(256, 256)
        $graphics.ScaleTransform(0.84, 0.84)
        $graphics.TranslateTransform(-256, -256)
    }
    else {
        $graphics.TranslateTransform(256, 256)
        $graphics.ScaleTransform(0.92, 0.92)
        $graphics.TranslateTransform(-256, -256)
    }

    # Open book: two warm pages meeting at a golden spine.
    $leftPage = New-Object System.Drawing.Drawing2D.GraphicsPath
    $leftPage.AddBezier(250, 205, 220, 186, 170, 180, 122, 188)
    $leftPage.AddLine(122, 188, 122, 352)
    $leftPage.AddBezier(122, 352, 170, 344, 220, 352, 250, 378)
    $leftPage.CloseFigure()

    $rightPage = New-Object System.Drawing.Drawing2D.GraphicsPath
    $rightPage.AddBezier(262, 205, 292, 186, 342, 180, 390, 188)
    $rightPage.AddLine(390, 188, 390, 352)
    $rightPage.AddBezier(390, 352, 342, 344, 292, 352, 262, 378)
    $rightPage.CloseFigure()

    $pageBounds = New-Object System.Drawing.RectangleF(110, 175, 292, 215)
    $pageBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        $pageBounds,
        [System.Drawing.Color]::FromArgb(255, 255, 246, 220),
        [System.Drawing.Color]::FromArgb(255, 226, 186, 108),
        90
    )
    $graphics.FillPath($pageBrush, $leftPage)
    $graphics.FillPath($pageBrush, $rightPage)

    $edgePen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 138, 90, 26), 4)
    $graphics.DrawPath($edgePen, $leftPage)
    $graphics.DrawPath($edgePen, $rightPage)

    $spinePen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 201, 146, 51), 5)
    $graphics.DrawLine($spinePen, 256, 208, 256, 382)

    $linePen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(70, 122, 76, 18), 4)
    foreach ($offset in 0, 34, 68) {
        $graphics.DrawLine($linePen, 148, 238 + $offset, 226, 246 + $offset)
        $graphics.DrawLine($linePen, 286, 246 + $offset, 364, 238 + $offset)
    }

    # Two sparkles: the story's light.
    $star = New-StarPath -CenterX 256 -CenterY 112 -Radius 40
    $starBounds = New-Object System.Drawing.RectangleF(208, 64, 96, 96)
    $starBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        $starBounds,
        [System.Drawing.Color]::FromArgb(255, 255, 230, 162),
        [System.Drawing.Color]::FromArgb(255, 244, 196, 106),
        90
    )
    $graphics.FillPath($starBrush, $star)

    $smallStar = New-StarPath -CenterX 344 -CenterY 152 -Radius 17
    $smallBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(235, 255, 240, 196))
    $graphics.FillPath($smallBrush, $smallStar)

    $bitmap.Save($File, [System.Drawing.Imaging.ImageFormat]::Png)

    $smallBrush.Dispose()
    $starBrush.Dispose()
    $star.Dispose()
    $smallStar.Dispose()
    $linePen.Dispose()
    $spinePen.Dispose()
    $edgePen.Dispose()
    $pageBrush.Dispose()
    $leftPage.Dispose()
    $rightPage.Dispose()
    $glow.Dispose()
    $glowPath.Dispose()
    $background.Dispose()
    $graphics.Dispose()
    $bitmap.Dispose()
}

New-Icon -Size 192 -Mode rounded -File (Join-Path $outDir 'icon-192.png')
New-Icon -Size 512 -Mode rounded -File (Join-Path $outDir 'icon-512.png')
New-Icon -Size 512 -Mode maskable -File (Join-Path $outDir 'icon-maskable-512.png')
New-Icon -Size 180 -Mode apple -File (Join-Path $outDir 'apple-touch-icon.png')

Write-Host "Icons written to $outDir"
