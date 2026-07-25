import React from 'react';

/**
 * Parses a single line of text for inline markdown:
 * **bold**, *italic* / _italic_, `inline code`
 * and returns an array of React nodes.
 */
function parseInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Matches **bold**, *italic*, _italic_, `code` — in that priority order
  const pattern = /(\*\*[^*]+\*\*)|(\*[^*]+\*)|(_[^_]+_)|(`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (token.startsWith('**')) {
      nodes.push(
        <strong key={key} className="font-semibold">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') || token.startsWith('_')) {
      nodes.push(
        <em key={key} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="px-1.5 py-0.5 rounded-md bg-black/10 dark:bg-white/10 font-mono text-[0.9em]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

interface MarkdownTextProps {
  text: string;
}

/**
 * Renders chat message text with basic markdown styling:
 * bold, italic, inline code, bullet lists and simple headings.
 * Falls back gracefully to plain text if no markdown is present.
 */
export const MarkdownText: React.FC<MarkdownTextProps> = ({ text }) => {
  const lines = text.split('\n');

  return (
    <>
      {lines.map((line, i) => {
        const key = `line-${i}`;
        const trimmed = line.trim();

        // Headings: ### Heading
        const headingMatch = /^(#{1,3})\s+(.*)$/.exec(trimmed);
        if (headingMatch) {
          const level = headingMatch[1].length;
          const content = parseInline(headingMatch[2], key);
          const headingClass =
            level === 1
              ? 'text-base font-bold mt-2 mb-1'
              : level === 2
              ? 'text-sm font-bold mt-2 mb-1'
              : 'text-sm font-semibold mt-1.5 mb-1';
          return (
            <div key={key} className={headingClass}>
              {content}
            </div>
          );
        }

        // Bullet list items: "- item" or "* item"
        const bulletMatch = /^[-*]\s+(.*)$/.exec(trimmed);
        if (bulletMatch) {
          return (
            <div key={key} className="flex gap-2 pl-1">
              <span className="shrink-0">•</span>
              <span>{parseInline(bulletMatch[1], key)}</span>
            </div>
          );
        }

        // Numbered list items: "1. item"
        const numberedMatch = /^(\d+)\.\s+(.*)$/.exec(trimmed);
        if (numberedMatch) {
          return (
            <div key={key} className="flex gap-2 pl-1">
              <span className="shrink-0 font-medium">{numberedMatch[1]}.</span>
              <span>{parseInline(numberedMatch[2], key)}</span>
            </div>
          );
        }

        if (trimmed.length === 0) {
          return <div key={key} className="h-2" />;
        }

        return <div key={key}>{parseInline(line, key)}</div>;
      })}
    </>
  );
};
