# ============================================================================
#  小黛桌面宠物 (Windows WPF · 8 帧立绘 · v2.0 优化版)
#  - 无边框 / 逐像素透明 / 透明区鼠标穿透 / 总在最前 / 不占任务栏
#  - 多屏自由巡游 / 智能歇脚 / 气泡台词 / 爱心粒子 / 睡眠 Zzz / 滚轮缩放
#  - 系统托盘图标 (双击召唤 / 回到角落 / 显示隐藏 / 自由走动 / 退出)
#  - 本文件必须保持 UTF-8 with BOM（Windows PowerShell 5.1 要求）
# ============================================================================

Add-Type -AssemblyName PresentationFramework
Add-Type -AssemblyName PresentationCore
Add-Type -AssemblyName WindowsBase
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

$ErrorActionPreference = 'Stop'

# 单实例互斥锁：重复启动时自动退出，不会叠出第二只
try {
    $script:mutex = New-Object System.Threading.Mutex($false, 'Local\DSH-DesktopPet-Widget')
    if (-not $script:mutex.WaitOne(0)) { exit 0 }
} catch { }

if ($PSScriptRoot) { $root = $PSScriptRoot } else { $root = Split-Path -Parent $MyInvocation.MyCommand.Definition }
$assetDir = Join-Path $root 'assets'
$statePath = Join-Path $root 'pet-state.json'
$logPath = Join-Path $root 'pet.log'
$icoPath = Join-Path $root 'pet.ico'

try {
    if ((Test-Path -LiteralPath $logPath) -and ((Get-Item -LiteralPath $logPath).Length -gt 200KB)) {
        Remove-Item -LiteralPath $logPath -Force
    }
} catch { }

function Write-Log([string]$msg) {
    try { "$(Get-Date -Format 'HH:mm:ss.fff')  $msg" | Add-Content -LiteralPath $logPath -Encoding UTF8 } catch { }
}

Write-Log "=== start v2.0 (pid $PID) ==="

# ------------------------------------------------------ native hit-test -----
$nativeCode = @'
using System;
using System.Collections.Generic;
using System.Windows.Media.Imaging;

namespace XiaodaiPet {
    public sealed class AlphaMask {
        public readonly int Width;
        public readonly int Height;
        public readonly byte[] Alpha;

        public AlphaMask(BitmapSource source) {
            var formatted = new FormatConvertedBitmap(source, System.Windows.Media.PixelFormats.Bgra32, null, 0);
            Width = formatted.PixelWidth;
            Height = formatted.PixelHeight;
            int stride = Width * 4;
            byte[] pixels = new byte[stride * Height];
            formatted.CopyPixels(pixels, stride, 0);
            Alpha = new byte[Width * Height];
            for (int i = 0; i < Alpha.Length; i++) {
                Alpha[i] = pixels[i * 4 + 3];
            }
        }

        public bool IsOpaqueNormalized(double nx, double ny, bool flipX, byte threshold) {
            if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return false;
            if (flipX) nx = 1.0 - nx;
            int x = (int)(nx * (Width - 1));
            int y = (int)(ny * (Height - 1));
            if (x < 0) x = 0;
            if (x >= Width) x = Width - 1;
            if (y < 0) y = 0;
            if (y >= Height) y = Height - 1;
            return Alpha[y * Width + x] >= threshold;
        }
    }

    public static class HitTestHelper {
        public const int WM_NCHITTEST = 0x0084;
        public const int HTTRANSPARENT = -1;
        public const int HTCLIENT = 1;

        public static int GetLowWord(IntPtr value) {
            return unchecked((short)((long)value & 0xFFFF));
        }

        public static int GetHighWord(IntPtr value) {
            return unchecked((short)(((long)value >> 16) & 0xFFFF));
        }
    }
}
'@

$script:nativeReady = $false
try {
    Add-Type -TypeDefinition $nativeCode -ReferencedAssemblies @(
        'PresentationCore',
        'WindowsBase',
        'System.Xaml'
    )
    $script:nativeReady = $true
    Write-Log 'native AlphaMask helper compiled'
} catch {
    Write-Log "native helper compile failed (fallback to non-passthrough): $_"
}

# ---------------------------------------------------------------- frames ----
$frameFiles = [ordered]@{
    wave  = 'wave.png'
    sit   = 'sit.png'
    cheer = 'cheer.png'
    blink = 'blink.png'
    sleep = 'sleep.png'
    walk1 = 'walk1.png'
    walk2 = 'walk2.png'
    drag  = 'drag.png'
}

$bitmap = @{}
$alphaMasks = @{}
foreach ($key in $frameFiles.Keys) {
    $path = Join-Path $assetDir $frameFiles[$key]
    if (-not (Test-Path -LiteralPath $path)) {
        if ($key -eq 'wave') { throw "missing required sprite frame: $path" }
        continue
    }
    $bmp = New-Object System.Windows.Media.Imaging.BitmapImage
    $bmp.BeginInit()
    $bmp.UriSource = [Uri]::new($path)
    $bmp.CacheOption = [System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad
    $bmp.EndInit()
    $bmp.Freeze()
    $bitmap[$key] = $bmp
    if ($script:nativeReady) {
        try {
            $alphaMasks[$key] = New-Object XiaodaiPet.AlphaMask($bmp)
        } catch {
            Write-Log "alpha mask failed for ${key}: $_"
        }
    }
}
Write-Log ("loaded frames: " + (($bitmap.Keys | Sort-Object) -join ', '))

function Has-Frame([string]$name) { return $bitmap.ContainsKey($name) }

# ---------------------------------------------------------------- state -----
$script:baseW = 864.0
$script:baseH = 1312.0
$script:bubbleSpace = 72.0      # 顶部预留气泡与爱心飘浮空间
$script:scale = 0.32
$script:pose = 'wave'
$script:mode = 'auto'           # auto | fixed | walk
$script:wander = $false
$script:walkDir = 1
$script:facingDir = 1
$script:t = 0.0
$script:frozen = $false         # 拖拽或菜单打开期间
$script:dragging = $false
$script:cheerUntil = [DateTime]::MinValue
$script:blinkUntil = [DateTime]::MinValue
$script:nextBlink = (Get-Date).AddSeconds(4)
$script:nextCycle = (Get-Date).AddSeconds(9)
$script:lastInteract = Get-Date
$script:walkTick = 0
$script:walkPhase = 0
$script:walkPauseUntil = [DateTime]::MinValue
$script:nextWalkPause = (Get-Date).AddSeconds(7)
$script:topmost = $true
$script:clickThrough = $true
$script:speechEnabled = $true
$script:interactions = 0
$script:sleepAfter = 45
$script:fixedPose = $null
$script:savedLeft = $null
$script:savedTop = $null
$script:currentBob = 0.0
$script:bubbleUntil = [DateTime]::MinValue
$script:zzzTick = 0
$script:particles = New-Object System.Collections.ArrayList

$script:clickLines = @(
    '天奇宝宝来啦 ♡',
    '今天也要闪闪发光 ✨',
    '点我干嘛呀嘿嘿~',
    '记得喝口水喔！',
    '随时陪在你身边 ♡',
    '好开心见到你~',
    '累了就伸个懒腰吧'
)
$script:sleepLines = @(
    '有点困了…晚安 Zzz',
    '小憩一会儿喔…'
)
$script:wakeLines = @(
    '唔…醒来啦！',
    '我在我在~ ♡'
)

if (Test-Path -LiteralPath $statePath) {
    try {
        $s = Get-Content -LiteralPath $statePath -Raw -Encoding UTF8 | ConvertFrom-Json
        if ($null -ne $s.scale) {
            $sv = [double]$s.scale
            if ($sv -ge 0.16 -and $sv -le 0.55) { $script:scale = $sv }
        }
        if ($null -ne $s.topmost) { $script:topmost = [bool]$s.topmost }
        if ($null -ne $s.wander) { $script:wander = [bool]$s.wander }
        if ($null -ne $s.clickThrough) { $script:clickThrough = [bool]$s.clickThrough }
        if ($null -ne $s.speechEnabled) { $script:speechEnabled = [bool]$s.speechEnabled }
        if ($null -ne $s.interactions) { $script:interactions = [int]$s.interactions }
        if ($null -ne $s.left) { $script:savedLeft = [double]$s.left }
        if ($null -ne $s.top) { $script:savedTop = [double]$s.top }
        if ($s.mode -eq 'fixed' -and $s.fixedPose -and (Has-Frame ([string]$s.fixedPose))) {
            $script:mode = 'fixed'
            $script:fixedPose = [string]$s.fixedPose
            $script:wander = $false
        } elseif ($script:wander -and (Has-Frame 'walk1') -and (Has-Frame 'walk2')) {
            $script:mode = 'walk'
        } else {
            $script:wander = $false
            $script:mode = 'auto'
        }
        Write-Log ("state restored: scale=$($script:scale) topmost=$($script:topmost) " +
            "wander=$($script:wander) mode=$($script:mode) clickThrough=$($script:clickThrough) " +
            "speech=$($script:speechEnabled) interactions=$($script:interactions)")
    } catch { Write-Log "state read failed: $_" }
}

function Save-State {
    try {
        @{
            left          = [Math]::Round($win.Left, 1)
            top           = [Math]::Round($win.Top, 1)
            scale         = [Math]::Round($script:scale, 3)
            topmost       = $win.Topmost
            wander        = $script:wander
            mode          = $script:mode
            fixedPose     = $script:fixedPose
            clickThrough  = $script:clickThrough
            speechEnabled = $script:speechEnabled
            interactions  = $script:interactions
        } | ConvertTo-Json | Set-Content -LiteralPath $statePath -Encoding UTF8
    } catch { Write-Log "state save failed: $_" }
}

# ---------------------------------------------------------------- window ----
$win = New-Object System.Windows.Window
$win.WindowStyle = [System.Windows.WindowStyle]::None
$win.AllowsTransparency = $true
$win.Background = [System.Windows.Media.Brushes]::Transparent
$win.ResizeMode = [System.Windows.ResizeMode]::NoResize
$win.ShowInTaskbar = $false
$win.Title = '小黛桌面宠物'
$win.Topmost = $script:topmost

$rootGrid = New-Object System.Windows.Controls.Grid
$rootGrid.Background = [System.Windows.Media.Brushes]::Transparent

# 立绘层
$image = New-Object System.Windows.Controls.Image
$image.Source = $bitmap['wave']
$image.Stretch = [System.Windows.Media.Stretch]::Uniform
$image.VerticalAlignment = [System.Windows.VerticalAlignment]::Bottom
$image.HorizontalAlignment = [System.Windows.HorizontalAlignment]::Center
$image.RenderTransformOrigin = New-Object System.Windows.Point(0.0, 0.0)

$script:flipT = New-Object System.Windows.Media.ScaleTransform
$script:breatheT = New-Object System.Windows.Media.ScaleTransform
$script:tiltT = New-Object System.Windows.Media.RotateTransform
$script:translate = New-Object System.Windows.Media.TranslateTransform
$group = New-Object System.Windows.Media.TransformGroup
$group.Children.Add($script:flipT) | Out-Null
$group.Children.Add($script:breatheT) | Out-Null
$group.Children.Add($script:tiltT) | Out-Null
$group.Children.Add($script:translate) | Out-Null
$image.RenderTransform = $group
$rootGrid.Children.Add($image) | Out-Null

# 粒子画布（爱心 / 星星 / Zzz）
$fxCanvas = New-Object System.Windows.Controls.Canvas
$fxCanvas.IsHitTestVisible = $false
$rootGrid.Children.Add($fxCanvas) | Out-Null

# 气泡对话框
$bubble = New-Object System.Windows.Controls.Border
$bubble.Background = (New-Object System.Windows.Media.SolidColorBrush([System.Windows.Media.Color]::FromArgb(242, 255, 249, 250)))
$bubble.BorderBrush = (New-Object System.Windows.Media.SolidColorBrush([System.Windows.Media.Color]::FromArgb(200, 214, 63, 100)))
$bubble.BorderThickness = New-Object System.Windows.Thickness(1.5)
$bubble.CornerRadius = New-Object System.Windows.CornerRadius(14)
$bubble.Padding = New-Object System.Windows.Thickness(12, 6, 12, 6)
$bubble.HorizontalAlignment = [System.Windows.HorizontalAlignment]::Center
$bubble.VerticalAlignment = [System.Windows.VerticalAlignment]::Top
$bubble.Margin = New-Object System.Windows.Thickness(6, 10, 6, 0)
$bubble.Opacity = 0.0
$bubble.IsHitTestVisible = $false

$bubbleText = New-Object System.Windows.Controls.TextBlock
$bubbleText.FontFamily = New-Object System.Windows.Media.FontFamily('Microsoft YaHei UI')
$bubbleText.FontSize = 12.5
$bubbleText.FontWeight = [System.Windows.FontWeights]::SemiBold
$bubbleText.Foreground = (New-Object System.Windows.Media.SolidColorBrush([System.Windows.Media.Color]::FromRgb(107, 45, 65)))
$bubbleText.TextWrapping = [System.Windows.TextWrapping]::Wrap
$bubbleText.MaxWidth = 220
$bubbleText.TextAlignment = [System.Windows.TextAlignment]::Center
$bubble.Child = $bubbleText
$rootGrid.Children.Add($bubble) | Out-Null

$win.Content = $rootGrid

function Show-Bubble([string]$text, [double]$seconds = 3.2) {
    if (-not $script:speechEnabled) { return }
    if ([string]::IsNullOrWhiteSpace($text)) { return }
    $bubbleText.Text = $text
    $bubble.Opacity = 1.0
    $script:bubbleUntil = (Get-Date).AddSeconds($seconds)
}

function Spawn-Particle([string]$glyph, [byte]$r, [byte]$g, [byte]$b, [double]$fontSize = 16.0) {
    $tb = New-Object System.Windows.Controls.TextBlock
    $tb.Text = $glyph
    $tb.FontSize = $fontSize
    $tb.FontWeight = [System.Windows.FontWeights]::Bold
    $tb.Foreground = (New-Object System.Windows.Media.SolidColorBrush([System.Windows.Media.Color]::FromRgb($r, $g, $b)))
    $startX = ($win.Width * 0.5) + (Get-Random -Minimum -36 -Maximum 37)
    $startY = $script:bubbleSpace + ($win.Height - $script:bubbleSpace) * 0.20
    [System.Windows.Controls.Canvas]::SetLeft($tb, $startX)
    [System.Windows.Controls.Canvas]::SetTop($tb, $startY)
    $fxCanvas.Children.Add($tb) | Out-Null
    $p = @{
        el   = $tb
        x    = $startX
        y    = $startY
        vx   = ((Get-Random -Minimum -12 -Maximum 13) / 10.0)
        vy   = -1.5 - ((Get-Random -Minimum 0 -Maximum 10) / 10.0)
        life = 1.0
    }
    [void]$script:particles.Add($p)
}

function Get-CurrentWorkArea {
    try {
        $cx = $win.Left + ($win.Width / 2.0)
        $cy = $win.Top + ($win.Height / 2.0)
        $src = [System.Windows.PresentationSource]::FromVisual($win)
        if ($src -and $src.CompositionTarget) {
            $toDevice = $src.CompositionTarget.TransformToDevice
            $fromDevice = $src.CompositionTarget.TransformFromDevice
            $devPt = $toDevice.Transform((New-Object System.Windows.Point($cx, $cy)))
            $scr = [System.Windows.Forms.Screen]::FromPoint((New-Object System.Drawing.Point([int]$devPt.X, [int]$devPt.Y)))
            $wa = $scr.WorkingArea
            $p1 = $fromDevice.Transform((New-Object System.Windows.Point($wa.Left, $wa.Top)))
            $p2 = $fromDevice.Transform((New-Object System.Windows.Point($wa.Right, $wa.Bottom)))
            return @{
                Left   = $p1.X
                Top    = $p1.Y
                Right  = $p2.X
                Bottom = $p2.Y
            }
        }
    } catch { }
    $wa = [System.Windows.SystemParameters]::WorkArea
    return @{ Left = $wa.Left; Top = $wa.Top; Right = $wa.Right; Bottom = $wa.Bottom }
}

function Set-Pose([string]$name) {
    if (-not (Has-Frame $name)) { return }
    if ($script:pose -eq $name) { return }
    $script:pose = $name
    $image.Source = $bitmap[$name]
    if ($name -notmatch '^walk') { Write-Log "pose -> $name" }
}

function Set-Scale([double]$value) {
    $value = [Math]::Max(0.16, [Math]::Min(0.55, $value))
    $script:scale = $value
    $spriteW = $script:baseW * $value
    $spriteH = $script:baseH * $value
    $image.Width = $spriteW
    $image.Height = $spriteH
    $win.Width = [Math]::Max($spriteW, 200.0)
    $win.Height = $spriteH + $script:bubbleSpace
    $script:breatheT.CenterX = $spriteW / 2
    $script:breatheT.CenterY = $spriteH
    $script:flipT.CenterX = $spriteW / 2
    $script:flipT.CenterY = $spriteH / 2
    $script:tiltT.CenterX = $spriteW / 2
    $script:tiltT.CenterY = $spriteH * 0.65
    Write-Log "scale -> $([Math]::Round($value,2)) ($([int]$win.Width)x$([int]$win.Height))"
}

function Set-Facing([int]$dir) {
    if ($dir -eq 0) { $dir = 1 }
    $script:facingDir = $dir
    $script:flipT.ScaleX = if ($dir -ge 0) { 1 } else { -1 }
    $script:flipT.ScaleY = 1
}

function Clamp-OnScreen {
    $wa = Get-CurrentWorkArea
    $maxLeft = [Math]::Max($wa.Left, $wa.Right - $win.Width)
    $maxTop = [Math]::Max($wa.Top, $wa.Bottom - $win.Height)
    $win.Left = [Math]::Max($wa.Left, [Math]::Min($win.Left, $maxLeft))
    $win.Top = [Math]::Max($wa.Top, [Math]::Min($win.Top, $maxTop))
}

function Move-ToCorner() {
    $wa = Get-CurrentWorkArea
    $win.Left = $wa.Right - $win.Width - 24
    $win.Top = $wa.Bottom - $win.Height - 6
    Clamp-OnScreen
    Write-Log "positioned at $([int]$win.Left),$([int]$win.Top)"
}

function Get-Greeting {
    $h = (Get-Date).Hour
    if ($h -ge 5 -and $h -lt 11) { return '早安呀天奇宝宝 ♡' }
    if ($h -ge 11 -and $h -lt 14) { return '中午好，记得好好吃饭~' }
    if ($h -ge 14 -and $h -lt 18) { return '下午好，今天也要闪闪发光 ✨' }
    if ($h -ge 18 -and $h -lt 23) { return '晚上好呀，陪你一起~ ♡' }
    return '这么晚了，早点休息喔~'
}

Set-Scale $script:scale
Set-Facing 1

if ($script:mode -eq 'fixed' -and $script:fixedPose -and (Has-Frame $script:fixedPose)) {
    Set-Pose $script:fixedPose
    Write-Log "started in fixed pose '$($script:fixedPose)'"
} elseif ($script:mode -eq 'walk' -and (Has-Frame 'walk1')) {
    Set-Pose 'walk1'
    Write-Log 'started in wander mode'
}

if ($null -ne $script:savedLeft -and $null -ne $script:savedTop) {
    $win.Left = $script:savedLeft
    $win.Top = $script:savedTop
    $win.Add_Loaded({
        Clamp-OnScreen
        Write-Log "restored position $([int]$win.Left),$([int]$win.Top)"
        Show-Bubble (Get-Greeting) 3.8
    })
} else {
    $win.Add_Loaded({
        Move-ToCorner
        Show-Bubble (Get-Greeting) 3.8
    })
}

# Attach per-pixel alpha click-through hook once window handle exists
$win.Add_SourceInitialized({
    if (-not $script:nativeReady) { return }
    try {
        $hwnd = (New-Object System.Windows.Interop.WindowInteropHelper($win)).Handle
        $src = [System.Windows.Interop.HwndSource]::FromHwnd($hwnd)
        if ($src) {
            $script:wndHook = [System.Windows.Interop.HwndSourceHook]{
                param([IntPtr]$h, [int]$msg, [IntPtr]$wParam, [IntPtr]$lParam, [ref]$handled)
                if ($msg -eq [XiaodaiPet.HitTestHelper]::WM_NCHITTEST -and $script:clickThrough -and -not $script:dragging) {
                    $sx = [XiaodaiPet.HitTestHelper]::GetLowWord($lParam)
                    $sy = [XiaodaiPet.HitTestHelper]::GetHighWord($lParam)
                    try {
                        $pt = $win.PointFromScreen((New-Object System.Windows.Point($sx, $sy)))
                        # 若点击落在可见气泡区域，保留交互
                        if ($bubble.Opacity -gt 0.25) {
                            $bPos = $bubble.TranslatePoint((New-Object System.Windows.Point(0, 0)), $win)
                            if ($pt.X -ge $bPos.X -and $pt.X -le ($bPos.X + $bubble.ActualWidth) -and
                                $pt.Y -ge $bPos.Y -and $pt.Y -le ($bPos.Y + $bubble.ActualHeight)) {
                                return [IntPtr]::Zero
                            }
                        }
                        $mask = $alphaMasks[$script:pose]
                        if ($mask -and $image.ActualWidth -gt 0 -and $image.ActualHeight -gt 0) {
                            $iPos = $image.TranslatePoint((New-Object System.Windows.Point(0, 0)), $win)
                            $nx = ($pt.X - $iPos.X) / $image.ActualWidth
                            $ny = ($pt.Y - $iPos.Y) / $image.ActualHeight
                            $isFlip = ($script:facingDir -lt 0)
                            if (-not $mask.IsOpaqueNormalized($nx, $ny, $isFlip, 20)) {
                                $handled.Value = $true
                                return [IntPtr]([XiaodaiPet.HitTestHelper]::HTTRANSPARENT)
                            }
                        }
                    } catch { }
                }
                return [IntPtr]::Zero
            }
            $src.AddHook($script:wndHook)
            Write-Log 'WM_NCHITTEST alpha click-through hook installed'
        }
    } catch { Write-Log "hook install failed: $_" }
})

function Get-RestPose {
    if ($script:mode -eq 'fixed' -and $script:fixedPose) { return $script:fixedPose }
    return 'wave'
}

function Wake([bool]$speak = $false) {
    $script:lastInteract = Get-Date
    if ($script:pose -eq 'sleep' -and $script:mode -eq 'auto') {
        Set-Pose (Get-RestPose)
        if ($speak) {
            $line = $script:wakeLines[(Get-Random -Minimum 0 -Maximum $script:wakeLines.Count)]
            Show-Bubble $line 2.6
        }
        Write-Log 'woke up'
    }
}

# ------------------------------------------------------------ animation -----
$script:animTimer = New-Object System.Windows.Threading.DispatcherTimer
$script:animTimer.Interval = [TimeSpan]::FromMilliseconds(33)
$script:animTimer.Add_Tick({
    $now = Get-Date
    $script:t += 0.033

    # --- bubble fade ---
    if ($bubble.Opacity -gt 0.0 -and $now -gt $script:bubbleUntil) {
        $bubble.Opacity = [Math]::Max(0.0, $bubble.Opacity - 0.08)
    }

    # --- floating particles ---
    for ($i = $script:particles.Count - 1; $i -ge 0; $i--) {
        $p = $script:particles[$i]
        $p.x += $p.vx
        $p.y += $p.vy
        $p.life -= 0.028
        if ($p.life -le 0) {
            $fxCanvas.Children.Remove($p.el)
            $script:particles.RemoveAt($i)
        } else {
            [System.Windows.Controls.Canvas]::SetLeft($p.el, $p.x)
            [System.Windows.Controls.Canvas]::SetTop($p.el, $p.y)
            $p.el.Opacity = $p.life
        }
    }

    # --- smart wandering across active monitor ---
    $isWalkingNow = $false
    if ($script:wander -and $script:mode -eq 'walk' -and -not $script:frozen -and (Has-Frame 'walk1') -and (Has-Frame 'walk2')) {
        if ($now -lt $script:walkPauseUntil) {
            # 停下歇脚挥挥手
            if ($script:pose -ne 'wave' -and $script:pose -ne 'cheer') { Set-Pose 'wave' }
        } else {
            $isWalkingNow = $true
            $wa = Get-CurrentWorkArea
            $nx = $win.Left + ($script:walkDir * 2.1)
            if ($nx -le $wa.Left) { $nx = $wa.Left; $script:walkDir = 1; Set-Facing 1 }
            if ($nx + $win.Width -ge $wa.Right) { $nx = $wa.Right - $win.Width; $script:walkDir = -1; Set-Facing -1 }
            $win.Left = $nx
            $script:walkTick++
            if ($script:walkTick -ge 8) {
                $script:walkTick = 0
                $script:walkPhase = 1 - $script:walkPhase
                Set-Pose ($(if ($script:walkPhase -eq 0) { 'walk1' } else { 'walk2' }))
            }
            if ($now -gt $script:nextWalkPause) {
                $script:walkPauseUntil = $now.AddSeconds(2.0 + (Get-Random -Minimum 0 -Maximum 20) / 10.0)
                $script:nextWalkPause = $now.AddSeconds(9.0 + (Get-Random -Minimum 0 -Maximum 70) / 10.0)
            }
        }
        $script:lastInteract = $now
    }

    # --- idle -> sleep ---
    if (-not $script:frozen -and $script:mode -eq 'auto' -and -not $script:wander) {
        $idle = ($now - $script:lastInteract).TotalSeconds
        if ($idle -gt $script:sleepAfter -and (Has-Frame 'sleep') -and $script:pose -ne 'sleep') {
            Set-Pose 'sleep'
            $line = $script:sleepLines[(Get-Random -Minimum 0 -Maximum $script:sleepLines.Count)]
            Show-Bubble $line 3.0
            Write-Log "idle $([int]$idle)s -> sleep"
        }
    }

    # --- sleeping Zzz particles ---
    if ($script:pose -eq 'sleep' -and -not $script:frozen) {
        $script:zzzTick++
        if ($script:zzzTick -ge 42) {
            $script:zzzTick = 0
            Spawn-Particle 'Z' 156 122 142 13.0
        }
    } else {
        $script:zzzTick = 0
    }

    # --- smooth bob / breathe / tilt ---
    $targetBob = 0.0
    $targetTilt = 0.0
    if ($script:dragging) {
        $targetBob = -14.0
        $targetTilt = [Math]::Sin($script:t * 7.5) * 3.5
        $script:breatheT.ScaleX = 1.0
        $script:breatheT.ScaleY = 1.0
    } elseif ($isWalkingNow) {
        $targetBob = -[Math]::Abs([Math]::Sin($script:t * 6.5)) * 7.0
        $targetTilt = [Math]::Sin($script:t * 6.5) * 2.2
        $script:breatheT.ScaleX = 1.0
        $script:breatheT.ScaleY = 1.0
    } elseif ($script:pose -eq 'sleep' -or $script:pose -eq 'sit') {
        $targetBob = [Math]::Sin($script:t * 1.2) * 2.2
        $script:breatheT.ScaleX = 1.0
        $script:breatheT.ScaleY = 1.0
    } else {
        $targetBob = [Math]::Sin($script:t * 2.2) * 5.0
        $breathe = 1.0 + 0.010 * [Math]::Sin($script:t * 1.6)
        $script:breatheT.ScaleX = $breathe
        $script:breatheT.ScaleY = 2.0 - $breathe
    }
    $script:currentBob += ($targetBob - $script:currentBob) * 0.25
    $script:translate.Y = $script:currentBob
    $script:tiltT.Angle += ($targetTilt - $script:tiltT.Angle) * 0.25

    # --- cheer / blink ---
    if ($script:pose -eq 'cheer') {
        if ($now -gt $script:cheerUntil) {
            $script:cheerUntil = [DateTime]::MinValue
            Set-Pose (Get-RestPose)
        }
    } elseif ($script:pose -eq 'blink') {
        if ($now -gt $script:blinkUntil) { Set-Pose (Get-RestPose) }
    } elseif ($script:pose -eq 'wave' -and (Has-Frame 'blink') -and -not $script:frozen -and $now -gt $script:nextBlink) {
        Set-Pose 'blink'
        $script:blinkUntil = $now.AddMilliseconds(130)
        $script:nextBlink = $now.AddSeconds(3.5 + (Get-Random -Minimum 0 -Maximum 30) / 10.0)
    }

    # --- auto pose cycle ---
    if ($script:mode -eq 'auto' -and -not $script:wander -and -not $script:frozen -and $now -gt $script:nextCycle) {
        $script:nextCycle = $now.AddSeconds(10)
        if ($script:pose -eq 'sit') {
            Set-Pose 'wave'
        } elseif ($script:pose -notin @('sleep', 'drag', 'blink') -and $script:pose -notmatch '^walk') {
            Set-Pose 'sit'
        }
    }
})
$script:animTimer.Start()

# 心跳日志（每 30 秒一行，减少磁盘写入）
$script:beatTimer = New-Object System.Windows.Threading.DispatcherTimer
$script:beatTimer.Interval = [TimeSpan]::FromSeconds(30)
$script:beatTimer.Add_Tick({
    Write-Log ("beat pose=$($script:pose) mode=$($script:mode) pos=$([int]$win.Left),$([int]$win.Top) " +
        "scale=$([Math]::Round($script:scale,2)) topmost=$($win.Topmost) clicks=$($script:interactions)")
})
$script:beatTimer.Start()

# ------------------------------------------------------------ interaction ---
$win.Add_MouseLeftButtonDown({
    $wasSleeping = ($script:pose -eq 'sleep' -and $script:mode -eq 'auto')
    Wake $false
    $downLeft = $win.Left
    $downTop = $win.Top
    $script:frozen = $true
    $script:dragging = $true
    if (Has-Frame 'drag') { Set-Pose 'drag' }
    try { $win.DragMove() } catch { }
    $script:dragging = $false
    $script:frozen = $false
    $moved = ([Math]::Abs($win.Left - $downLeft) -gt 3) -or ([Math]::Abs($win.Top - $downTop) -gt 3)
    $script:lastInteract = Get-Date
    if ($moved) {
        Clamp-OnScreen
        Set-Pose (Get-RestPose)
        Save-State
        Write-Log "moved to $([int]$win.Left),$([int]$win.Top)"
    } else {
        $script:interactions++
        if (Has-Frame 'cheer') {
            Set-Pose 'cheer'
            $script:cheerUntil = (Get-Date).AddSeconds(1.8)
        }
        if ($wasSleeping) {
            $line = $script:wakeLines[(Get-Random -Minimum 0 -Maximum $script:wakeLines.Count)]
            Show-Bubble $line 2.8
        } else {
            $line = $script:clickLines[(Get-Random -Minimum 0 -Maximum $script:clickLines.Count)]
            Show-Bubble $line 3.0
        }
        Spawn-Particle '♥' 214 63 100 17.0
        Spawn-Particle '✦' 240 130 158 13.0
        Write-Log "clicked (#$($script:interactions)) -> cheer"
    }
})

$win.Add_MouseWheel({
    param($sender, $e)
    $delta = if ($e.Delta -gt 0) { 0.03 } else { -0.03 }
    Set-Scale ($script:scale + $delta)
    Clamp-OnScreen
    Save-State
    Show-Bubble ("大小 $([int]([Math]::Round($script:scale * 100)))%") 1.4
})

$win.Add_MouseRightButtonUp({
    Wake $false
    $script:frozen = $true
    $win.ContextMenu.IsOpen = $true
})

# ---------------------------------------------------------------- menu ------
$menu = New-Object System.Windows.Controls.ContextMenu
$menu.Add_Closed({ $script:frozen = $false })

$actionsMenu = New-Object System.Windows.Controls.MenuItem
$actionsMenu.Header = '动作'
$actionPairs = @(
    @('自动切换', 'auto'),
    @('挥手', 'wave'),
    @('坐下', 'sit'),
    @('欢呼', 'cheer'),
    @('眨眼', 'blink'),
    @('睡觉', 'sleep')
)
foreach ($pair in $actionPairs) {
    if ($pair[1] -ne 'auto' -and -not (Has-Frame $pair[1])) { continue }
    $item = New-Object System.Windows.Controls.MenuItem
    $item.Header = $pair[0]
    $item.Tag = $pair[1]
    $item.Add_Click({
        $tag = [string]$this.Tag
        $script:lastInteract = Get-Date
        $script:wander = $false
        if ($script:wanderItem) { $script:wanderItem.IsChecked = $false }
        if ($tag -eq 'auto') {
            $script:mode = 'auto'
            $script:fixedPose = $null
            $script:cheerUntil = [DateTime]::MinValue
            $script:nextCycle = (Get-Date).AddSeconds(9)
            Set-Pose 'wave'
            Show-Bubble '恢复自由切换~' 2.0
            Write-Log 'mode -> auto'
        } else {
            $script:mode = 'fixed'
            $script:fixedPose = $tag
            $script:cheerUntil = [DateTime]::MinValue
            Set-Pose $tag
            Write-Log "mode -> fixed:$tag"
        }
        Save-State
    })
    $actionsMenu.Items.Add($item) | Out-Null
}
$menu.Items.Add($actionsMenu) | Out-Null

$script:wanderItem = New-Object System.Windows.Controls.MenuItem
$script:wanderItem.Header = '自由走动'
$script:wanderItem.IsCheckable = $true
$script:wanderItem.IsChecked = $script:wander
$script:wanderItem.IsEnabled = (Has-Frame 'walk1') -and (Has-Frame 'walk2')
$script:wanderItem.Add_Click({
    $script:wander = $script:wanderItem.IsChecked
    $script:lastInteract = Get-Date
    if ($script:wander) {
        $script:mode = 'walk'
        $script:walkPauseUntil = [DateTime]::MinValue
        $script:nextWalkPause = (Get-Date).AddSeconds(7)
        Set-Pose 'walk1'
        Show-Bubble '散步去咯~' 2.0
    } else {
        $script:mode = 'auto'
        Set-Pose 'wave'
    }
    Save-State
    Write-Log "wander -> $($script:wander)"
})
$menu.Items.Add($script:wanderItem) | Out-Null

$sizeMenu = New-Object System.Windows.Controls.MenuItem
$sizeMenu.Header = '大小（滚轮也可缩放）'
foreach ($pair in @(@('大 (45%)', 0.45), @('中 (32%)', 0.32), @('小 (22%)', 0.22), @('迷你 (16%)', 0.16))) {
    $item = New-Object System.Windows.Controls.MenuItem
    $item.Header = $pair[0]
    $item.Tag = [double]$pair[1]
    $item.Add_Click({ Set-Scale ([double]$this.Tag); Clamp-OnScreen; Save-State })
    $sizeMenu.Items.Add($item) | Out-Null
}
$menu.Items.Add($sizeMenu) | Out-Null

$cornerItem = New-Object System.Windows.Controls.MenuItem
$cornerItem.Header = '回到桌面角落'
$cornerItem.Add_Click({ Move-ToCorner; Save-State })
$menu.Items.Add($cornerItem) | Out-Null

$menu.Items.Add((New-Object System.Windows.Controls.Separator)) | Out-Null

$topItem = New-Object System.Windows.Controls.MenuItem
$topItem.Header = '总在最前'
$topItem.IsCheckable = $true
$topItem.IsChecked = $script:topmost
$topItem.Add_Click({
    $win.Topmost = $topItem.IsChecked
    $script:topmost = $win.Topmost
    Save-State
    Write-Log "topmost -> $($win.Topmost)"
})
$menu.Items.Add($topItem) | Out-Null

$passthroughItem = New-Object System.Windows.Controls.MenuItem
$passthroughItem.Header = '透明区穿透'
$passthroughItem.IsCheckable = $true
$passthroughItem.IsChecked = $script:clickThrough
$passthroughItem.IsEnabled = $script:nativeReady
$passthroughItem.Add_Click({
    $script:clickThrough = $passthroughItem.IsChecked
    Save-State
    Write-Log "clickThrough -> $($script:clickThrough)"
})
$menu.Items.Add($passthroughItem) | Out-Null

$speechItem = New-Object System.Windows.Controls.MenuItem
$speechItem.Header = '气泡对话'
$speechItem.IsCheckable = $true
$speechItem.IsChecked = $script:speechEnabled
$speechItem.Add_Click({
    $script:speechEnabled = $speechItem.IsChecked
    if (-not $script:speechEnabled) { $bubble.Opacity = 0.0 }
    Save-State
    Write-Log "speechEnabled -> $($script:speechEnabled)"
})
$menu.Items.Add($speechItem) | Out-Null

$logItem = New-Object System.Windows.Controls.MenuItem
$logItem.Header = '显示日志'
$logItem.Add_Click({ Start-Process notepad.exe -ArgumentList "`"$logPath`"" })
$menu.Items.Add($logItem) | Out-Null

$menu.Items.Add((New-Object System.Windows.Controls.Separator)) | Out-Null

$quitItem = New-Object System.Windows.Controls.MenuItem
$quitItem.Header = '退出'
$quitItem.Add_Click({ $win.Close() })
$menu.Items.Add($quitItem) | Out-Null

$win.ContextMenu = $menu

# ------------------------------------------------------------- tray icon ----
$script:trayIcon = $null
try {
    $tray = New-Object System.Windows.Forms.NotifyIcon
    if (Test-Path -LiteralPath $icoPath) {
        $tray.Icon = New-Object System.Drawing.Icon($icoPath)
    } else {
        $tray.Icon = [System.Drawing.SystemIcons]::Application
    }
    $tray.Text = '小黛桌面宠物'
    $tray.Visible = $true

    $trayMenu = New-Object System.Windows.Forms.ContextMenuStrip
    $tShow = $trayMenu.Items.Add('显示 / 隐藏')
    $tShow.Add_Click({
        if ($win.IsVisible) { $win.Hide() } else { $win.Show(); $win.Activate(); Clamp-OnScreen }
    })
    $tCorner = $trayMenu.Items.Add('回到桌面角落')
    $tCorner.Add_Click({
        if (-not $win.IsVisible) { $win.Show() }
        Move-ToCorner
        Save-State
    })
    $tWalk = $trayMenu.Items.Add('切换自由走动')
    $tWalk.Add_Click({
        $script:wander = -not $script:wander
        $script:wanderItem.IsChecked = $script:wander
        $script:mode = if ($script:wander) { 'walk' } else { 'auto' }
        Set-Pose $(if ($script:wander) { 'walk1' } else { 'wave' })
        Save-State
    })
    [void]$trayMenu.Items.Add('-')
    $tQuit = $trayMenu.Items.Add('退出')
    $tQuit.Add_Click({ $win.Close() })
    $tray.ContextMenuStrip = $trayMenu

    $tray.Add_DoubleClick({
        if (-not $win.IsVisible) { $win.Show() }
        $win.Activate()
        Clamp-OnScreen
        Show-Bubble '我在这里呀 ♡' 2.2
    })
    $script:trayIcon = $tray
    Write-Log 'system tray icon created'
} catch {
    Write-Log "tray icon failed: $_"
}

# ---------------------------------------------------------------- close -----
$win.Add_Closing({
    Save-State
    Write-Log '=== exit ==='
    $script:animTimer.Stop()
    $script:beatTimer.Stop()
    if ($script:trayIcon) {
        try {
            $script:trayIcon.Visible = $false
            $script:trayIcon.Dispose()
        } catch { }
    }
})

Write-Log "window opening $([int]$win.Width)x$([int]$win.Height) topmost=$($win.Topmost) frames=$($bitmap.Count)"
$win.ShowDialog() | Out-Null
