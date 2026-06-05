import React from 'react';
import { Metadata } from 'next';
import styles from '../page.module.css';
import RegexTester from '@/components/RegexTester';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Free Regex Tester Online - Live Regular Expression Editor',
  description:
    'Test your regular expressions in real-time. Features syntax highlighting, visual AST analysis, match highlighting, and flag diagnostics. Supports JS, Python, and PCRE.',
};

export default function RegexTesterPage() {
  return (
    <div className={styles.container}>
      {/* Hero Header */}
      <div className={styles.hero}>
        <h1 className={styles.title}>Regex Tester Online</h1>
        <p className={styles.description}>
          A real-time workspace for developers to write, evaluate, and test regular expressions.
          Instantly highlight matches, analyze capture groups, and check for backtracking issues.
        </p>
      </div>

      {/* Pre-populated Regex Tester */}
      <RegexTester
        initialPattern="^(\d{3})-(\d{3})-(\d{4})$"
        initialFlags="gm"
        initialTestString="123-456-7890\n999-000-1111\n12-34-5678\ninvalid-phone-12345"
      />

      {/* SEO Long-form Section */}
      <div className={styles.seoContent}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>How Does the Regex Tester Work?</h2>
          <p className={styles.text}>
            Our online regex tester runs regular expressions directly inside a client-side environment using background Web Workers.
            This ensures your test text is processed instantaneously without any communication with a backend server, securing your private keys, email addresses, or client files.
          </p>
          <p className={styles.text}>
            When you enter a pattern in the pattern input, the tool's parser tokenizes it into an Abstract Syntax Tree (AST).
            If there's a syntax error, it's flagged with an error banner immediately, explaining the fix. Otherwise, the matching worker executes and paints match highlights on your string.
          </p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Understanding Regex Flags</h2>
          <p className={styles.text}>
            Flags modify how the regex matching engine traverses the test string:
          </p>
          <ul className={styles.list}>
            <li className={styles.listItem}>
              <strong>g (Global):</strong> Find all matches in the text rather than stopping after the first match.
            </li>
            <li className={styles.listItem}>
              <strong>i (Case-insensitive):</strong> Ignore letter case differences (e.g. <code>[A-Z]</code> behaves like <code>[A-Za-z]</code>).
            </li>
            <li className={styles.listItem}>
              <strong>m (Multiline):</strong> Makes boundary anchors <code>^</code> and <code>$</code> match the start and end of individual lines instead of the entire text string.
            </li>
            <li className={styles.listItem}>
              <strong>s (Single line / Dotall):</strong> Allows the dot token (<code>.</code>) to match newline characters as well.
            </li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Explore Other Interactive Utilities</h2>
          <div className={styles.interlinkContainer}>
            <p className={styles.text} style={{ fontSize: 14 }}>
              Check out other specialized checkers in the suite:
            </p>
            <div className={styles.interlinkGrid}>
              <Link href="/regex-checker" className={styles.interlinkCard}>
                <span className={styles.interlinkName}>Regex Syntax Checker</span>
                <span className={styles.interlinkDesc}>
                  Debug syntax errors, lookaround misalignments, and find suggested fixes.
                </span>
              </Link>
              <Link href="/regex-generator" className={styles.interlinkCard}>
                <span className={styles.interlinkName}>Regex Generator</span>
                <span className={styles.interlinkDesc}>
                  Quickly auto-generate standard configurations for common validation needs.
                </span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
