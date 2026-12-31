# Prueba: recorre el instalador hasta el paso de autorizar (no va dentro del programa)
param([string]$exe, [string]$foto, [switch]$ya)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes, System.Windows.Forms, System.Drawing
$A = [System.Windows.Automation.AutomationElement]; $T = [System.Windows.Automation.TreeScope]; $todo = [System.Windows.Automation.Condition]::TrueCondition
function Foto($n) { New-Item -ItemType Directory -Force fotos-prueba | Out-Null; $r = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds; $b = New-Object System.Drawing.Bitmap $r.Width, $r.Height; [System.Drawing.Graphics]::FromImage($b).CopyFromScreen(0, 0, 0, 0, $b.Size); $b.Save("$PWD\fotos-prueba\$n.png") }
function Ventana { foreach ($w in $A::RootElement.FindAll($T::Children, $todo)) { if ($w.Current.Name -match 'DALACELL STORE' -and $w.Current.ClassName -eq '#32770') { return $w } } }
function Cosas($w) { @($w.FindAll($T::Descendants, $todo)) }
Add-Type -Namespace W -Name U -MemberDefinition '[DllImport("user32.dll")] public static extern bool PostMessage(IntPtr h, uint m, IntPtr w, IntPtr l); [DllImport("user32.dll", CharSet=CharSet.Unicode, EntryPoint="SendMessageW")] public static extern IntPtr Pon(IntPtr h, uint m, IntPtr w, string l);'
function Toca($c) { [void][W.U]::PostMessage([IntPtr](Ventana).Current.NativeWindowHandle, 0x111, [IntPtr]1, [IntPtr]$c.Current.NativeWindowHandle) }
Start-Process $exe | Out-Null; $lista = $null; $patron = if ($ya) { 'ya está autorizada' } else { '^Enviar el enlace por WhatsApp$' }
for ($i = 0; $i -lt 60 -and !$lista; $i++) {
  Start-Sleep 2; $w = Ventana; if (!$w) { continue }
  $c = Cosas $w; $lista = $c | Where-Object { $_.Current.Name -match $patron } | Select-Object -First 1; if ($lista) { break }
  $s = $c | Where-Object { $_.Current.AutomationId -eq '1' -and $_.Current.IsEnabled -and $_.Current.Name -ne 'Terminar' } | Select-Object -First 1
  if ($s) { Write-Host "paso: $($s.Current.Name)"; try { Toca $s } catch { } }
}
if (!$lista) { Foto "$foto-error"; (Cosas (Ventana)) | ForEach-Object { "$($_.Current.AutomationId) $($_.Current.Name)" }; throw 'no llego al paso de autorizar' }
Start-Sleep 1; Foto "$foto-1"; $w = Ventana; $c = Cosas $w; $fin = $c | Where-Object { $_.Current.AutomationId -eq '1' } | Select-Object -First 1
Write-Host "BIEN paso de autorizar. Boton: $($fin.Current.Name) activo: $($fin.Current.IsEnabled)"; if ($fin.Current.Name -ne 'Terminar') { throw 'boton' }
if ($ya) { if (!$fin.Current.IsEnabled) { throw 'Terminar apagado' }; Toca $fin; Start-Sleep 12; if (!(Get-Process 'DALACELL STORE' -ErrorAction SilentlyContinue)) { throw 'no abrio al terminar' }; if (Ventana) { throw 'el instalador no se cerro' }; Foto "$foto-2"; Write-Host 'BIEN termina y abre'; return }
if ($fin.Current.IsEnabled) { throw 'Terminar activo sin permiso' }
if (!($c | Where-Object { $_.Current.Name -match 'digo [0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{2}' })) { throw 'no sale el codigo' }
Start-Sleep 5; $dir = Get-CimInstance Win32_Process -Filter "Name='DALACELL STORE.exe'" | Where-Object { $_.CommandLine -match '--vigilar' -and $_.CommandLine -match '--salida=([^"]+)' } | ForEach-Object { [void]($_.CommandLine -match '--salida=([^"]+)'); $Matches[1].Trim() } | Select-Object -First 1
if (!$dir -or !(Test-Path "$dir\qr.bmp")) { throw "no vigila: $dir" }; Copy-Item "$dir\qr.bmp" fotos-prueba\qr.bmp; Write-Host "BIEN vigila el permiso y tiene el QR"
Toca $fin; Start-Sleep 2; if (!(Ventana)) { throw 'se fue sin permiso' }
# como si el dueño ya la hubiera autorizado
Set-Content "$dir\ok.txt" '1'; Start-Sleep 4; if (!$fin.Current.IsEnabled) { throw 'Terminar no se activo' }; Foto "$foto-2"
Toca $fin; Start-Sleep 12; if (Ventana) { throw 'el instalador no se cerro' }
$q = @(Get-CimInstance Win32_Process -Filter "Name='DALACELL STORE.exe'"); if ($q | Where-Object { $_.CommandLine -match '--vigilar' }) { throw 'quedo vigilando' }; if (!$q) { throw 'no abrio' }; Write-Host 'BIEN al autorizar termina y abre'; Foto "$foto-3"
Get-Process 'DALACELL STORE' | Stop-Process -Force; Start-Sleep 2
