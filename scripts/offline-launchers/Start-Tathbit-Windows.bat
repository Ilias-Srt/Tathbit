@echo off
title Tathbit - Desktop App
chcp 65001 >nul
cd /d "%~dp0"
if not exist "%~dp0dist\index.html" (
    echo [ERROR] Could not find "dist\index.html" next to this file.
    echo Please extract the entire Tathbit-PC-Offline.zip folder first, then double-click this script again.
    pause
    exit /b 1
)
set "TATHBIT_BAT=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$c = Get-Content -LiteralPath $env:TATHBIT_BAT -Raw; $parts = [regex]::Split($c, '(?m)^#__TATHBIT_PS_START__#\r?$'); if ($parts.Length -lt 2) { throw 'Launcher script marker missing.' }; Invoke-Expression $parts[1]"
if errorlevel 1 pause
exit /b 0

#__TATHBIT_PS_START__#
$ErrorActionPreference = 'Stop'
$port = 8765
$url = "http://127.0.0.1:$port/"
$distDir = [System.IO.Path]::GetFullPath((Join-Path (Get-Location).Path 'dist'))

$mimeTypes = @{
    '.html'        = 'text/html; charset=utf-8'
    '.htm'         = 'text/html; charset=utf-8'
    '.js'          = 'application/javascript; charset=utf-8'
    '.mjs'         = 'application/javascript; charset=utf-8'
    '.css'         = 'text/css; charset=utf-8'
    '.json'        = 'application/json; charset=utf-8'
    '.webmanifest' = 'application/manifest+json; charset=utf-8'
    '.svg'         = 'image/svg+xml'
    '.png'         = 'image/png'
    '.jpg'         = 'image/jpeg'
    '.jpeg'        = 'image/jpeg'
    '.gif'         = 'image/gif'
    '.ico'         = 'image/x-icon'
    '.woff2'       = 'font/woff2'
    '.woff'        = 'font/woff'
    '.ttf'         = 'font/ttf'
    '.otf'         = 'font/otf'
    '.txt'         = 'text/plain; charset=utf-8'
}

function Open-TathbitWindow([string]$targetUrl) {
    $appCandidates = @(
        (Join-Path $env:ProgramFiles 'Microsoft\Edge\Application\msedge.exe'),
        (Join-Path ${env:ProgramFiles(x86)} 'Microsoft\Edge\Application\msedge.exe'),
        (Join-Path $env:ProgramFiles 'Google\Chrome\Application\chrome.exe'),
        (Join-Path ${env:ProgramFiles(x86)} 'Google\Chrome\Application\chrome.exe'),
        (Join-Path $env:LOCALAPPDATA 'Google\Chrome\Application\chrome.exe'),
        (Join-Path $env:ProgramFiles 'BraveSoftware\Brave-Browser\Application\brave.exe')
    ) | Where-Object { $_ -and (Test-Path -LiteralPath $_) }

    if ($appCandidates.Count -gt 0) {
        Start-Process -FilePath $appCandidates[0] -ArgumentList "--app=$targetUrl"
    } else {
        Start-Process $targetUrl
    }
}

$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $port)
try {
    $listener.Start()
} catch {
    Write-Host ""
    Write-Host "Tathbit is already running at $url" -ForegroundColor Yellow
    Write-Host "Opening the Tathbit Desktop App window now..." -ForegroundColor Green
    Open-TathbitWindow $url
    Start-Sleep -Seconds 2
    exit 0
}

Write-Host ""
Write-Host "=====================================================" -ForegroundColor Green
Write-Host "  Tathbit Desktop App is running offline at: $url" -ForegroundColor Green
Write-Host "=====================================================" -ForegroundColor Green
Write-Host ""
Write-Host "  - Tathbit opens in its own standalone Desktop App window."
Write-Host "  - Keep this small window open (or minimized) while using Tathbit."
Write-Host "  - Close this window (or press Ctrl+C) when finished."
Write-Host ""

Open-TathbitWindow $url

function Send-HttpResponse($stream, [int]$statusCode, [string]$statusText, [string]$contentType, [byte[]]$body, [bool]$headOnly) {
    $headerText = "HTTP/1.1 $statusCode $statusText`r`nContent-Type: $contentType`r`nContent-Length: $($body.Length)`r`nCache-Control: no-cache`r`nConnection: close`r`n`r`n"
    $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($headerText)
    $stream.Write($headerBytes, 0, $headerBytes.Length)
    if (-not $headOnly -and $body.Length -gt 0) {
        $stream.Write($body, 0, $body.Length)
    }
    $stream.Flush()
}

try {
    while ($true) {
        if (-not $listener.Pending()) {
            Start-Sleep -Milliseconds 15
            continue
        }
        $client = $listener.AcceptTcpClient()
        try {
            $client.ReceiveTimeout = 3000
            $client.SendTimeout = 5000
            $stream = $client.GetStream()
            $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)
            $requestLine = $reader.ReadLine()
            if ([string]::IsNullOrWhiteSpace($requestLine)) {
                $client.Close()
                continue
            }
            while ($true) {
                $hdr = $reader.ReadLine()
                if ([string]::IsNullOrEmpty($hdr)) { break }
            }

            $parts = $requestLine.Split(' ')
            $method = if ($parts.Length -ge 1) { $parts[0].ToUpperInvariant() } else { 'GET' }
            $rawTarget = if ($parts.Length -ge 2) { $parts[1] } else { '/' }
            $pathOnly = ($rawTarget -split '\?', 2)[0]
            $decodedPath = [System.Uri]::UnescapeDataString($pathOnly)

            if ([string]::IsNullOrWhiteSpace($decodedPath) -or $decodedPath -eq '/') {
                $relPath = 'index.html'
            } else {
                $relPath = $decodedPath.TrimStart('/') -replace '/', [System.IO.Path]::DirectorySeparatorChar
            }

            $candidate = [System.IO.Path]::GetFullPath((Join-Path $distDir $relPath))
            if (-not $candidate.StartsWith($distDir, [System.StringComparison]::OrdinalIgnoreCase)) {
                Send-HttpResponse $stream 403 'Forbidden' 'text/plain; charset=utf-8' ([System.Text.Encoding]::UTF8.GetBytes('Forbidden')) ($method -eq 'HEAD')
                continue
            }

            if (Test-Path -LiteralPath $candidate -PathType Container) {
                $candidate = Join-Path $candidate 'index.html'
            }

            if (-not (Test-Path -LiteralPath $candidate -PathType Leaf)) {
                Send-HttpResponse $stream 404 'Not Found' 'text/plain; charset=utf-8' ([System.Text.Encoding]::UTF8.GetBytes('Not Found')) ($method -eq 'HEAD')
                continue
            }

            $ext = [System.IO.Path]::GetExtension($candidate).ToLowerInvariant()
            $contentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { 'application/octet-stream' }
            $bytes = [System.IO.File]::ReadAllBytes($candidate)
            Send-HttpResponse $stream 200 'OK' $contentType $bytes ($method -eq 'HEAD')
        } catch {
            # Ignore client disconnect or transient socket errors
        } finally {
            $client.Close()
        }
    }
} finally {
    $listener.Stop()
}
