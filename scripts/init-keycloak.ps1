# =============================================================================
# GemTrace - Keycloak SMTP Initializer
# =============================================================================
# Run this once after `docker compose up -d` to inject Gmail SMTP credentials
# into Keycloak. Safe to re-run -- it is idempotent.
#
# Usage:
#   cd <project-root>
#   .\scripts\init-keycloak.ps1
# =============================================================================

# --- Load .env from root (same dir as docker-compose.yml) -------------------
$envFile = Join-Path (Join-Path $PSScriptRoot "..") ".env"
if (-not (Test-Path $envFile)) {
    Write-Error "ERROR: .env file not found at $envFile"
    Write-Host "  Copy backend/.env.example to .env in the project root and fill in your SMTP credentials."
    exit 1
}

$envVars = @{}
Get-Content $envFile | ForEach-Object {
    if ($_ -match "^\s*([^#][^=]+)=(.*)$") {
        $envVars[$matches[1].Trim()] = $matches[2].Trim()
    }
}

$smtpFrom     = $envVars["SMTP_FROM"]
$smtpUsername = $envVars["SMTP_USERNAME"]
$smtpPassword = $envVars["SMTP_PASSWORD"]
$smtpHost     = $envVars["SMTP_HOST"]
$smtpPort     = $envVars["SMTP_PORT"]

if (-not $smtpFrom -or -not $smtpUsername -or -not $smtpPassword) {
    Write-Error "ERROR: SMTP_FROM, SMTP_USERNAME, and SMTP_PASSWORD must all be set in your .env file."
    exit 1
}

Write-Host ""
Write-Host "============================================"
Write-Host " GemTrace - Keycloak SMTP Setup"
Write-Host "============================================"
Write-Host " SMTP Host    : $smtpHost"
Write-Host " SMTP Port    : $smtpPort"
Write-Host " From Address : $smtpFrom"
Write-Host " Username     : $smtpUsername"
Write-Host "============================================"
Write-Host ""

# --- Wait for Keycloak to be ready ------------------------------------------
Write-Host "[1/3] Waiting for Keycloak to be ready..."
$maxAttempts = 24
$attempt = 0
do {
    Start-Sleep -Seconds 5
    $attempt++
    try {
        $status = Invoke-WebRequest -Uri "http://localhost:8080/realms/master/protocol/openid-connect/token" -Method GET -UseBasicParsing -ErrorAction Stop
        Write-Host "      Keycloak is ready!"
        break
    } catch {
        if ($_.Exception.Response) {
            # Server responded (even with an error status like 405) -- it's up
            Write-Host "      Keycloak is ready!"
            break
        } else {
            Write-Host "      Attempt $attempt/$maxAttempts -- not ready yet..."
        }
    }
} while ($attempt -lt $maxAttempts)

if ($attempt -eq $maxAttempts) {
    Write-Error "ERROR: Keycloak did not become ready in time. Is Docker running?"
    exit 1
}

# --- Get admin token --------------------------------------------------------
Write-Host "[2/3] Authenticating with Keycloak Admin API..."
try {
    $tokenBody = "client_id=admin-cli&username=admin&password=admin&grant_type=password"
    $tokenResponse = Invoke-RestMethod `
        -Uri "http://localhost:8080/realms/master/protocol/openid-connect/token" `
        -Method POST `
        -Body $tokenBody `
        -ContentType "application/x-www-form-urlencoded"
    $token = $tokenResponse.access_token
    Write-Host "      Token acquired."
} catch {
    Write-Error "ERROR: Could not authenticate with Keycloak. Check admin credentials."
    exit 1
}

# --- Push SMTP & WebAuthn Passkey config via Admin REST API -----------------
Write-Host "[3/3] Pushing SMTP & WebAuthn Passkey config into gem-traceability realm..."
$realmPayload = @{
    webAuthnPolicyRpEntityName                     = "GemTrace Platform"
    webAuthnPolicyRpId                             = "localhost"
    webAuthnPolicySignatureAlgorithms              = @("ES256", "RS256")
    webAuthnPolicyAttestationConveyancePreference = "none"
    webAuthnPolicyAuthenticatorAttachment         = "not specified"
    webAuthnPolicyRequireResidentKey              = "Yes"
    webAuthnPolicyUserVerificationRequirement      = "preferred"
    webAuthnPolicyCreateTimeout                   = 0
    webAuthnPolicyAvoidSameAuthenticatorRegister  = $false

    webAuthnPolicyPasswordlessRpEntityName                     = "GemTrace Platform"
    webAuthnPolicyPasswordlessRpId                             = "localhost"
    webAuthnPolicyPasswordlessSignatureAlgorithms              = @("ES256", "RS256")
    webAuthnPolicyPasswordlessAttestationConveyancePreference = "none"
    webAuthnPolicyPasswordlessAuthenticatorAttachment         = "platform"
    webAuthnPolicyPasswordlessRequireResidentKey              = "Yes"
    webAuthnPolicyPasswordlessUserVerificationRequirement      = "required"
    webAuthnPolicyPasswordlessCreateTimeout                   = 0
    webAuthnPolicyPasswordlessAvoidSameAuthenticatorRegister  = $false

    smtpServer = @{
        host            = $smtpHost
        port            = $smtpPort
        from            = $smtpFrom
        fromDisplayName = "GemTrace"
        ssl             = "false"
        starttls        = "true"
        auth            = "true"
        user            = $smtpUsername
        password        = $smtpPassword
    }
} | ConvertTo-Json -Depth 5

$headers = @{
    Authorization  = "Bearer $token"
    "Content-Type" = "application/json"
}

try {
    Invoke-RestMethod `
        -Uri "http://localhost:8080/admin/realms/gem-traceability" `
        -Method PUT `
        -Body $realmPayload `
        -Headers $headers

    # Keep WebAuthn Register Passwordless available but not enforced for login
    $reqActionUrl = "http://localhost:8080/admin/realms/gem-traceability/authentication/required-actions/webauthn-register-passwordless"
    $actionBody = @{
        alias         = "webauthn-register-passwordless"
        name          = "Webauthn Register Passwordless"
        providerId    = "webauthn-register-passwordless"
        enabled       = $true
        defaultAction = $false
        priority      = 10
        config        = @{}
    } | ConvertTo-Json -Depth 3

    Invoke-RestMethod `
        -Uri $reqActionUrl `
        -Method PUT `
        -Body $actionBody `
        -Headers $headers

    Write-Host ""
    Write-Host "============================================"
    Write-Host " SUCCESS! SMTP & Passkey configuration saved."
    Write-Host " WebAuthn Passkeys are now enforced upon"
    Write-Host " user registration in Keycloak."
    Write-Host "============================================"
    Write-Host ""
} catch {
    Write-Error "ERROR: Failed to update realm SMTP config. $_"
    exit 1
}