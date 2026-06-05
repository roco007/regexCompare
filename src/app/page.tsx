import React from 'react';
import styles from './page.module.css';
import RegexTester from '@/components/RegexTester';
import Link from 'next/link';

export default function Home() {
  return (
    <div className={styles.container}>
      {/* Hero Section */}
      <div className={styles.hero}>
        <h1 className={styles.title}>
          Free Regex Tester & Debugger Online
        </h1>
        <p className={styles.description}>
          A live regular expression debugger, tester, and generator for JavaScript, Python, and PCRE.
          Analyze syntax structures instantly, find match positions, and optimize performance client-side.
        </p>
      </div>

      {/* Main Interactive Tool Workspace */}
      <RegexTester />

      {/* Long-form SEO Content Section */}
      <div className={styles.seoContent}>
        {/* Section 1: What is Regex */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            What is a Regular Expression (Regex)?
          </h2>
          <p className={styles.text}>
            A <strong>Regular Expression</strong> (commonly abbreviated as <strong>regex</strong> or <strong>regexp</strong>) is a sequence of characters that forms a search pattern. It is widely used by developers to validate inputs, search within files, replace string formats, or parse logs.
          </p>
          <p className={styles.text}>
            Every programming language—including JavaScript, Python, Go, Rust, Java, and C#—supports regular expressions natively or through libraries. Because regex syntaxes differ slightly across engines, using an online regex checker that supports multiple dialects is essential for validation.
          </p>
        </section>

        {/* Section 2: How to Test Regex */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            How to Test and Debug Regex Online
          </h2>
          <p className={styles.text}>
            Testing regex patterns doesn't have to be a trial-and-error process. Follow these simple steps to analyze and validate your expressions:
          </p>
          <ol className={styles.list} style={{ listStyleType: 'decimal' }}>
            <li className={styles.listItem}>
              <strong>Input your pattern:</strong> Type your regular expression into the pattern editor. You don't need to type the surrounding slashes (<code>/</code>), just the pattern itself.
            </li>
            <li className={styles.listItem}>
              <strong>Toggle flags:</strong> Select flags like <code>g</code> (global search), <code>i</code> (case-insensitive), or <code>m</code> (multiline matching) to customize the engine behavior.
            </li>
            <li className={styles.listItem}>
              <strong>Provide a test string:</strong> Paste or write sample text in the test area. Matches will highlight instantly in real-time.
            </li>
            <li className={styles.listItem}>
              <strong>Examine the Explanation Tree:</strong> Look at the debugger panel to see a human-readable breakdown of every token (e.g., character classes, lookarounds, capture groups).
            </li>
            <li className={styles.listItem}>
              <strong>Save and share:</strong> Generate a shareable URL to share your work with colleagues or save it to your history.
            </li>
          </ol>
        </section>

        {/* Section 3: Cheat Sheet Table */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            Regex Cheat Sheet & Quick Reference
          </h2>
          <p className={styles.text}>
            Refer to this essential cheat sheet of common regular expression tokens and match syntax structures:
          </p>
          
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Description</th>
                  <th>Example Match</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><span className={styles.codeSpan}>{"."}</span></td>
                  <td>Any character except newline</td>
                  <td><code>a.c</code> matches <code>abc</code>, <code>adc</code></td>
                </tr>
                <tr>
                  <td><span className={styles.codeSpan}>{"\\d"}</span></td>
                  <td>Any digit (equivalent to <code>[0-9]</code>)</td>
                  <td><code>\d{3}</code> matches <code>123</code>, <code>905</code></td>
                </tr>
                <tr>
                  <td><span className={styles.codeSpan}>{"\\w"}</span></td>
                  <td>Word character (alphanumeric + underscore)</td>
                  <td><code>\w+</code> matches <code>hello_123</code></td>
                </tr>
                <tr>
                  <td><span className={styles.codeSpan}>{"\\s"}</span></td>
                  <td>Any whitespace character (space, tab, newline)</td>
                  <td><code>\s+</code> matches spaces and carriage returns</td>
                </tr>
                <tr>
                  <td><span className={styles.codeSpan}>{"^"}</span> / <span className={styles.codeSpan}>{"$"}</span></td>
                  <td>Start / End of string boundary anchors</td>
                  <td><code>^abc$</code> matches exactly <code>abc</code></td>
                </tr>
                <tr>
                  <td><span className={styles.codeSpan}>{"[a-z]"}</span></td>
                  <td>Character class range (lowercase letters)</td>
                  <td><code>[a-e]</code> matches <code>a</code>, <code>b</code>, <code>c</code>, <code>d</code>, <code>e</code></td>
                </tr>
                <tr>
                  <td><span className={styles.codeSpan}>{"[^0-9]"}</span></td>
                  <td>Negated class (matches anything NOT in brackets)</td>
                  <td><code>[^0-9]</code> matches <code>a</code>, <code>-</code>, <code>$</code></td>
                </tr>
                <tr>
                  <td><span className={styles.codeSpan}>{"*"}</span> / <span className={styles.codeSpan}>{"+"}</span> / <span className={styles.codeSpan}>{"?"}</span></td>
                  <td>Quantifiers: 0 or more / 1 or more / 0 or 1 (optional)</td>
                  <td><code>a*</code> matches <code>""</code>, <code>a</code>, <code>aa</code></td>
                </tr>
                <tr>
                  <td><span className={styles.codeSpan}>{"(abc)"}</span></td>
                  <td>Capturing group (groups tokens, captures matches)</td>
                  <td><code>(abc)+</code> matches <code>abcabc</code></td>
                </tr>
                <tr>
                  <td><span className={styles.codeSpan}>{"(?=...)"}</span></td>
                  <td>Positive lookahead (asserts what follows matches)</td>
                  <td><code>a(?=b)</code> matches <code>a</code> in <code>ab</code></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 4: Dynamic Programmatic Page Links */}
        <section className={styles.section}>
          <div className={styles.interlinkContainer}>
            <h3 className={styles.interlinkTitle}>Programmatic Checkers & Specific Use Cases</h3>
            <p className={styles.text} style={{ fontSize: 14 }}>
              Explore our target tools and detailed guides for specific pattern validation needs:
            </p>
            <div className={styles.interlinkGrid}>
              <Link href="/email-regex" className={styles.interlinkCard}>
                <span className={styles.interlinkName}>Email Regex Validator</span>
                <span className={styles.interlinkDesc}>
                  Learn how to construct RFC 5322 compliant regex patterns for email checking and avoid common matching pitfalls.
                </span>
              </Link>
              <Link href="/url-regex" className={styles.interlinkCard}>
                <span className={styles.interlinkName}>URL Validation Regex</span>
                <span className={styles.interlinkDesc}>
                  Match protocols, subdomains, domains, ports, paths, query strings, and hashes with URL-specific regex.
                </span>
              </Link>
              <Link href="/password-regex" className={styles.interlinkCard}>
                <span className={styles.interlinkName}>Password Strength Checker</span>
                <span className={styles.interlinkDesc}>
                  Use positive lookaheads to validate password complexity rules (uppercase, numbers, special characters).
                </span>
              </Link>
              <Link href="/regex-generator" className={styles.interlinkCard}>
                <span className={styles.interlinkName}>Regex Generator</span>
                <span className={styles.interlinkDesc}>
                  Quickly compile and generate expression templates with one-click insertion and code generation.
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* Section 5: FAQ Block */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            Frequently Asked Questions (FAQ)
          </h2>
          <div className={styles.faqGrid}>
            <div className={styles.faqItem}>
              <h3 className={styles.faqQuestion}>
                Does my test string data get sent to a server?
              </h3>
              <p className={styles.faqAnswer}>
                No. All regex matching, parsing, and timing happens entirely inside your web browser using client-side JavaScript Web Workers. Your data remains 100% private and never leaves your local machine.
              </p>
            </div>
            <div className={styles.faqItem}>
              <h3 className={styles.faqQuestion}>
                What is the difference between Javascript, Python, and PCRE regex?
              </h3>
              <p className={styles.faqAnswer}>
                While they share 90% of basic syntax, they differ on advanced features. For instance, Python uses <code>(?P&lt;name&gt;...)</code> for named capture groups, while JavaScript uses <code>(?&lt;name&gt;...)</code>. PCRE supports possessive quantifiers like <code>*+</code> and atomic grouping, which JS does not natively support. Our tool emulates these differences client-side to keep your code portable.
              </p>
            </div>
            <div className={styles.faqItem}>
              <h3 className={styles.faqQuestion}>
                What is Catastrophic Backtracking?
              </h3>
              <p className={styles.faqAnswer}>
                It is a performance issue that occurs when a regex engine faces an exponential number of matching paths on nested quantifiers (e.g. <code>(a+)+</code> against a long string ending in <code>b</code>). This freezes the thread. Our tool detects this and automatically terminates execution after 1000ms, preventing browser tabs from hanging.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
