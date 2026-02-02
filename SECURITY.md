# Security Policy

## Supported Versions

We release security updates for the following versions:

| Version | Supported          |
| ------- | ------------------ |
| latest  | :white_check_mark: |
| < latest| :x:                |

We recommend always running the latest version to receive security updates.

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

If you discover a security vulnerability, please report it through [GitHub Security Advisories](https://github.com/Namacha411/SimpleLink/security/advisories/new).

Alternatively, you can send an email to the project maintainers with:

1. A description of the vulnerability
2. Steps to reproduce the issue
3. Potential impact of the vulnerability
4. Any suggested fixes (optional)

### What to Expect

- **Acknowledgment**: We will acknowledge receipt of your report within 48 hours
- **Initial Assessment**: We will provide an initial assessment within 5 business days
- **Updates**: We will keep you informed of our progress
- **Resolution**: We aim to resolve critical vulnerabilities within 30 days
- **Credit**: We will credit you in the release notes (unless you prefer to remain anonymous)

## Security Best Practices

### For Users

When deploying this application:

1. **Environment Variables**
   - Never commit `.env` files to version control
   - Regenerate all secrets using `./utils/generate-keys.sh` for production
   - Use strong, unique passwords for all services

2. **Database Security**
   - Change default database passwords
   - Enable Row Level Security (RLS) policies
   - Review and test all RLS policies before production
   - Regularly backup your database

3. **API Security**
   - Keep `ANON_KEY` and `SERVICE_ROLE_KEY` secret
   - Never expose `SERVICE_ROLE_KEY` to client-side code
   - Configure Kong CORS settings appropriately
   - Use HTTPS in production (configure SSL certificates)

4. **Storage Security**
   - Review storage bucket policies
   - Implement proper file validation
   - Limit file sizes and types
   - Consider using S3 with proper access controls for production

5. **Authentication**
   - Configure email verification in production
   - Set up proper SMTP settings (don't use Inbucket in production)
   - Enable MFA options if needed
   - Review and limit OAuth provider configurations

6. **Network Security**
   - Don't expose internal ports to the internet
   - Use a reverse proxy with SSL/TLS
   - Implement rate limiting
   - Monitor for unusual traffic patterns

### For Contributors

1. **Code Security**
   - Never hardcode secrets or API keys
   - Validate and sanitize all user inputs
   - Use parameterized queries (PostgREST handles this)
   - Implement proper error handling without exposing sensitive information

2. **Dependencies**
   - Keep dependencies up to date
   - Review Dependabot PRs promptly
   - Check for known vulnerabilities with `npm audit`
   - Use `npm ci` instead of `npm install` in CI/CD

3. **Testing**
   - Write tests for security-critical code
   - Test authentication and authorization flows
   - Verify input validation
   - Test RLS policies thoroughly

4. **Code Review**
   - Review PRs for security issues
   - Look for SQL injection risks
   - Check for XSS vulnerabilities
   - Verify proper authentication checks

## Known Security Considerations

### Development vs Production

This project uses Docker Compose for local development. The development setup:
- Uses default credentials (must be changed for production)
- Includes Inbucket mail server (for testing only)
- May expose ports not suitable for production
- Includes debugging features that should be disabled in production

**Never deploy the development configuration to production.**

### Row Level Security (RLS)

All database tables should have RLS policies enabled. Current policies:
- Users can only access their own notes
- Users can only upload files to their own storage folders
- Anonymous access is restricted

Review RLS policies in `volumes/db/init/*.sql` files.

### File Upload Security

File uploads are validated for:
- Supported MIME types
- Maximum file sizes
- User ownership

However, be aware:
- File content is not scanned for malware
- Consider implementing additional validation or scanning for production
- Storage quotas should be enforced

### Cross-Site Scripting (XSS)

Markdown content is rendered using:
- `marked` for parsing
- `DOMPurify` for sanitization

This provides good XSS protection, but:
- Review the allowed tags and attributes in `lib/markdown.ts`
- Test any changes to markdown rendering carefully
- Be cautious with user-generated content

## Security Tools

We use the following automated security tools:

- **npm audit**: Scans for vulnerable dependencies (runs in CI)
- **CodeQL**: Static analysis for security vulnerabilities (runs weekly)
- **Dependabot**: Automated dependency updates with security patches

## Disclosure Policy

When a security vulnerability is fixed:

1. We will release a patch as soon as possible
2. We will publish a security advisory on GitHub
3. We will credit the reporter (if they wish)
4. We will document the vulnerability and fix in the changelog

## Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Supabase Security Best Practices](https://supabase.com/docs/guides/auth/security)
- [Next.js Security Headers](https://nextjs.org/docs/advanced-features/security-headers)
- [Docker Security](https://docs.docker.com/engine/security/)

## Questions

If you have questions about security that are not sensitive, feel free to open a public GitHub issue with the `security` label.
