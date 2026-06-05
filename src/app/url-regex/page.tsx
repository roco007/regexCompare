import React from 'react';
import { Metadata } from 'next';
import styles from '../page.module.css';
import RegexTester from '@/components/RegexTester';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'URL Regex Validation Guide & Interactive Tester',
  description:
    'Find and test regular expressions for matching URLs. Learn how to parse protocols, domains, ports, subfolders, queries, and hash anchors.',
};

export default function UrlRegexPage() {
  return (
    <div className={styles.container}>
      <div className={styles.hero}>
        <h1 className={styles.title}>URL Validation Regex</h1>
        <p className={styles.description}>
          A comprehensive reference and playground for testing URL-matching regular expressions.
          Match protocols, domain sub-levels, file paths, and query parameters.
        </p>
      </div>

      <RegexTester
        initialPattern="^(https?:\/\/)?(www\.)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/[a-zA-Z0-9\-._~:/?#[\]@!$&'()*+,;=]*)?$"
        initialFlags="gm"
        initialTestString="https://google.com\nwww.example.org/path/to/page?id=1&name=test\nhttp://dev-server:8080/index.html\nftp://invalid-protocol.net\njust-a-string"
      />

      <div className={styles.seoContent}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Anatomy of a URL Validation Regex</h2>
          <p className={styles.text}>
            Web URLs consist of multiple optional and required sections. A standard regular expression for general web URL validation looks like this:
          </p>
          <div className={styles.tableWrapper} style={{ border: 'none' }}>
            <code className={styles.codeSpan} style={{ fontSize: 14, padding: '8px 12px', display: 'inline-block', width: '100%', whiteSpace: 'normal', wordBreak: 'break-all' }}>
              {"/^(https?:\\/\\/)?(www\\.)?([a-zA-Z0-9-]+\\.)+[a-zA-Z]{2,}(\\/[a-zA-Z0-9\\-._~:/?#[\\]@!$&'()*+,;=]*)?$/"}
            </code>
          </div>
          <p className={styles.text}>
            Here is a breakdown of how the pattern parses each block:
          </p>
          <ul className={styles.list}>
            <li className={styles.listItem}>
              <strong>Protocol (<code>^(https?:\/\/)?</code>):</strong> Matches either <code>http://</code> or <code>https://</code>. The trailing question mark makes the entire group optional.
            </li>
            <li className={styles.listItem}>
              <strong>Subdomain (<code>(www\.)?</code>):</strong> Matches the literal string <code>www.</code> optionally.
            </li>
            <li className={styles.listItem}>
              <strong>Domain Name (<code>([a-zA-Z0-9-]+\.)+</code>):</strong> Matches the domain name segment followed by a dot, permitting nested levels (e.g. <code>blog.dev.site.com</code>).
            </li>
            <li className={styles.listItem}>
              <strong>Extension (<code>[a-zA-Z]{'{2,}'}</code>):</strong> Validates the top-level extension (like <code>.com</code> or <code>.org</code>).
            </li>
            <li className={styles.listItem}>
              <strong>Path & Query (<code>(\/[a-zA-Z0-9\-._~:/?#[\]@!$&amp;\'()*+,;=]*)?</code>):</strong> Matches slash characters followed by any URL-safe characters, representing folder paths, filenames, queries (<code>?q=1</code>), or anchors (<code>#top</code>).
            </li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Escaping Forward Slashes</h2>
          <p className={styles.text}>
            In JavaScript, regular expression literals are bound by forward slashes (<code>/pattern/</code>).
            Because of this, any literal slash character inside your expression must be escaped with a backslash (<code>\/</code>) to prevent the parser from thinking the expression has ended early.
          </p>
          <p className={styles.text}>
            For example, matching a URL path prefix like <code>/api/v1/</code> requires writing <code>\/api\/v1\/</code>.
            Failing to escape forward slashes is one of the most frequent syntax compilation failures.
          </p>
        </section>

        <section className={styles.section}>
          <div className={styles.interlinkContainer}>
            <h3 className={styles.interlinkTitle}>Other Specific Regex Guides</h3>
            <p className={styles.text} style={{ fontSize: 14 }}>
              Need validation templates for other fields? Try these:
            </p>
            <div className={styles.interlinkGrid}>
              <Link href="/email-regex" className={styles.interlinkCard}>
                <span className={styles.interlinkName}>Email Address Regex</span>
                <span className={styles.interlinkDesc}>
                  Deep dive into validating RFC-compliant email domains.
                </span>
              </Link>
              <Link href="/password-regex" className={styles.interlinkCard}>
                <span className={styles.interlinkName}>Password Regex Guide</span>
                <span className={styles.interlinkDesc}>
                  Verify password strength rules using positive lookahead assertions.
                </span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
