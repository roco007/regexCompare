import React from 'react';
import { Metadata } from 'next';
import styles from '../page.module.css';
import RegexTester from '@/components/RegexTester';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Email Validation Regex Guide & Interactive Tester',
  description:
    'Find and test the best email validation regex patterns. Learn about RFC 5322 specifications, subdomains, plus addressing, and common pitfalls.',
};

export default function EmailRegexPage() {
  return (
    <div className={styles.container}>
      <div className={styles.hero}>
        <h1 className={styles.title}>Email Validation Regex</h1>
        <p className={styles.description}>
          The definitive guide to validating email addresses using regular expressions.
          Test patterns against subdomains, plus addresses, and modern top-level extensions.
        </p>
      </div>

      <RegexTester
        initialPattern="^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
        initialFlags="gm"
        initialTestString="john.doe@example.com\nsupport@company.co.uk\nuser+label@domain.org\ninvalid-email@domain\ntest@domain.c\nno-at-sign.com"
      />

      <div className={styles.seoContent}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Anatomy of an Email Address Regex</h2>
          <p className={styles.text}>
            Email addresses consist of three distinct parts: a <strong>local part</strong>, the <strong>@</strong> symbol, and a <strong>domain part</strong>.
            A standard production-ready regex pattern for email checking looks like this:
          </p>
          <div className={styles.tableWrapper} style={{ border: 'none' }}>
            <code className={styles.codeSpan} style={{ fontSize: 15, padding: '8px 12px', display: 'inline-block', width: '100%', whiteSpace: 'normal', wordBreak: 'break-all' }}>
              {"/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$/"}
            </code>
          </div>
          <p className={styles.text}>
            Let's break down how this pattern validates each component:
          </p>
          <ul className={styles.list}>
            <li className={styles.listItem}>
              <strong>Local Part (<code>[a-zA-Z0-9._%+-]+</code>):</strong> Matches letters, numbers, and allowed symbols (dots, underscores, percent, plus, dashes) one or more times.
            </li>
            <li className={styles.listItem}>
              <strong>Domain Name (<code>[a-zA-Z0-9.-]+</code>):</strong> Matches alphanumeric characters, dashes, and dots. The dot allows subdomains (e.g. <code>mail.domain.com</code>).
            </li>
            <li className={styles.listItem}>
              <strong>Top Level Domain (<code>\.[a-zA-Z]{'{2,}'}</code>):</strong> Matches a literal dot followed by at least two letters (like <code>.com</code>, <code>.org</code>, or <code>.engineering</code>).
            </li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Common Pitfalls in Email Regex</h2>
          <p className={styles.text}>
            Over-restricting emails is one of the most common developer mistakes. Here are three things to watch out for:
          </p>
          <ul className={styles.list}>
            <li className={styles.listItem}>
              <strong>Forgetting Plus Addressing:</strong> Many users use tags (e.g. <code>user+newsletters@gmail.com</code>) to filter emails. Ensure your local part includes the plus (<code>+</code>) symbol.
            </li>
            <li className={styles.listItem}>
              <strong>Restricting TLD length:</strong> Older regex patterns enforce a 2-to-4 character length on the domain extension (e.g., <code>.[a-zA-Z]{'{2,4}'}</code>). This rejects modern top-level extensions like <code>.london</code>, <code>.photography</code>, or <code>.tech</code>. Use <code>{'{2,}'}</code> instead.
            </li>
            <li className={styles.listItem}>
              <strong>Unrealistic RFC 5322 Compliance:</strong> The full RFC 5322 email specification is extremely complex, permitting nested comments, quotes, and IP domain literals, resulting in a regex that is hundreds of lines long. For 99% of web applications, a clean, readable pattern is highly preferred.
            </li>
          </ul>
        </section>

        <section className={styles.section}>
          <div className={styles.interlinkContainer}>
            <h3 className={styles.interlinkTitle}>Other Specific Regex Guides</h3>
            <p className={styles.text} style={{ fontSize: 14 }}>
              Need validation templates for other fields? Try these:
            </p>
            <div className={styles.interlinkGrid}>
              <Link href="/url-regex" className={styles.interlinkCard}>
                <span className={styles.interlinkName}>URL Validation Regex</span>
                <span className={styles.interlinkDesc}>
                  Match web URLs, subdomains, paths, and query arguments.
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
