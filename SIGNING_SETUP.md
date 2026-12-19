# macOS Code Signing Setup for GitHub Actions

## Required GitHub Secrets

Add these to your repository Settings → Secrets and variables → Actions:

1. **KEYCHAIN_PASSWORD**
   - Secure password for the build keychain
   - Generate: `openssl rand -base64 32`

2. **MACOS_CERTIFICATE**
   - Base64-encoded Apple Developer certificate (.p12)
   - Encode: `base64 -i certificate.p12 | pbcopy`

3. **MACOS_CERTIFICATE_PASSWORD**
   - Password for the .p12 certificate

4. **APPLE_ID** (optional, for notarization)
   - Your Apple ID email

5. **APPLE_PASSWORD** (optional, for notarization)
   - App-specific password from Apple ID account

## Getting Your Apple Developer Certificate

1. Go to https://developer.apple.com
2. Download certificate from Certificates, Identifiers & Profiles
3. Convert to .p12:
   ```bash
   openssl pkcs12 -export -in certificate.cer -out certificate.p12
   ```
4. Base64 encode:
   ```bash
   base64 -i certificate.p12
   ```

## Workflow Trigger

The workflow runs on:
- Push to main/dev branches
- Tags (v*.*)
- Manual trigger (workflow_dispatch)

## Result

✅ Signed macOS app ready for distribution
✅ Users can open app without security warnings
✅ Automatic uploads to GitHub Releases
