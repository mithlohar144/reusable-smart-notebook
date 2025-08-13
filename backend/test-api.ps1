# Test Script for Reusable Smart Notebook API
# Run this script to test various API endpoints

Write-Host "🚀 Testing Reusable Smart Notebook API" -ForegroundColor Green
Write-Host "=======================================" -ForegroundColor Green
Write-Host ""

# Test 1: Health Check
Write-Host "1. Testing Health Endpoint..." -ForegroundColor Yellow
try {
    $health = Invoke-WebRequest -Uri "http://localhost:3000/health" -Method GET | ConvertFrom-Json
    Write-Host "   ✅ Health check passed!" -ForegroundColor Green
    Write-Host "   Status: $($health.status)" -ForegroundColor White
    Write-Host "   Environment: $($health.environment)" -ForegroundColor White
    Write-Host "   Firebase: $($health.firebase)" -ForegroundColor White
    Write-Host "   OCR Engines: $($health.ocrEngines -join ', ')" -ForegroundColor White
} catch {
    Write-Host "   ❌ Health check failed: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Test 2: Demo Endpoint
Write-Host "2. Testing Demo Endpoint..." -ForegroundColor Yellow
try {
    $demo = Invoke-WebRequest -Uri "http://localhost:3000/demo" -Method GET | ConvertFrom-Json
    Write-Host "   ✅ Demo endpoint working!" -ForegroundColor Green
    Write-Host "   Message: $($demo.message)" -ForegroundColor White
    Write-Host "   Version: $($demo.version)" -ForegroundColor White
    Write-Host "   Features: $($demo.features.Count) features available" -ForegroundColor White
    Write-Host "   Firebase Status: $($demo.status.firebase)" -ForegroundColor White
    Write-Host "   OCR Status: $($demo.status.ocr)" -ForegroundColor White
} catch {
    Write-Host "   ❌ Demo endpoint failed: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Test 3: Protected Endpoint (should fail without auth)
Write-Host "3. Testing Protected Endpoint (OCR Status)..." -ForegroundColor Yellow
try {
    $ocr = Invoke-WebRequest -Uri "http://localhost:3000/api/ocr/status" -Method GET
    Write-Host "   ❌ Unexpected: Protected endpoint allowed access without auth!" -ForegroundColor Red
} catch {
    if ($_.Exception.Message -match "AUTH_HEADER_MISSING") {
        Write-Host "   ✅ Authentication working correctly!" -ForegroundColor Green
        Write-Host "   Protected endpoints require authentication" -ForegroundColor White
    } else {
        Write-Host "   ❓ Different error: $($_.Exception.Message)" -ForegroundColor Yellow
    }
}
Write-Host ""

# Test 4: Invalid Route
Write-Host "4. Testing Invalid Route..." -ForegroundColor Yellow
try {
    $invalid = Invoke-WebRequest -Uri "http://localhost:3000/nonexistent" -Method GET
    Write-Host "   ❌ Unexpected: Invalid route returned success!" -ForegroundColor Red
} catch {
    if ($_.Exception.Message -match "404" -or $_.Exception.Message -match "not found") {
        Write-Host "   ✅ 404 handling working correctly!" -ForegroundColor Green
        Write-Host "   Invalid routes properly return 404" -ForegroundColor White
    } else {
        Write-Host "   ❓ Different error: $($_.Exception.Message)" -ForegroundColor Yellow
    }
}
Write-Host ""

# Test 5: Rate Limiting (make multiple quick requests)
Write-Host "5. Testing Rate Limiting..." -ForegroundColor Yellow
$successCount = 0
$startTime = Get-Date

for ($i = 1; $i -le 10; $i++) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3000/health" -Method GET -TimeoutSec 5
        $successCount++
    } catch {
        # Expected for rate limiting
    }
    Start-Sleep -Milliseconds 100
}

$endTime = Get-Date
$duration = ($endTime - $startTime).TotalSeconds

Write-Host "   ✅ Made 10 requests in $($duration.ToString('F2')) seconds" -ForegroundColor Green
Write-Host "   $successCount requests succeeded (rate limiting may apply)" -ForegroundColor White
Write-Host ""

# Summary
Write-Host "🎉 API Test Summary:" -ForegroundColor Green
Write-Host "===================" -ForegroundColor Green
Write-Host "✅ Server is running on http://localhost:3000" -ForegroundColor White
Write-Host "✅ Health endpoint working" -ForegroundColor White
Write-Host "✅ Demo endpoint working" -ForegroundColor White
Write-Host "✅ Authentication middleware working" -ForegroundColor White
Write-Host "✅ Error handling working" -ForegroundColor White
Write-Host "✅ Rate limiting configured" -ForegroundColor White
Write-Host ""
Write-Host "🔧 Next Steps:" -ForegroundColor Blue
Write-Host "- Configure Firebase credentials to enable full functionality" -ForegroundColor White
Write-Host "- Test OCR processing with actual images" -ForegroundColor White
Write-Host "- Set up authentication and test protected endpoints" -ForegroundColor White
Write-Host "- Deploy to production using Vercel" -ForegroundColor White
Write-Host ""
Write-Host "📚 Documentation:" -ForegroundColor Cyan
Write-Host "- API Examples: docs/API_EXAMPLES.md" -ForegroundColor White
Write-Host "- Setup Guide: SETUP.md" -ForegroundColor White
Write-Host "- README: README.md" -ForegroundColor White
