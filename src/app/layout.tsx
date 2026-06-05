import type { Metadata } from 'next';
import { Outfit, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import styles from './layout.module.css';
import ThemeToggle from '@/components/ThemeToggle';
import Link from 'next/link';

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'Free Regex Tester & Debugger Online (Live Regular Expression Tool)',
  description:
    'Test, debug, and generate regular expressions online. Real-time syntax highlighting, visual AST explanation debugger, and common regex generators. 100% private and secure.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${jetbrainsMono.variable}`}
      data-theme="dark"
    >
      <head>
        {/* Anti-flash inline script to parse theme on render */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme') || 'dark';
                  document.documentElement.setAttribute('data-theme', theme);
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body>
        <div className={styles.wrapper}>
          {/* Header Section */}
          <header className={styles.header}>
            <div className={styles.headerContainer}>
              <Link href="/" className={styles.brand}>
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ stroke: 'url(#brandGrad)' }}
                >
                  <defs>
                    <linearGradient id="brandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="var(--accent-primary)" />
                      <stop offset="100%" stopColor="var(--accent-secondary)" />
                    </linearGradient>
                  </defs>
                  <polyline points="16 18 22 12 16 6" />
                  <polyline points="8 6 2 12 8 18" />
                  <line x1="12" y1="2" x2="12" y2="22" />
                </svg>
                RegexDev
              </Link>
              <nav className={styles.nav}>
                <Link href="/regex-tester" className={styles.navLink}>
                  Tester
                </Link>
                <Link href="/regex-checker" className={styles.navLink}>
                  Checker
                </Link>
                <Link href="/regex-generator" className={styles.navLink}>
                  Generator
                </Link>
                <Link href="/email-regex" className={styles.navLink}>
                  Email
                </Link>
                <Link href="/url-regex" className={styles.navLink}>
                  URL
                </Link>
                <Link href="/password-regex" className={styles.navLink}>
                  Password
                </Link>
                <ThemeToggle />
              </nav>
            </div>
          </header>

          {/* Main Content Area */}
          <main className={styles.main}>
            {/* Top Ad Banner Placement (Monetization Ready) */}
            <div className={styles.adBannerTop}>
              SPONSOR: Cloud Hosting for Developers • Scale your apps globally with zero configuration. [Ad Placement Zone]
            </div>
            {children}
          </main>

          {/* Footer Section */}
          <footer className={styles.footer}>
            <div className={styles.footerContainer}>
              <div className={styles.footerBrand}>
                <span className={styles.brand} style={{ fontSize: 18 }}>RegexDev</span>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  The ultimate web-based workspace for developer regular expressions. Test matches, debug parsing trees, and generate templates inside your browser.
                </p>
                <div className={styles.trustBadge}>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ color: 'var(--accent-success)', flexShrink: 0 }}
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <span>Your data never leaves your browser. All regex processing happens 100% locally on your machine.</span>
                </div>
              </div>

              {/* Sitemap Links Column 1 */}
              <div className={styles.footerCol}>
                <h4 className={styles.footerTitle}>Core Tools</h4>
                <ul className={styles.footerLinks}>
                  <li>
                    <Link href="/regex-tester" className={styles.footerLink}>
                      Regex Tester Online
                    </Link>
                  </li>
                  <li>
                    <Link href="/regex-checker" className={styles.footerLink}>
                      Regex Syntax Checker
                    </Link>
                  </li>
                  <li>
                    <Link href="/regex-generator" className={styles.footerLink}>
                      Regex Generator Tool
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Sitemap Links Column 2 */}
              <div className={styles.footerCol}>
                <h4 className={styles.footerTitle}>Common Patterns</h4>
                <ul className={styles.footerLinks}>
                  <li>
                    <Link href="/email-regex" className={styles.footerLink}>
                      Email Validation Regex
                    </Link>
                  </li>
                  <li>
                    <Link href="/url-regex" className={styles.footerLink}>
                      Web URL Parsing Regex
                    </Link>
                  </li>
                  <li>
                    <Link href="/password-regex" className={styles.footerLink}>
                      Password Strength Regex
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            {/* Copyright & Disclaimer */}
            <div className={styles.copyright}>
              © {new Date().getFullYear()} RegexDev. Free Open Source Tool. Designed for maximum developer performance.
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
