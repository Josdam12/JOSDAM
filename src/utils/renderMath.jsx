// src/utils/renderMathText.jsx
import { InlineMath, BlockMath } from "react-katex";
import "katex/dist/katex.min.css";

export function renderMathText(text) {
  if (!text) return null;

  // If it's fully wrapped in $$...$$ → block display
  if (
    (text.startsWith("$$") && text.endsWith("$$")) ||
    (/^\$.*\$$/.test(text.trim()) && text.trim().split(" ").length < 5)
  ) {
    return <BlockMath math={text.replace(/\$/g, "")} />;
  }

  // If it contains $...$ inline
  if (/\$.*?\$/.test(text)) {
    const parts = text.split(/(\$.*?\$)/g);
    return (
      <>
        {parts.map((part, i) =>
          part.startsWith("$") && part.endsWith("$") ? (
            <InlineMath key={i} math={part.replace(/\$/g, "")} />
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </>
    );
  }

  // Plain text
  return text;
}
