# Starts the whole stack with the H2 "local" profile (no MySQL/Docker needed).
# Adjust $JavaHome / $NodeDir if your tools live elsewhere.

$JavaHome = 'D:\Users\aradhana.joshi\tools\msjdk17'
$NodeDir  = 'D:\Users\aradhana.joshi\tools\node'
$Root     = $PSScriptRoot

$env:JAVA_HOME = $JavaHome
$env:PATH = "$JavaHome\bin;$NodeDir;$env:PATH"

$services = @(
    @{ Name = 'user-service';    Jar = 'user-service\target\user-service-1.0.0.jar';    Args = '--spring.profiles.active=local' },
    @{ Name = 'product-service'; Jar = 'product-service\target\product-service-1.0.0.jar'; Args = '--spring.profiles.active=local' },
    @{ Name = 'order-service';   Jar = 'order-service\target\order-service-1.0.0.jar';  Args = '--spring.profiles.active=local'; Env = @{ PAYMENTS_MODE = 'mock' } },
    @{ Name = 'api-gateway';     Jar = 'api-gateway\target\api-gateway-1.0.0.jar';      Args = '' }
)

foreach ($svc in $services) {
    $jar = Join-Path $Root $svc.Jar
    if (-not (Test-Path $jar)) {
        Write-Host "Missing $jar - run 'mvn -DskipTests package' in $($svc.Name) first" -ForegroundColor Red
        continue
    }
    if ($svc.Env) { foreach ($k in $svc.Env.Keys) { Set-Item "env:$k" $svc.Env[$k] } }
    Write-Host "Starting $($svc.Name)..." -ForegroundColor Cyan
    Start-Process -FilePath "$JavaHome\bin\java.exe" `
        -ArgumentList "-jar `"$jar`" $($svc.Args)" `
        -WorkingDirectory (Join-Path $Root ($svc.Name)) `
        -WindowStyle Minimized
    if ($svc.Env) { foreach ($k in $svc.Env.Keys) { Remove-Item "env:$k" } }
}

Write-Host 'Starting frontend (Vite)...' -ForegroundColor Cyan
Start-Process -FilePath "$NodeDir\npm.cmd" -ArgumentList 'run dev' `
    -WorkingDirectory (Join-Path $Root 'frontend') -WindowStyle Minimized

Write-Host ''
Write-Host 'All processes launched. Open http://localhost:5173' -ForegroundColor Green
Write-Host 'Gateway: http://localhost:8080 | Services: 8081 / 8082 / 8083'
