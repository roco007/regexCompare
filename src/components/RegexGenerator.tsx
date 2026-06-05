import React, { useState } from 'react';
import styles from './RegexGenerator.module.css';

interface PatternTemplate {
  id: string;
  name: string;
  pattern: string;
  flags: string;
  testString: string;
  description: string;
  badge: string;
}

const PATTERN_TEMPLATES: PatternTemplate[] = [
  {
    id: 'email',
    name: 'Email Address',
    pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',
    flags: 'gm',
    testString: 'hello@example.com\ninvalid-email@\ntest.user+label@domain.co.uk\nno-at-sign.com\nuser.name@sub.domain.org',
    description: 'Matches standard email addresses (RFC 5322). Supports subdomains, plus-addressing (+label), and top-level domains of length 2 or more.',
    badge: 'Validation',
  },
  {
    id: 'url',
    name: 'URL (Web Links)',
    pattern: '^(https?:\\/\\/)?(www\\.)?([a-zA-Z0-9-]+\\.)+[a-zA-Z]{2,}(\\/[a-zA-Z0-9\\-._~:/?#[\\]@!$&\'()*+,;=]*)?$',
    flags: 'gm',
    testString: 'https://google.com\nwww.example.org/path/to/resource?query=1&val=abc\nftp://invalid-protocol.com\njust-a-string\nhttp://localhost:3000/api',
    description: 'Validates web links (HTTP/HTTPS) with optional protocol, subdomain (www), domain extension (2+ characters), path, parameters, and fragments.',
    badge: 'Parsing',
  },
  {
    id: 'phone',
    name: 'Phone Number (US)',
    pattern: '^\\+?1?[-.\\s]?\\(?(\\d{3})\\)?[-.\\s]?(\\d{3})[-.\\s]?(\\d{4})$',
    flags: 'gm',
    testString: '+1-123-456-7890\n(123) 456-7890\n1234567890\n123-456\n+1 123.456.7890',
    description: 'Matches North American Phone numbers in various formats: optional +1 country code, area codes with or without parentheses, and dots, dashes, or spaces as separators.',
    badge: 'Validation',
  },
  {
    id: 'password',
    name: 'Strong Password',
    pattern: '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$',
    flags: 'gm',
    testString: 'Weakpass1\nStrongP@ss123\nlowercaseonly123!\ninvalid\nVery$trong999\nAdmin#123',
    description: 'Enforces password security: minimum 8 characters, at least one lowercase letter, one uppercase letter, one numeric digit, and one special symbol (@$!%*?&).',
    badge: 'Security',
  },
  {
    id: 'date',
    name: 'ISO Date (YYYY-MM-DD)',
    pattern: '^\\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01])$',
    flags: 'gm',
    testString: '2026-06-05\n2025-13-01\n2024-02-29\n06/05/2026\n2025-02-31\n1999-12-31',
    description: 'Validates calendar dates in ISO 8601 format (YYYY-MM-DD). Checks for valid months (01-12) and valid days (01-31), though it does not check for leap years or month-length logic.',
    badge: 'Date/Time',
  },
];

interface RegexGeneratorProps {
  onInsert: (pattern: string, flags: string, testString: string) => void;
}

export default function RegexGenerator({ onInsert }: RegexGeneratorProps) {
  const [activeTab, setActiveTab] = useState<string>('email');
  const [copied, setCopied] = useState<boolean>(false);

  const activeTemplate = PATTERN_TEMPLATES.find((t) => t.id === activeTab) || PATTERN_TEMPLATES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeTemplate.pattern);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
        Common Regex Generator
      </h3>
      
      <div className={styles.grid}>
        {PATTERN_TEMPLATES.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`${styles.tabButton} ${activeTab === t.id ? styles.tabButtonActive : ''}`}
          >
            {t.name}
          </button>
        ))}
      </div>

      <div className={styles.content}>
        <div className={styles.contentHeader}>
          <span className={styles.patternName}>{activeTemplate.name}</span>
          <span className={styles.badge}>{activeTemplate.badge}</span>
        </div>

        <div className={styles.codeBlock}>
          /{activeTemplate.pattern}/
        </div>

        <p className={styles.description}>{activeTemplate.description}</p>

        <div className={styles.actions}>
          <button
            onClick={() => onInsert(activeTemplate.pattern, activeTemplate.flags, activeTemplate.testString)}
            className={`${styles.actionButton} ${styles.primaryAction}`}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="15 3 21 3 21 9" />
              <polyline points="9 21 3 21 3 15" />
              <line x1="21" y1="3" x2="14" y2="10" />
              <line x1="3" y1="21" x2="10" y2="14" />
            </svg>
            Insert into Editor
          </button>
          <button
            onClick={handleCopy}
            className={`${styles.actionButton} ${styles.secondaryAction}`}
          >
            {copied ? (
              <>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ stroke: 'var(--accent-success)' }}
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Copied!
              </>
            ) : (
              <>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                Copy Pattern
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
