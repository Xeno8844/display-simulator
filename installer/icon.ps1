# Erzeugt installer\logo.ico (dasselbe Logo wie in der Seitenleiste des Setups)
Add-Type -AssemblyName System.Drawing
$src = Get-Content "$PSScriptRoot\Setup.cs" -Raw -Encoding UTF8
$logo = [regex]::Match($src, '(?s)public static void DrawLogo.*?(?=    void PaintSide)').Value
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition "using System.Drawing; using System.Drawing.Drawing2D; public static class Logo { $logo }"
$sizes = 16, 32, 48, 256
$pngs = foreach ($s in $sizes) {
  $b = New-Object Drawing.Bitmap($s, $s); $g = [Drawing.Graphics]::FromImage($b); [Logo]::DrawLogo($g, 0, 0, $s)
  $m = New-Object IO.MemoryStream; $b.Save($m, [Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $b.Dispose(); , $m.ToArray()
}
$out = New-Object IO.MemoryStream; $w = New-Object IO.BinaryWriter($out)
$w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]$sizes.Count)
$offset = 6 + 16 * $sizes.Count
for ($i = 0; $i -lt $sizes.Count; $i++) {
  $d = [byte]($sizes[$i] % 256); $w.Write($d); $w.Write($d); $w.Write([byte]0); $w.Write([byte]0); $w.Write([uint16]1); $w.Write([uint16]32)
  $w.Write([uint32]$pngs[$i].Length); $w.Write([uint32]$offset); $offset += $pngs[$i].Length
}
foreach ($p in $pngs) { $w.Write($p) }
[IO.File]::WriteAllBytes("$PSScriptRoot\logo.ico", $out.ToArray())
