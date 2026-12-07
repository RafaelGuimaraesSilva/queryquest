param(
  [string]$Project = "C:\Users\Rafael\queryquest",
  [string]$Queue = "",
  [datetime]$Deadline = (Get-Date).Date.AddDays(1).AddHours(7),
  [int]$MaxTasks = 0,
  [switch]$DryRun
)

$ErrorActionPreference = "Continue"

if (-not $Queue) { $Queue = Join-Path $Project "scripts\night-queue.json" }
$statePath = Join-Path $Project "scripts\.night-state.json"
$logPath = Join-Path $Project "NIGHTLOG.md"
$rawLogPath = Join-Path $Project "scripts\night.log"

function Write-NightLog([string]$Text) {
  $line = "- $(Get-Date -Format 'yyyy-MM-dd HH:mm') · $Text"
  Add-Content -Path $logPath -Value $line -Encoding UTF8
  Write-Host $line
}

if (-not (Test-Path $logPath)) {
  Set-Content -Path $logPath -Value "# Turno noturno`n" -Encoding UTF8
}

$opencodeCmd = "opencode"
if (-not (Get-Command $opencodeCmd -ErrorAction SilentlyContinue)) {
  $candidate = Join-Path $env:APPDATA "npm\opencode.ps1"
  if (Test-Path $candidate) { $opencodeCmd = $candidate } else { throw "opencode nao encontrado no PATH" }
}

$tasks = Get-Content $Queue -Raw -Encoding UTF8 | ConvertFrom-Json
$done = @()
if (Test-Path $statePath) {
  $saved = Get-Content $statePath -Raw -Encoding UTF8 | ConvertFrom-Json
  $done = @($saved.done)
}

Write-NightLog "turno iniciado (deadline $($Deadline.ToString('yyyy-MM-dd HH:mm')), $($tasks.Count) tarefas na fila)"

$ran = 0
foreach ($task in $tasks) {
  if ((Get-Date) -ge $Deadline) { Write-NightLog "deadline atingido, parando"; break }
  if ($MaxTasks -gt 0 -and $ran -ge $MaxTasks) { break }
  if ($done -contains $task) { continue }

  Write-NightLog "iniciando: $task"
  if ($DryRun) { $ran++; continue }

  $prompt = @"
Voce e o agente do turno noturno do QueryQuest (projeto em $Project).
Tarefa: $task

Regras obrigatorias:
- Leia o README.md e o codigo antes de mudar. Siga o estilo existente.
- Ao terminar, rode: npm run lint, npm run build, npm run verify (e npm test se existir).
- Faca um commit git com mensagem convencional (feat/fix/test/chore...). NUNCA de git push.
- Se algo travar, escreva o bloqueio no NIGHTLOG.md e siga para a proxima tarefa.
- Seja cuidadoso: nao apague trabalho existente nem arquivos nao relacionados.

Ao concluir, responda em uma linha: DONE ou BLOCKED (motivo).
"@

  $start = Get-Date
  & $opencodeCmd run --auto --dir $Project --title "night: $task" $prompt *>&1 |
    Out-File -FilePath $rawLogPath -Append -Encoding UTF8
  $code = $LASTEXITCODE
  $mins = [math]::Round(((Get-Date) - $start).TotalMinutes, 1)

  $done = @($done) + $task
  @{ done = $done } | ConvertTo-Json | Set-Content $statePath -Encoding UTF8
  Write-NightLog ("concluida em {0} min (exit {1}): {2}" -f $mins, $code, $task)
  $ran++
}

Write-NightLog "fim do turno"
