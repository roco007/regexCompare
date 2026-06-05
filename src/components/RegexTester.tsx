'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import styles from './RegexTester.module.css';
import MatchHighlighter from './MatchHighlighter';
import RegexDebugger from './RegexDebugger';
import RegexGenerator from './RegexGenerator';
import { parseRegex, RegexNode, ParseResult } from '@/utils/regexParser';
import { runRegexMatch, MatchInfo, MatchResult } from '@/utils/regexMatcher';

interface HistoryEntry {
  pattern: string;
  flags: string;
  testString: string;
  engine: 'javascript' | 'python' | 'pcre';
  timestamp: number;
}

interface RegexTesterProps {
  initialPattern?: string;
  initialFlags?: string;
  initialEngine?: 'javascript' | 'python' | 'pcre';
  initialTestString?: string;
  defaultTab?: 'debugger' | 'generator';
}

export default function RegexTester({
  initialPattern = '',
  initialFlags = 'g',
  initialEngine = 'javascript',
  initialTestString = '',
  defaultTab = 'debugger',
}: RegexTesterProps) {
  const [pattern, setPattern] = useState<string>(initialPattern);
  const [flags, setFlags] = useState<string>(initialFlags);
  const [engine, setEngine] = useState<'javascript' | 'python' | 'pcre'>(initialEngine);
  const [testString, setTestString] = useState<string>(initialTestString);
  
  const [matches, setMatches] = useState<MatchInfo[]>([]);
  const [activeMatchIndex, setActiveMatchIndex] = useState<number | null>(null);
  const [executionTime, setExecutionTime] = useState<number>(0);
  const [matchError, setMatchError] = useState<string | null>(null);
  
  const [parseResult, setParseResult] = useState<ParseResult>({ ast: [], error: null, isValid: true });
  const [hoverNode, setHoverNode] = useState<RegexNode | null>(null);
  const [activeTab, setActiveTab] = useState<'debugger' | 'generator'>(defaultTab);
  
  const [showToast, setShowToast] = useState<boolean>(false);
  const [showHistory, setShowHistory] = useState<boolean>(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const patternTextareaRef = useRef<HTMLTextAreaElement>(null);
  const patternBackdropRef = useRef<HTMLDivElement>(null);

  // 1. Load initial state from URL query parameters (Client-side only)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlPattern = params.get('p');
      const urlFlags = params.get('f');
      const urlEngine = params.get('e');
      const urlText = params.get('t');

      if (urlPattern !== null) setPattern(urlPattern);
      if (urlFlags !== null) setFlags(urlFlags);
      if (urlEngine === 'javascript' || urlEngine === 'python' || urlEngine === 'pcre') {
        setEngine(urlEngine);
      }
      if (urlText !== null) setTestString(urlText);

      // Load history from LocalStorage
      const savedHistory = localStorage.getItem('regexdev_history');
      if (savedHistory) {
        try {
          setHistory(JSON.parse(savedHistory));
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, []);

  // 2. Perform Real-time Parsing & Matching
  useEffect(() => {
    // Parse regex pattern to generate AST & find syntax errors
    const parsed = parseRegex(pattern);
    setParseResult(parsed);

    if (parsed.error) {
      setMatchError(parsed.error);
      setMatches([]);
      setExecutionTime(0);
      return;
    }

    // Run matching on test string inside background Web Worker
    runRegexMatch(pattern, flags, testString, engine, (result: MatchResult) => {
      if (result.success) {
        setMatches(result.matches);
        setExecutionTime(result.executionTime);
        setMatchError(null);
      } else {
        setMatches([]);
        setExecutionTime(0);
        setMatchError(result.error);
      }
      setActiveMatchIndex(null); // Reset active match selection
    });
  }, [pattern, flags, testString, engine]);

  // Sync horizontal scrolling for pattern input
  const handlePatternScroll = () => {
    const textarea = patternTextareaRef.current;
    const backdrop = patternBackdropRef.current;
    if (textarea && backdrop) {
      backdrop.scrollLeft = textarea.scrollLeft;
    }
  };

  // Sync scroll position on value changes
  useEffect(() => {
    handlePatternScroll();
  }, [pattern]);

  // Toggle flags
  const toggleFlag = (flag: string) => {
    if (flags.includes(flag)) {
      setFlags(flags.replace(flag, ''));
    } else {
      setFlags(flags + flag);
    }
  };

  // Generate shareable URL
  const handleShare = () => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams();
      params.set('p', pattern);
      params.set('f', flags);
      params.set('e', engine);
      params.set('t', testString);
      
      const newUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
      navigator.clipboard.writeText(newUrl);
      
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2500);

      // Save to history
      saveToHistory();
    }
  };

  const saveToHistory = () => {
    if (!pattern) return;
    const newEntry: HistoryEntry = {
      pattern,
      flags,
      testString,
      engine,
      timestamp: Date.now(),
    };
    
    // Filter out duplicates and limit to 10 entries
    const updatedHistory = [
      newEntry,
      ...history.filter(h => h.pattern !== pattern || h.engine !== engine)
    ].slice(0, 10);
    
    setHistory(updatedHistory);
    localStorage.setItem('regexdev_history', JSON.stringify(updatedHistory));
  };

  const loadHistoryItem = (item: HistoryEntry) => {
    setPattern(item.pattern);
    setFlags(item.flags);
    setEngine(item.engine);
    setTestString(item.testString);
    setShowHistory(false);
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('regexdev_history');
  };

  const handleDownload = () => {
    const dataStr = JSON.stringify({
      pattern,
      flags,
      engine,
      testString,
      matchCount: matches.length,
      matches: matches.map((m, i) => ({
        index: i + 1,
        text: m.text,
        start: m.index,
        end: m.index + m.length,
        groups: m.groups,
      })),
    }, null, 2);
    
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `regex_matches_${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleInsertGenerator = (p: string, f: string, t: string) => {
    setPattern(p);
    setFlags(f);
    setTestString(t);
    setActiveTab('debugger'); // Switch back to debugger to see explanation
  };

  // Helper function to render syntax highlighted regex in backdrop
  const highlightRegexText = (nodes: RegexNode[]): React.ReactNode => {
    if (nodes.length === 0) return pattern;

    const renderNode = (node: RegexNode, index: number): React.ReactNode => {
      const isHovered = hoverNode && hoverNode.start === node.start && hoverNode.end === node.end && hoverNode.raw === node.raw;
      const hoverClass = isHovered ? 'hover-active' : '';

      if (node.type === 'group' || node.type === 'lookaround') {
        const raw = node.raw;
        let openLen = 1;
        if (node.type === 'lookaround') {
          if (node.lookaroundType?.includes('behind')) openLen = 4;
          else openLen = 3;
        } else {
          if (node.groupType === 'non-capturing') openLen = 3;
          else if (node.groupType === 'named') openLen = 3 + (node.groupName?.length ?? 0) + 1;
        }

        const openRaw = raw.substring(0, openLen);
        const closeRaw = raw.substring(raw.length - 1);
        
        return (
          <span key={`${node.start}-${index}`} style={{ borderBottom: isHovered ? '2px solid var(--accent-primary)' : 'none' }}>
            <span className="tok-group" style={{ opacity: 0.8 }}>{openRaw}</span>
            {node.children ? node.children.map((c, i) => renderNode(c, i)) : null}
            <span className="tok-group" style={{ opacity: 0.8 }}>{closeRaw}</span>
          </span>
        );
      }

      if (node.type === 'char-class') {
        const raw = node.raw;
        const openRaw = raw.startsWith('[^') ? '[^' : '[';
        const closeRaw = ']';
        return (
          <span key={`${node.start}-${index}`} style={{ borderBottom: isHovered ? '2px solid var(--accent-primary)' : 'none' }}>
            <span className="tok-charclass" style={{ opacity: 0.8 }}>{openRaw}</span>
            {node.children ? node.children.map((c, i) => renderNode(c, i)) : null}
            <span className="tok-charclass" style={{ opacity: 0.8 }}>{closeRaw}</span>
          </span>
        );
      }

      if (node.type === 'quantifier') {
        return (
          <span key={`${node.start}-${index}`}>
            {node.children ? node.children.map((c, i) => renderNode(c, i)) : null}
            <span className="tok-quant">{node.quantifier?.raw}</span>
          </span>
        );
      }

      return (
        <span
          key={`${node.start}-${index}`}
          className={`tok-${node.type} ${hoverClass}`}
          style={{ borderBottom: isHovered ? '2px solid var(--accent-primary)' : 'none' }}
        >
          {node.raw}
        </span>
      );
    };

    return nodes.map((n, i) => renderNode(n, i));
  };

  return (
    <Suspense fallback={<div>Loading editor...</div>}>
      <div className={styles.mainLayout}>
        {/* Left Hand Column: The Input & Matching Engine */}
        <div className={styles.panelCard} style={{ flex: 1 }}>
          {/* Regex Pattern Input Area */}
          <div className={styles.patternSection}>
            <div className={styles.patternLabel}>
              <span>REGULAR EXPRESSION</span>
              <span className={styles.engineBadge}>{engine.toUpperCase()} REGEX</span>
            </div>

            <div className={styles.regexInputWrapper}>
              <span className={styles.slash}>/</span>
              <div className={styles.editorContainer}>
                <div
                  ref={patternBackdropRef}
                  className={styles.regexBackdrop}
                  aria-hidden="true"
                >
                  {highlightRegexText(parseResult.ast)}
                </div>
                <textarea
                  ref={patternTextareaRef}
                  className={styles.regexTextarea}
                  value={pattern}
                  onChange={(e) => setPattern(e.target.value.replace(/\n/g, ''))}
                  onScroll={handlePatternScroll}
                  placeholder="Enter pattern here..."
                  spellCheck="false"
                  rows={1}
                  id="regex-pattern-input"
                />
              </div>
              <span className={styles.slash}>/</span>

              {/* Flags Selector */}
              <div className={styles.flagsContainer}>
                {['g', 'i', 'm', 's'].map((flag) => (
                  <button
                    key={flag}
                    type="button"
                    onClick={() => toggleFlag(flag)}
                    className={`${styles.flagButton} ${flags.includes(flag) ? styles.flagButtonActive : ''}`}
                    title={`Toggle flag: ${flag === 'g' ? 'g (global)' : flag === 'i' ? 'i (case-insensitive)' : flag === 'm' ? 'm (multiline)' : 's (dotall)'}`}
                  >
                    {flag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Syntax Error Banner */}
          {matchError && (
            <div className={styles.errorBanner}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{matchError}</span>
            </div>
          )}

          {/* Controls and Actions Bar */}
          <div className={styles.controlsRow}>
            {/* Engine Select dropdown */}
            <div>
              <select
                value={engine}
                onChange={(e) => setEngine(e.target.value as any)}
                className={styles.engineSelect}
                id="regex-engine-select"
              >
                <option value="javascript">JavaScript Engine</option>
                <option value="python">Python Engine (Emulated)</option>
                <option value="pcre">PCRE Engine (Emulated)</option>
              </select>
            </div>

            {/* Quick action buttons */}
            <div className={styles.quickActions}>
              <button onClick={handleShare} className={styles.iconBtn} title="Copy shareable link" id="btn-share">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                  <polyline points="16 6 12 2 8 6" />
                  <line x1="12" y1="2" x2="12" y2="15" />
                </svg>
                Share Link
              </button>
              <button onClick={() => setShowHistory(true)} className={styles.iconBtn} title="Saved configurations" id="btn-history">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                History
              </button>
              {matches.length > 0 && (
                <button onClick={handleDownload} className={styles.iconBtn} title="Download matches JSON" id="btn-download">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  Export
                </button>
              )}
            </div>
          </div>

          {/* Test String Match Highlighter */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label htmlFor="test-string-input" style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>
              TEST STRING
            </label>
            <MatchHighlighter
              testString={testString}
              matches={matches}
              activeMatchIndex={activeMatchIndex}
              onChange={setTestString}
            />
          </div>

          {/* Matches Output List / Analytics */}
          <div className={styles.resultsSection}>
            <div className={styles.resultsHeader}>
              <span>MATCHES</span>
              {matches.length > 0 && (
                <span className={styles.perfMeter}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 14 14" />
                  </svg>
                  Executed in {executionTime < 0.01 ? '< 0.01' : executionTime.toFixed(3)} ms
                </span>
              )}
            </div>

            <div className={styles.matchesList}>
              {matches.length === 0 ? (
                <div className={styles.emptyMatches}>
                  No matches found. Check your pattern or flags.
                </div>
              ) : (
                matches.map((match, idx) => (
                  <div
                    key={`match-${idx}`}
                    className={`${styles.matchRow} ${idx === activeMatchIndex ? styles.matchRowActive : ''}`}
                    onClick={() => setActiveMatchIndex(idx)}
                  >
                    <div className={styles.matchLeft}>
                      <span className={styles.matchIndex}>#{idx + 1}</span>
                      <span className={styles.matchText}>{match.text || '(empty match)'}</span>
                    </div>
                    <span className={styles.matchPos}>
                      pos: {match.index} - {match.index + match.length}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Hand Column: Explanation Debugger & Code Generators */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Navigation tabs */}
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => setActiveTab('debugger')}
              className={`${styles.tabButton} ${activeTab === 'debugger' ? styles.tabButtonActive : ''}`}
              style={{ flex: 1, padding: 12, fontSize: 14, borderRadius: 'var(--card-radius)' }}
            >
              Regex Debugger
            </button>
            <button
              onClick={() => setActiveTab('generator')}
              className={`${styles.tabButton} ${activeTab === 'generator' ? styles.tabButtonActive : ''}`}
              style={{ flex: 1, padding: 12, fontSize: 14, borderRadius: 'var(--card-radius)' }}
            >
              Presets & Templates
            </button>
          </div>

          {activeTab === 'debugger' ? (
            <RegexDebugger
              ast={parseResult.ast}
              hoverNode={hoverNode}
              onHoverNodeChange={setHoverNode}
            />
          ) : (
            <RegexGenerator onInsert={handleInsertGenerator} />
          )}
        </div>

        {/* Toast Notification */}
        {showToast && (
          <div className={styles.toast}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            Link copied to clipboard!
          </div>
        )}

        {/* History Modal */}
        {showHistory && (
          <div className={styles.modalOverlay} onClick={() => setShowHistory(false)}>
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <h3 className={styles.modalTitle}>Saved Configurations</h3>
                <button className={styles.closeBtn} onClick={() => setShowHistory(false)}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              {history.length === 0 ? (
                <div className={styles.emptyMatches} style={{ height: 120 }}>
                  No saved history yet. Click "Share Link" to save patterns.
                </div>
              ) : (
                <>
                  <div className={styles.historyList}>
                    {history.map((h, i) => (
                      <div
                        key={`hist-${i}`}
                        className={styles.historyItem}
                        onClick={() => loadHistoryItem(h)}
                      >
                        <span className={styles.historyPattern}>
                          /{h.pattern}/{h.flags}
                        </span>
                        <div className={styles.historyFooter}>
                          <span>Engine: {h.engine}</span>
                          <span>{new Date(h.timestamp).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={clearHistory}
                    className={`${styles.tabButton} ${styles.tabButtonActive}`}
                    style={{ backgroundColor: 'var(--accent-error)', borderColor: 'var(--accent-error)' }}
                  >
                    Clear History
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </Suspense>
  );
}
