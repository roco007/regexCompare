import React from 'react';
import styles from './RegexDebugger.module.css';
import { RegexNode } from '@/utils/regexParser';

interface RegexDebuggerProps {
  ast: RegexNode[];
  hoverNode: RegexNode | null;
  onHoverNodeChange: (node: RegexNode | null) => void;
}

export default function RegexDebugger({
  ast,
  hoverNode,
  onHoverNodeChange,
}: RegexDebuggerProps) {
  
  // Checks if a node or any of its descendants matches the hovered node
  const isNodeActive = (node: RegexNode): boolean => {
    if (!hoverNode) return false;
    if (hoverNode.start === node.start && hoverNode.end === node.end && hoverNode.raw === node.raw) {
      return true;
    }
    // Optional check: if hoverNode is a child of this node, don't necessarily highlight parent, only exact match
    return false;
  };

  const renderNode = (node: RegexNode, index: number) => {
    const isActive = isNodeActive(node);
    const hasChildren = node.children && node.children.length > 0;

    return (
      <div key={`${node.type}-${node.start}-${index}`} style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
        <div
          className={`${styles.treeNode} ${isActive ? styles.treeNodeActive : ''}`}
          onMouseEnter={(e) => {
            e.stopPropagation();
            onHoverNodeChange(node);
          }}
          onMouseLeave={() => onHoverNodeChange(null)}
        >
          <div className={styles.nodeHeader}>
            <span className={`${styles.nodeBadge} ${styles[`badge-${node.type}`]}`}>
              {node.type.replace('-', ' ')}
            </span>
            <code className={styles.nodeRaw}>{node.raw}</code>
          </div>
          <p className={styles.nodeExplanation}>{node.explanation}</p>
          {node.error && (
            <p className={styles.nodeExplanation} style={{ color: 'var(--accent-error)', fontWeight: 500 }}>
              Error: {node.error}
            </p>
          )}
        </div>

        {hasChildren && (
          <div className={styles.childrenContainer}>
            {node.children!.map((child, childIdx) => renderNode(child, childIdx))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={styles.debuggerContainer}>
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
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
        Regex Explanation & Breakdown
      </h3>

      {ast.length === 0 ? (
        <div className={styles.emptyTree}>
          <span className={styles.emptyIcon}>🔍</span>
          <p>Type a valid regular expression pattern above to see its explanation breakdown.</p>
        </div>
      ) : (
        <div className={styles.treeRoot}>
          {ast.map((node, idx) => renderNode(node, idx))}
        </div>
      )}
    </div>
  );
}
