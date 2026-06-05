import React from 'react';
import { Metadata } from 'next';
import styles from '../page.module.css';
import RegexTester from '@/components/RegexTester';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Free Regex Generator Online (Build Custom Regex Patterns)',
  description:
    'Generate regular expressions instantly. Select from templates for emails, URLs, dates, phone numbers, and password security. Modify, copy, and test live.',
};

export default function RegexGeneratorPage() {
  return (
    <div className={styles.container}>
      <div className={styles.hero}>
        <h1 className={styles.title}>Regex Generator Tool</h1>
        <p className={styles.description}>
          Create and customize regular expression patterns from templates. Get pre-built expressions
          for form validation, search matching, and security filtering.
        </p>
      </div>

      <RegexTester
        initialPattern="^[A-Z][a-zA-Z0-9]{7,}$"
        initialFlags="g"
        initialTestString="Password123\nweak\nAdminSecret99\nshort"
        defaultTab="generator"
      />

      <div className={styles.seoContent}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Generating Common Regex Patterns</h2>
          <p className={styles.text}>
            Regular expressions are notoriously hard to read and write from scratch.
            Most developers use preset templates for common validation tasks, such as verifying email formats, phone numbers, or dates,
            and then customize them for their specific constraints.
          </p>
          <p className={styles.text}>
            Our Regex Generator offers pre-built modules for standard use cases.
            Select a template from the "Presets & Templates" tab, see the raw regex pattern, read the description of how it works,
            and click "Insert into Editor" to immediately load it into the tester and debug it.
          </p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Customizing Generated Patterns</h2>
          <p className={styles.text}>
            Once you have generated a pattern, you can easily customize it to your requirements:
          </p>
          <ul className={styles.list}>
            <li className={styles.listItem}>
              <strong>Adjust length constraints:</strong> Change occurrences quantifiers. For example, change <code>{'{8,}'}</code> (at least 8 characters) to <code>{'{12,20}'}</code> (between 12 and 20 characters).
            </li>
            <li className={styles.listItem}>
              <strong>Expand character sets:</strong> Modify bracket definitions. Add extra symbols to a set, like changing <code>[a-zA-Z]</code> to <code>[a-zA-Z0-9]</code> to permit numbers.
            </li>
            <li className={styles.listItem}>
              <strong>Add optional delimiters:</strong> Make character separators optional with the question mark (<code>?</code>). For example, change <code>-</code> to <code>-?</code>.
            </li>
          </ul>
        </section>

        <section className={styles.section}>
          <div className={styles.interlinkContainer}>
            <h3 className={styles.interlinkTitle}>Interactive Checkers & Examples</h3>
            <p className={styles.text} style={{ fontSize: 14 }}>
              Go directly to specialized guides with pre-built regex sandboxes:
            </p>
            <div className={styles.interlinkGrid}>
              <Link href="/email-regex" className={styles.interlinkCard}>
                <span className={styles.interlinkName}>Email Regex Validator</span>
                <span className={styles.interlinkDesc}>
                  Deep dive into validating RFC-compliant email domains.
                </span>
              </Link>
              <Link href="/url-regex" className={styles.interlinkCard}>
                <span className={styles.interlinkName}>URL Validator Regex</span>
                <span className={styles.interlinkDesc}>
                  Match protocols, domains, ports, and queries with URL-specific regex.
                </span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
