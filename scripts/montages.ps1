param([Parameter(Mandatory)][string]$Source)
$ErrorActionPreference = 'Stop'
$destination = Join-Path $PSScriptRoot '../public/video'
New-Item -ItemType Directory -Force $destination | Out-Null

# Each row gives a source clip and in-point and duration in seconds (25 fps).
function Export-Montage([string]$Name, [array]$Cuts, [string]$Poster) {
  $out = Join-Path $destination $Name
  $inputs = @()
  $filters = @()
  $segments = ''
  for ($i = 0; $i -lt $Cuts.Count; $i++) {
    $clip, $start, $duration = $Cuts[$i]
    $file = Join-Path $Source "$clip.MP4"
    if (!(Test-Path -LiteralPath $file)) { throw "Missing clip $file" }
    $inputs += @('-ss', $start, '-t', $duration, '-threads', '3', '-i', $file)
    $filters += "[${i}:v]trim=duration=$duration,scale=1280:720:flags=lanczos,setsar=1,setpts=PTS-STARTPTS[v$i]"
    $segments += "[v$i]"
  }
  $filters += "${segments}concat=n=$($Cuts.Count):v=1:a=0[v]"
  ffmpeg -loglevel error -y @inputs -filter_complex ($filters -join ';') -map '[v]' -an -c:v libx264 -preset medium -pix_fmt yuv420p -crf 22 -movflags +faststart "$out.mp4"
  if ($LASTEXITCODE) { throw "Encoding $Name failed" }
  ffmpeg -loglevel error -y -i "$out.mp4" -an -c:v libvpx -threads 4 -speed 4 -b:v 1650k "$out.webm"
  if ($LASTEXITCODE) { throw "Encoding $Name WebM failed" }
  ffmpeg -loglevel error -y -ss $Poster -i "$out.mp4" -frames:v 1 -q:v 2 "$out.jpg"
  if ($LASTEXITCODE) { throw "Poster $Name failed" }
}

# The orange lens stays on the left as we move from the model into the room.
Export-Montage 'community' @(
  @('C0234','0.24','2.48'), @('C0235','1.24','2.16'),
  @('C0239','0.32','2.68'), @('C0240','4.32','3.24')
) '0.36'
Export-Montage 'building' @(
  @('C0225','1.08','1.92'), @('C0226','0.72','1.64'),
  @('C0238','5.88','2.44'), @('C0225','10.84','2.76')
) '4.68'
Export-Montage 'demos' @(
  @('C0265','0.36','2.08'), @('C0257','12.40','2.68'),
  @('C0272','0.64','2.60')
) '1.24'
