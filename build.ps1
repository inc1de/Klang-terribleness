param(
    [string]$Source = "examples\hello.k",
    [string]$Output = "hello.exe"
)

$ErrorActionPreference = "Stop"
$Compiler = Join-Path $PSScriptRoot "kcc.exe"
$SourcePath = Join-Path $PSScriptRoot $Source
$OutputPath = Join-Path (Get-Location) $Output

if (-not (Test-Path $Compiler)) {
    throw "kcc.exe was not found in $PSScriptRoot"
}

if (-not (Test-Path $SourcePath)) {
    throw "K source file was not found: $SourcePath"
}

& $Compiler $SourcePath -o $OutputPath
if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
}

Write-Output "Built $OutputPath"
