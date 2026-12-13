<#
=============================================================
 주간 가이드 자동 작성 — 로컬 실행 스크립트
-------------------------------------------------------------
 Windows 작업 스케줄러가 주 1회 이 스크립트를 실행합니다.
 하는 일은 tools/weekly-guide-prompt.md 에 적혀 있고,
 이 스크립트는 Claude Code 를 비대화형으로 띄워 그 지시를 넘깁니다.

 직접 실행해 보려면:
   powershell -ExecutionPolicy Bypass -File tools\weekly-guide.ps1

 보낼 내용만 확인하고 아무것도 바꾸지 않으려면:
   powershell -ExecutionPolicy Bypass -File tools\weekly-guide.ps1 -WhatIfOnly

 실패 알림이 슬랙에 오는지 확인하려면 (글은 쓰지 않음):
   powershell -ExecutionPolicy Bypass -File tools\weekly-guide.ps1 -TestAlert

 필요한 환경변수 (사용자 환경변수로 한 번만 설정):
   WONDERPLANT_SLACK_WEBHOOK   슬랙 수신 웹훅 주소
   ⚠ 이 값을 저장소 안 어떤 파일에도 적지 마세요. 공개 저장소입니다.

 글은 저장소 밖 임시 작업 폴더(git worktree)에서 쓰고, 완성된 커밋만 main 에 반영합니다.
 편집 중인 파일이 있어도 섞이지 않습니다. 푸시는 하지 않습니다.

 로그는 저장소 밖에 쌓입니다:
   %LOCALAPPDATA%\wonderplant\logs\weekly-guide-<날짜>.log
=============================================================
#>

[CmdletBinding()]
param(
    [string]$RepoRoot,
    [string]$Model = 'opus',
    [switch]$WhatIfOnly,
    [switch]$TestAlert
)

$ErrorActionPreference = 'Stop'

# Windows PowerShell 5.1 은 param 기본값에서 $PSScriptRoot 를 못 읽는다.
if (-not $RepoRoot) { $RepoRoot = Split-Path $PSScriptRoot -Parent }

# ---------- 로그 ----------
$logDir = Join-Path $env:LOCALAPPDATA 'wonderplant\logs'
if (-not (Test-Path $logDir)) { New-Item -ItemType Directory -Path $logDir -Force | Out-Null }
$logFile = Join-Path $logDir ("weekly-guide-{0}.log" -f (Get-Date -Format 'yyyyMMdd-HHmmss'))

function Write-Log {
    param([string]$Message)
    $line = "[{0}] {1}" -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $Message
    Write-Output $line
    Add-Content -Path $logFile -Value $line -Encoding utf8
}

# ---------- 실패 알림 ----------
# 로그에만 남기면 몇 주씩 모르고 지나간다. 글이 안 나온 주에는 사유를 슬랙으로 보낸다.
# 웹훅 주소는 로그에도 메시지에도 남기지 않는다.
function Send-Alert {
    param([string]$Reason, [string]$Title = '이번 주 가이드 자동 작성이 실패했습니다')
    if ($WhatIfOnly) { return }
    if (-not $env:WONDERPLANT_SLACK_WEBHOOK) { Write-Log "알림 생략: 웹훅 환경변수가 없습니다"; return }
    $Reason = $Reason -replace 'https://hooks\.slack\.com/\S+', '[웹훅 주소 가림]'
    if ($Reason.Length -gt 1500) { $Reason = $Reason.Substring(0, 1500) + ' …' }
    $Reason = $Reason.Replace('&', '&amp;').Replace('<', '&lt;').Replace('>', '&gt;')
    $text = ":warning: *$Title*`n$Reason`n로그: ``$logFile``"
    try {
        [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
        $body = [Text.Encoding]::UTF8.GetBytes((@{ text = $text } | ConvertTo-Json -Compress))
        Invoke-RestMethod -Uri $env:WONDERPLANT_SLACK_WEBHOOK -Method Post -ContentType 'application/json; charset=utf-8' -Body $body -TimeoutSec 20 | Out-Null
        Write-Log "슬랙으로 알림을 보냈습니다"
    } catch {
        $status = $null
        if ($_.Exception.Response) { $status = [int]$_.Exception.Response.StatusCode }
        Write-Log "주의: 슬랙 알림 전송 실패 (HTTP $status)"
    }
}

function Stop-Run {
    param([string]$Message)
    Write-Log $Message
    Send-Alert $Message
    exit 1
}

# 예상하지 못한 오류로 스크립트가 죽을 때도 알린다
trap {
    Stop-Run "중단: 예상하지 못한 오류 — $($_.Exception.Message)"
}

Write-Log "시작 — 저장소 $RepoRoot"

if ($TestAlert) {
    Send-Alert -Title '실패 알림 시험입니다' -Reason '실제 실패가 아닙니다. 이 메시지가 보이면 알림이 정상입니다.'
    exit 0
}

# ---------- 사전 점검 ----------
if (-not (Test-Path $RepoRoot)) { Stop-Run "중단: 저장소 경로가 없습니다" }
Set-Location $RepoRoot

$promptFile = Join-Path $RepoRoot 'tools\weekly-guide-prompt.md'
if (-not (Test-Path $promptFile)) { Stop-Run "중단: $promptFile 이 없습니다" }

$claude = (Get-Command claude -ErrorAction SilentlyContinue).Source
if (-not $claude) { Stop-Run "중단: claude CLI 를 찾을 수 없습니다" }

if (-not $env:WONDERPLANT_SLACK_WEBHOOK) {
    Write-Log "주의: WONDERPLANT_SLACK_WEBHOOK 이 비어 있습니다. 글은 쓰되 슬랙 전송은 건너뜁니다"
}

# 원고 폴더는 커밋된 내용으로 작업하므로, 커밋 안 된 백로그 수정은 반영되지 않는다. 그때만 멈춘다.
$dirty = git status --porcelain -- content/guides
if ($dirty) {
    Stop-Run ("중단: content/guides 에 커밋되지 않은 변경이 있습니다. 커밋한 뒤 다시 실행하세요`n" + ($dirty | Out-String).Trim())
}

$branchNow = git rev-parse --abbrev-ref HEAD
if ($branchNow -ne 'main') { Stop-Run "중단: 현재 브랜치가 main 이 아닙니다 ($branchNow)" }

# 여기부터는 git·claude 가 stderr 에 안내문만 써도 멈추지 않게 하고, 종료 코드로 판단한다.
$ErrorActionPreference = 'Continue'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false
$OutputEncoding = New-Object System.Text.UTF8Encoding $false

# 원격 최신 내용을 먼저 받아 둔다 (푸시는 하지 않는다)
git pull --ff-only 2>&1 | ForEach-Object { Write-Log "git: $_" }
if ($LASTEXITCODE -ne 0) { Write-Log "주의: git pull 실패 — 로컬 상태로 진행합니다" }

if ($WhatIfOnly) {
    Write-Log "WhatIfOnly — 여기까지 점검만 하고 끝냅니다"
    Write-Log "다음 주제: $((Select-String -Path 'content\guides\BACKLOG.md' -Encoding utf8 -Pattern '^- \[ \]' | Select-Object -First 1).Line)"
    exit 0
}

$prompt = Get-Content $promptFile -Raw -Encoding utf8 -ErrorAction Stop
if (-not "$prompt".Trim()) { Stop-Run "중단: 지시문이 비어 있습니다 — $promptFile" }

# ---------- 임시 작업 폴더 ----------
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$branch = "weekly-guide/$stamp"
$workDir = Join-Path $env:LOCALAPPDATA "wonderplant\work-$stamp"
$base = git rev-parse HEAD
git worktree add -b $branch $workDir HEAD 2>&1 | ForEach-Object { Write-Log "git: $_" }
if ($LASTEXITCODE -ne 0) { Stop-Run "중단: 임시 작업 폴더를 만들지 못했습니다" }

# ---------- 실행 ----------

Write-Log "Claude Code 실행 (모델 $Model)"

Push-Location $workDir
$prompt | & $claude --print `
    --model $Model `
    --permission-mode acceptEdits `
    --allowedTools 'Bash Read Write Edit Glob Grep WebSearch WebFetch' `
    --disallowedTools 'Bash(git push:*)' `
    --output-format text 2>&1 | Tee-Object -Variable claudeOut | ForEach-Object { Write-Log $_ }
$code = $LASTEXITCODE
Pop-Location
Write-Log "Claude Code 종료 코드 $code"

# 실패 사유를 모아 마지막에 한 번만 알린다
$problems = @()
if ($code -ne 0) { $problems += "Claude Code 가 종료 코드 $code 로 끝났습니다" }

# ---------- 결과를 main 에 반영 ----------
$made = [int](git rev-list --count "$base..$branch")
$left = git -C $workDir status --porcelain

if ($left) {
    $problems += "확인 필요: 커밋되지 않은 결과물이 남아 폴더를 지우지 않습니다 — $workDir"
    Write-Log $problems[-1]
    if ($code -eq 0) { $code = 1 }
} else {
    git worktree remove $workDir 2>&1 | ForEach-Object { Write-Log "git: $_" }
}

if ($made -eq 0) {
    $problems += "새 커밋이 없습니다"
    Write-Log $problems[-1]
    if ($code -eq 0) { $code = 1 }
    if (-not $left) { git branch -D $branch | Out-Null }
} else {
    # 편집 중인 파일과 겹치면 git 이 거부한다. 그때는 브랜치에 남겨 둔다.
    git merge --ff-only $branch 2>&1 | ForEach-Object { Write-Log "git: $_" }
    if ($LASTEXITCODE -eq 0) {
        if (-not $left) { git branch -d $branch | Out-Null }
    } else {
        $problems += "확인 필요: 글은 썼지만 main 에 반영하지 못했습니다. 편집 중인 파일을 커밋한 뒤 실행하세요 — git merge $branch"
        Write-Log $problems[-1]
        $code = 1
    }
}

$head = git log -1 --pretty='%h %s'
Write-Log "현재 HEAD — $head"

$ahead = (git rev-list --count '@{u}..HEAD' 2>$null)
if ($ahead -and [int]$ahead -gt 0) {
    Write-Log "푸시 대기 중인 커밋 $ahead 건 — 확인 후 git push 하세요"
}

if ($problems) {
    $tail = ($claudeOut | ForEach-Object { "$_" } | Where-Object { $_.Trim() } | Select-Object -Last 6) -join "`n"
    Send-Alert (($problems -join "`n") + "`n`nClaude 의 마지막 출력:`n" + $tail)
}

Write-Log "끝 — 로그 $logFile"
exit $code
