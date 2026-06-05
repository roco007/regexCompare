import React from 'react';
import { Metadata } from 'next';
import styles from '../page.module.css';
import RegexTester from '@/components/RegexTester';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Password Validation Regex Guide & Interactive Tester',
  description:
    'Design and test strong password regular expressions. Learn how to use positive lookaheads to enforce lowercase, uppercase, numbers, and special characters.',
};

export default function PasswordRegexPage() {
  return (
    <div className={styles.container}>
      <div className={styles.hero}>
        <h1 className={styles.title}>Password Strength Validation Regex</h1>
        <p className={styles.description}>
          Enforce password complexity requirements using positive lookahead assertions.
          Test characters, numbers, symbols, and length restrictions in real-time.
        </p>
      </div>

      <RegexTester
        initialPattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$"
        initialFlags="gm"
        initialTestString="Weak123\nStrongP@ss99\nlowercaseonly123!\ninvalid\nVery$ecure888"
      />

      <div className={styles.seoContent}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>How to Enforce Password Rules in One Regex</h2>
          <p className={styles.text}>
            Password validation typically requires checking for multiple independent conditions: at least one lowercase letter, one uppercase letter, one digit, and one special character.
            Doing this with standard regex would require listing every possible permutation of these characters.
          </p>
          <p className={styles.text}>
            Instead, we use <strong>Positive Lookahead Assertions</strong> (<code>(?=...)</code>).
            A lookahead asserts that a sub-pattern matches the current position without consuming characters or moving the engine's match pointer forward.
            By placing lookaheads at the start of the string (<code>^</code>), we can scan the entire string for multiple conditions sequentially before validating the length.
          </p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Breaking Down the Lookahead Pattern</h2>
          <p className={styles.text}>
            Let's dissect the standard strong password regex pattern:
          </p>
          <div className={styles.tableWrapper} style={{ border: 'none' }}>
            <code className={styles.codeSpan} style={{ fontSize: 13, padding: '8px 12px', display: 'inline-block', width: '100%', whiteSpace: 'normal', wordBreak: 'break-all' }}>
              {"/^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$/"}
            </code>
          </div>
          <ul className={styles.list}>
            <li className={styles.listItem}>
              <strong>Lowercase check (<code>(?=.*[a-z])</code>):</strong> Scans forward to find at least one lowercase letter.
            </li>
            <li className={styles.listItem}>
              <strong>Uppercase check (<code>(?=.*[A-Z])</code>):</strong> Scans forward to find at least one uppercase letter.
            </li>
            <li className={styles.listItem}>
              <strong>Number check (<code>(?=.*\d)</code>):</strong> Scans forward to find at least one numeric digit (0-9).
            </li>
            <li className={styles.listItem}>
              <strong>Special character check (<code>(?=.*[@$!%*?&amp;])</code>):</strong> Scans forward to find at least one character from the special set.
            </li>
            <li className={styles.listItem}>
              <strong>Allowed characters and length (<code>[A-Za-z\d@$!%*?&amp;]{'{8,}'}</code>):</strong> Consumes characters from the permitted set, ensuring there are at least 8 characters in total.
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
              <Link href="/email-regex" className={styles.interlinkCard}>
                <span className={styles.interlinkName}>Email Address Regex</span>
                <span className={styles.interlinkDesc}>
                  Deep dive into validating RFC-compliant email domains.
                </span>
              </Link>
              <Link href="/url-regex" className={styles.interlinkCard}>
                <span className={styles.interlinkName}>URL Validation Regex</span>
                <span className={styles.interlinkDesc}>
                  Match web URLs, subdomains, paths, and query arguments.
                </span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
