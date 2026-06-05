import React from 'react';
import { Metadata } from 'next';
import styles from '../page.module.css';
import RegexTester from '@/components/RegexTester';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Regex Checker & Syntax Validator Online',
  description:
    'Check your regular expressions for errors, find unclosed parentheses, parse AST structures, and validate engine compatibility with this free online checker.',
};

export default function RegexCheckerPage() {
  return (
    <div className={styles.container}>
      <div className={styles.hero}>
        <h1 className={styles.title}>Regex Syntax Checker</h1>
        <p className={styles.description}>
          Validate regular expression patterns instantly. Detect syntax warnings, find missing parentheses,
          and identify unsupported features in JavaScript, Python, or PCRE.
        </p>
      </div>

      <RegexTester
        initialPattern="^([a-zA-Z]+)@([a-zA-Z]+)(\.[a-zA-Z]{2,})?$"
        initialFlags="g"
        initialTestString="john@gmail.com\nsmith@yahoo\ninvalid-email"
      />

      <div className={styles.seoContent}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Validating Regex Syntax</h2>
          <p className={styles.text}>
            Unlike simple text search, writing a regular expression requires adhering to a strict mathematical syntax.
            If your pattern has a missing closing brace (e.g. <code>[a-z</code>) or double quantifiers (e.g. <code>a++</code>),
            the engine will fail to compile and throw a syntax exception.
          </p>
          <p className={styles.text}>
            Our Regex Checker provides an active linting engine that highlights invalid sections as you type.
            The visual breakdown tree lets you see if the tokens correspond to what you intended, which is especially useful
            when dealing with complex nested capture groups or lookarounds.
          </p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Common Regex Errors & Troubleshooting</h2>
          <ul className={styles.list}>
            <li className={styles.listItem}>
              <strong>Unclosed Groups:</strong> Forgetting a closing <code>)</code> or <code>]</code>. Our checker will underline the open symbol in red to show where the group began.
            </li>
            <li className={styles.listItem}>
              <strong>Dangling Quantifiers:</strong> Placing quantifiers like <code>+</code> or <code>*</code> at the very start of a group or line (e.g. <code>+abc</code>) raises an error, because there is no character before it to quantify.
            </li>
            <li className={styles.listItem}>
              <strong>Invalid Escape Sequences:</strong> Using backslashes before characters that don't need escaping in certain engines, or trailing backslashes at the end of the line (e.g. <code>abc\</code>).
            </li>
          </ul>
        </section>

        <section className={styles.section}>
          <div className={styles.interlinkContainer}>
            <h3 className={styles.interlinkTitle}>Check Out Our Regex Testers</h3>
            <p className={styles.text} style={{ fontSize: 14 }}>
              Need to evaluate standard input fields? Learn how with these quick links:
            </p>
            <div className={styles.interlinkGrid}>
              <Link href="/email-regex" className={styles.interlinkCard}>
                <span className={styles.interlinkName}>Email Address Regex</span>
                <span className={styles.interlinkDesc}>
                  Deep dive into validating email domains and RFC specifications.
                </span>
              </Link>
              <Link href="/regex-tester" className={styles.interlinkCard}>
                <span className={styles.interlinkName}>Live Regex Tester</span>
                <span className={styles.interlinkDesc}>
                  The general-purpose real-time editor workspace.
                </span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
