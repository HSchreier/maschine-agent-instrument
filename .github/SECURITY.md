# Security Policy

## Reporting Security Vulnerabilities

**Do not** open a public GitHub issue for security vulnerabilities.

Instead, please report security issues by emailing: security@example.com

Please include:
- Description of the vulnerability
- Steps to reproduce (if applicable)
- Potential impact
- Suggested fix (if any)

We appreciate responsible disclosure and will work with you to verify and fix the issue.

## Security Best Practices

When using Maschine Agent Instrument:

1. **Keep dependencies updated** — Run `npm update` and `pip install --upgrade` regularly
2. **Use HTTPS** — Always access the web UI over HTTPS in production
3. **Secure API keys** — Use environment variables, never hardcode credentials
4. **Review changes** — All code is reviewed before merge
5. **Validate input** — Never trust user input; always validate on the server

## Supported Versions

| Version | Supported          | End of Life |
|---------|-------------------|-------------|
| 1.0.x   | ✅ Yes            | 2028-03-31  |
| 0.x     | ❌ No             | 2026-12-31  |

## Vulnerability Disclosure Timeline

- **Day 0:** We receive your report
- **Day 1:** We acknowledge receipt and assign a team member
- **Day 7:** We provide initial assessment
- **Day 30:** We release a patch (or public disclosure if no patch needed)
- **Day 60:** We publicly disclose the vulnerability

## Security Scanning

We use:
- **Trivy** — Container vulnerability scanning
- **Snyk** — Dependency vulnerability scanning
- **OWASP** — Security best practices checks
- **CodeQL** — Code analysis via GitHub

All security scans run on every commit and are visible in CI/CD checks.

## Responsible Disclosure Credits

We will credit security researchers who responsibly disclose vulnerabilities (unless they request anonymity).

---

Thank you for helping keep Maschine Agent Instrument secure! 🔒
