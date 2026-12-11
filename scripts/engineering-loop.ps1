param(
  [string]$Project = "C:\Users\Rafael\queryquest",
  [string]$Doc = "",
  [datetime]$Deadline = (Get-Date).AddHours(7),
  [int]$MaxTasks = 0,
  [int]$TaskTimeoutMinutes = 45,
  [switch]$DryRun
)

$ErrorActionPreference = "Continue"

if (-not $Doc) { $Doc = Join-Path $Project "IMPROVEMENTS.md" }
$logPath = Join-Path $Project "NIGHTLOG.md"
$rawLog = Join-Path $Project "scripts\engineering.log"

function Write-Log([string]$Text) {
  $line = "- $(Get-Date -Format 'yyyy-MM-dd HH:mm') · $Text"
  Add-Content -Path $logPath -Value $line -Encoding UTF8
  Write-Host $line
}

if (-not (Test-Path $logPath)) {
  Set-Content -Path $logPath -Value "# Turno noturno`n" -Encoding UTF8
}
if (-not (Test-Path $Doc)) { throw "backlog nao encontrado: $Doc" }

$opencodeCmd = "opencode"
if (-not (Get-Command $opencodeCmd -ErrorAction SilentlyContinue)) {
  $candidate = Join-Path $env:APPDATA "npm\opencode.ps1"
  if (Test-Path $candidate) { $opencodeCmd = $candidate } else { throw "opencode nao encontrado no PATH" }
}

Write-Log "engineering loop iniciado (deadline $($Deadline.ToString('yyyy-MM-dd HH:mm')))"

$ran = 0
while ((Get-Date) -lt $Deadline -and ($MaxTasks -eq 0 -or $ran -lt $MaxTasks)) {
  $lines = @(Get-Content $Doc -Encoding UTF8)
  $start = -1
  for ($i = 0; $i -lt $lines.Count; $i++) {
    if ($lines[$i] -match '^- \[ \] (.+)$') { $start = $i; break }
  }
  if ($start -lt 0) { Write-Log "nenhuma tarefa pendente, encerrando"; break }

  $title = $Matches[1].Trim()
  $block = @($lines[$start])
  $i = $start + 1
  while ($i -lt $lines.Count -and $lines[$i] -notmatch '^- \[') {
    $block += $lines[$i]
    $i++
  }
  $details = ($block -join "`n")

  Write-Log "iniciando: $title"
  if ($DryRun) { $ran++; continue }

  $prompt = @"
Voce e o agente do turno de engenharia noturna do QueryQuest (projeto em $Project).

Tarefa (do IMPROVEMENTS.md):
$details

Regras obrigatorias:
- Leia o README.md e o codigo antes de mudar. Siga o estilo existente.
- Ao terminar, rode: npm run lint, npm run build, npm run verify, npm test (e npm run test:e2e se tocou no fluxo de UI).
- Faca commits pequenos e convencionais (feat/fix/test/chore/docs). NUNCA de git push.
- Se nao conseguir concluir, reverta o que estiver quebrado (git checkout -- .) e marque o item no IMPROVEMENTS.md trocando "- [ ]" por "- [!]".
- Nao marque como concluido o que nao terminou; o loop marca os demais.
"@

  $startTime = Get-Date
  $timedOut = $false
  $job = Start-Job -ScriptBlock {
    param($exe, $project, $prompt)
    & $exe run --auto --dir $project --title "night engineering" $prompt *>&1
  } -ArgumentList $opencodeCmd, $Project, $prompt

  $finished = Wait-Job $job -Timeout ($TaskTimeoutMinutes * 60)
  if (-not $finished) {
    $timedOut = $true
    Stop-Job $job
    Write-Log "timeout de $TaskTimeoutMinutes min: $title"
  }
  Receive-Job $job | Out-File -FilePath $rawLog -Append -Encoding UTF8
  Remove-Job $job -Force

  $elapsed = [math]::Round(((Get-Date) - $startTime).TotalMinutes, 1)
  $all = @(Get-Content $Doc -Encoding UTF8)
  $target = [Array]::IndexOf($all, $block[0])
  if ($target -ge 0 -and $all[$target] -match '^- \[ \]') {
    $mark = if ($timedOut) { '- [!]' } else { '- [x]' }
    $all[$target] = $all[$target] -replace '^- \[ \]', $mark
    Set-Content -Path $Doc -Value $all -Encoding UTF8
  }

  Write-Log ("tarefa encerrada em {0} min: {1}" -f $elapsed, $title)
  $ran++
}

Write-Log "engineering loop encerrado"
