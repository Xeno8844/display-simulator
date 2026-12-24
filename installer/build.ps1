# Baut setup\DisplaySimulator-Setup.exe (App vorher neu paketieren). Braucht nichts ausser Windows selbst.
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$root = Split-Path $PSScriptRoot -Parent
$out = Join-Path $root "setup"
New-Item -ItemType Directory -Force $out | Out-Null
$zip = Join-Path $out "payload.zip"
if (Test-Path $zip) { Remove-Item $zip }
$zig = (Get-ChildItem (Join-Path $root "tools") -Directory -Filter "zig-*" | Select-Object -First 1).FullName
$parts = @{ "app" = (Join-Path $root "dist-setup\DisplaySimulator-win32-x64"); "zig" = $zig; "ide-board" = (Join-Path $root "ide-board") }
$archive = [IO.Compression.ZipFile]::Open($zip, "Create")
$csc = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
$refs = "/r:System.Windows.Forms.dll", "/r:System.Drawing.dll", "/r:System.IO.Compression.dll", "/r:System.IO.Compression.FileSystem.dll"
# Deinstaller: dasselbe Programm ohne Paket
$un = Join-Path $out "uninstall.exe"
& $csc /nologo /target:winexe "/win32icon:$PSScriptRoot\logo.ico" /optimize+ /codepage:65001 "/out:$un" $refs "$PSScriptRoot\Setup.cs"
if ($LASTEXITCODE -ne 0) { throw "csc fehlgeschlagen (Deinstaller)" }
[IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $un, "uninstall.exe", "Optimal") | Out-Null
foreach ($name in $parts.Keys) {
  $base = $parts[$name]
  foreach ($f in Get-ChildItem $base -Recurse -File) {
    $rel = $name + "/" + $f.FullName.Substring($base.Length + 1).Replace("\", "/")
    [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $f.FullName, $rel, "Optimal") | Out-Null
  }
}
$archive.Dispose()
$csc = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
& $csc /nologo /target:winexe "/win32icon:$PSScriptRoot\logo.ico" /optimize+ /codepage:65001 "/out:$out\DisplaySimulator-Setup.exe" "/resource:$zip,payload.zip" /r:System.Windows.Forms.dll /r:System.Drawing.dll /r:System.IO.Compression.dll /r:System.IO.Compression.FileSystem.dll "$PSScriptRoot\Setup.cs"
if ($LASTEXITCODE -ne 0) { throw "csc fehlgeschlagen" }
Remove-Item $zip, $un
"{0:N0} MB" -f ((Get-Item "$out\DisplaySimulator-Setup.exe").Length / 1MB)
