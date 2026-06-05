import React, { useRef, useEffect, useState } from 'react';
import styles from './MatchHighlighter.module.css';
import { MatchInfo } from '@/utils/regexMatcher';

interface MatchHighlighterProps {
  testString: string;
  matches: MatchInfo[];
  activeMatchIndex: number | null;
  onChange: (val: string) => void;
  placeholder?: string;
}

export default function MatchHighlighter({
  testString,
  matches,
  activeMatchIndex,
  onChange,
  placeholder = 'Enter test string here...',
}: MatchHighlighterProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const [supportsHighlight, setSupportsHighlight] = useState<boolean>(false);
  const [fallbackHtml, setFallbackHtml] = useState<string>('');

  // 1. Detect support for CSS Custom Highlight API & Inject styles dynamically
  useEffect(() => {
    const isSupported = typeof window !== 'undefined' &&
        typeof CSS !== 'undefined' &&
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        typeof CSS.highlights !== 'undefined';
        
    setSupportsHighlight(isSupported);

    if (isSupported) {
      const styleEl = document.createElement('style');
      styleEl.id = 'regexdev-highlight-styles';
      styleEl.textContent = `
        ::highlight(match-0) {
          background-color: var(--match-0);
          text-decoration: underline wavy var(--match-border-0) 1.5px;
          text-underline-offset: 3px;
        }
        ::highlight(match-1) {
          background-color: var(--match-1);
          text-decoration: underline wavy var(--match-border-1) 1.5px;
          text-underline-offset: 3px;
        }
        ::highlight(match-2) {
          background-color: var(--match-2);
          text-decoration: underline wavy var(--match-border-2) 1.5px;
          text-underline-offset: 3px;
        }
        ::highlight(match-3) {
          background-color: var(--match-3);
          text-decoration: underline wavy var(--match-border-3) 1.5px;
          text-underline-offset: 3px;
        }
        ::highlight(match-active) {
          background-color: rgba(99, 102, 241, 0.4);
          outline: 1.5px solid var(--accent-primary);
        }
      `;
      document.head.appendChild(styleEl);
      return () => {
        const el = document.getElementById('regexdev-highlight-styles');
        if (el) document.head.removeChild(el);
      };
    }
  }, []);

  // 2. Sync scrolling between Textarea and Backdrop
  const handleScroll = () => {
    const textarea = textareaRef.current;
    const backdrop = backdropRef.current;
    if (textarea && backdrop) {
      backdrop.scrollTop = textarea.scrollTop;
      backdrop.scrollLeft = textarea.scrollLeft;
    }
  };

  // 3. Highlight matches
  useEffect(() => {
    const textarea = textareaRef.current;
    const backdrop = backdropRef.current;
    if (!textarea || !backdrop || testString.length === 0) {
      if (backdrop) backdrop.innerHTML = escapeHtml(testString);
      return;
    }

    if (supportsHighlight) {
      // Clean up previous highlights
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      CSS.highlights.clear();

      if (matches.length === 0) return;

      // Find the text node inside backdrop (ensure backdrop contains just the plain text)
      // We set textContent to make sure it's a single clean text node
      backdrop.textContent = testString;
      const textNode = backdrop.firstChild;

      if (textNode && textNode.nodeType === Node.TEXT_NODE) {
        try {
          const matchRanges: Range[][] = [[], [], [], []];
          const activeRanges: Range[] = [];

          matches.forEach((match, idx) => {
            if (match.index + match.length > testString.length) return; // Out of bounds safety
            
            const range = new Range();
            range.setStart(textNode, match.index);
            range.setEnd(textNode, match.index + match.length);

            if (idx === activeMatchIndex) {
              activeRanges.push(range);
            } else {
              const groupIndex = idx % 4;
              matchRanges[groupIndex].push(range);
            }
          });

          // Register Highlight objects in Registry
          for (let i = 0; i < 4; i++) {
            if (matchRanges[i].length > 0) {
              // eslint-disable-next-line @typescript-eslint/ban-ts-comment
              // @ts-ignore
              const highlight = new Highlight(...matchRanges[i]);
              // eslint-disable-next-line @typescript-eslint/ban-ts-comment
              // @ts-ignore
              CSS.highlights.set(`match-${i}`, highlight);
            }
          }

          if (activeRanges.length > 0) {
            // eslint-disable-next-line @typescript-eslint/ban-ts-comment
            // @ts-ignore
            const activeHighlight = new Highlight(...activeRanges);
            // eslint-disable-next-line @typescript-eslint/ban-ts-comment
            // @ts-ignore
            CSS.highlights.set('match-active', activeHighlight);
          }
        } catch (e) {
          console.error('Highlight API error, falling back to HTML wrap:', e);
          renderFallbackHtml();
        }
      }
    } else {
      renderFallbackHtml();
    }
  }, [testString, matches, activeMatchIndex, supportsHighlight]);

  // Safe HTML Escaper to avoid XSS
  function escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Render fallback wrapped spans inside backdrop
  function renderFallbackHtml() {
    if (matches.length === 0) {
      setFallbackHtml(escapeHtml(testString));
      return;
    }

    // Sort matches by index to render sequentially
    const sortedMatches = [...matches]
      .map((m, i) => ({ ...m, originalIndex: i }))
      .sort((a, b) => a.index - b.index);

    let html = '';
    let lastIndex = 0;

    for (const match of sortedMatches) {
      // Ignore overlapping or out-of-bounds matches for safety
      if (match.index < lastIndex) continue;
      if (match.index > testString.length) break;

      // Add leading plain text
      html += escapeHtml(testString.substring(lastIndex, match.index));

      // Add highlighted match span
      const isAct = match.originalIndex === activeMatchIndex;
      const classGroup = match.originalIndex % 4;
      const highlightClass = isAct
        ? styles.fallbackMarkActive
        : styles[`fallbackMark${classGroup}`];

      html += `<span class="${styles.fallbackMark} ${highlightClass}">${escapeHtml(match.text)}</span>`;
      lastIndex = match.index + match.length;
    }

    // Add trailing plain text
    if (lastIndex < testString.length) {
      html += escapeHtml(testString.substring(lastIndex));
    }

    // For textarea line-wrapping synchronization with trailing newlines,
    // we append a break character or space if the text ends in a newline
    if (testString.endsWith('\n')) {
      html += '\n ';
    }

    setFallbackHtml(html);
  }

  // Auto-scroll the active match into view when activeMatchIndex changes
  useEffect(() => {
    if (activeMatchIndex !== null && matches[activeMatchIndex] && textareaRef.current) {
      const activeMatch = matches[activeMatchIndex];
      const textBeforeMatch = testString.substring(0, activeMatch.index);
      
      // Rough estimation of match position for scrolling
      // (Since textarea has fixed font height/width, we can approximate the scroll offset)
      const linesBefore = textBeforeMatch.split('\n').length - 1;
      const textarea = textareaRef.current;
      const lineHeight = parseFloat(window.getComputedStyle(textarea).lineHeight || '22.4');
      
      const targetScrollTop = linesBefore * lineHeight - textarea.clientHeight / 2;
      
      textarea.scrollTo({
        top: Math.max(0, targetScrollTop),
        behavior: 'smooth'
      });
    }
  }, [activeMatchIndex]);

  return (
    <div className={styles.container}>
      <div className={styles.editorWrapper}>
        {supportsHighlight ? (
          <div
            ref={backdropRef}
            className={styles.backdrop}
            aria-hidden="true"
          >
            {testString}
          </div>
        ) : (
          <div
            ref={backdropRef}
            className={styles.backdrop}
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: fallbackHtml }}
          />
        )}
        <textarea
          ref={textareaRef}
          className={styles.textarea}
          value={testString}
          onChange={(e) => onChange(e.target.value)}
          onScroll={handleScroll}
          placeholder={placeholder}
          spellCheck="false"
          id="test-string-input"
        />
      </div>
      <div className={styles.statsBar}>
        <div className={styles.statsLeft}>
          <span>Length: {testString.length} chars</span>
          <span>Lines: {testString.split('\n').length}</span>
        </div>
        <div className={styles.statsRight}>
          {matches.length} {matches.length === 1 ? 'match' : 'matches'} found
        </div>
      </div>
    </div>
  );
}
