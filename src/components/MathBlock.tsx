import katex from 'katex';

interface MathBlockProps {
  latex: string;
  display?: boolean;
  className?: string;
}

export function MathBlock({ latex, display = false, className = '' }: MathBlockProps) {
  let html = '';
  try {
    html = katex.renderToString(latex, {
      displayMode: display,
      throwOnError: false,
      strict: 'ignore',
    });
  } catch {
    return (
      <code className={`font-mono text-sky-300 text-sm ${className}`}>
        {latex}
      </code>
    );
  }

  if (display) {
    return (
      <div
        className={`overflow-x-auto ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
