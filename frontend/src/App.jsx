import { useState } from "react";

function parseAnalysis(text) {
  const patterns = [
    { key: "score", regex: /overall score[:\s]+(\d+)\/100/i, title: "Overall Score", icon: "🎯" },
    { key: "strengths", regex: /top 3 strengths[:\s]*\n*([\s\S]*?)(?=\n*(?:top 3 areas|areas for improvement|missing keywords|top role matches|one-paragraph|$))/i, title: "Top 3 Strengths", icon: "💪" },
    { key: "improvements", regex: /(?:top 3 )?areas for improvement[:\s]*\n*([\s\S]*?)(?=\n*(?:missing keywords|top role matches|one-paragraph|$))/i, title: "Areas for Improvement", icon: "📈" },
    { key: "keywords", regex: /(?:missing keywords|top role matches)[:\s]*\n*([\s\S]*?)(?=\n*(?:one-paragraph|$))/i, title: "Top Role Matches", icon: "🔑" },
    { key: "summary", regex: /one-paragraph summary[:\s]*\n*([\s\S]*?)$/i, title: "Summary", icon: "📝" },
  ];
  const sections = [];
  for (const p of patterns) {
    const match = text.match(p.regex);
    if (match) {
      let content = match[1]?.trim() || match[0];
      sections.push({ title: p.title, icon: p.icon, content: content });
    }
  }
  return sections.length > 0 ? sections : [{ title: "Analysis", icon: "📄", content: text }];
}

function ScoreCard({ content }) {
  const score = parseInt(content.match(/\d+/)?.[0]);
  const color = score >= 80 ? "#16a34a" : score >= 60 ? "#d97706" : "#dc2626";
  const bg = score >= 80 ? "#f0fdf4" : score >= 60 ? "#fffbeb" : "#fef2f2";
  const pct = (score / 100) * 283;
  return (
    <div style={{ textAlign: "center", padding: "30px 0 20px" }}>
      <svg width="140" height="140" viewBox="0 0 100 100" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="50" cy="50" r="45" fill="none" stroke="#e2e8f0" strokeWidth="8" />
        <circle cx="50" cy="50" r="45" fill="none" stroke={color} strokeWidth="8"
          strokeDasharray={`${pct} 283`} strokeLinecap="round" />
      </svg>
      <div style={{ marginTop: -105, paddingBottom: 60 }}>
        <div style={{ fontSize: 40, fontWeight: 800, color }}>{score}</div>
        <div style={{ fontSize: 13, color: "#94a3b8", fontWeight: 500 }}>out of 100</div>
      </div>
      <div style={{
        display: "inline-block",
        backgroundColor: bg,
        color,
        borderRadius: 20,
        padding: "6px 20px",
        fontSize: 14,
        fontWeight: 600,
        marginTop: 8,
      }}>
        {score >= 80 ? "Excellent" : score >= 60 ? "Good" : "Needs Work"}
      </div>
    </div>
  );
}

function TextCard({ content }) {
  const lines = content
    .split("\n")
    .map(l => l.replace(/^[-\d]+\.\s?\*?\*?/, "").replace(/\*\*/g, "").trim())
    .filter(l => l.length > 2);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {lines.map((line, i) => (
        <div key={i} style={{
          display: "flex",
          alignItems: "flex-start",
          gap: 10,
          backgroundColor: "#f8fafc",
          borderRadius: 10,
          padding: "10px 14px",
          lineHeight: 1.7,
          color: "#374151",
          fontSize: 15,
        }}>
          <span style={{ color: "#2563eb", marginTop: 2, flexShrink: 0 }}>▸</span>
          {line}
        </div>
      ))}
    </div>
  );
}

const cardAccents = {
  "Overall Score": "linear-gradient(135deg, #667eea, #764ba2)",
  "Top 3 Strengths": "linear-gradient(135deg, #11998e, #38ef7d)",
  "Areas for Improvement": "linear-gradient(135deg, #f7971e, #ffd200)",
  "Top Role Matches": "linear-gradient(135deg, #ee0979, #ff6a00)",
  "Summary": "linear-gradient(135deg, #2193b0, #6dd5ed)",
  "Analysis": "linear-gradient(135deg, #834d9b, #d04ed6)",
};

export default function App() {
  const [file, setFile] = useState(null);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  const handleSubmit = async () => {
    if (!file) return;
    setLoading(true);
    setError("");
    setSections([]);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch("https://ai-resume-analyzer-production-eebb.up.railway.app/analyze", { method: "POST", body: formData });      const data = await res.json();
      setSections(parseAnalysis(data.analysis));
    } catch {
      setError("Something went wrong. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0f0c29, #302b63, #24243e)",
      padding: "48px 20px 80px",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    }}>
      <div style={{ maxWidth: 740, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <h1 style={{
            fontSize: 42,
            fontWeight: 800,
            background: "linear-gradient(90deg, #a78bfa, #60a5fa, #34d399)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            margin: 0,
            letterSpacing: -1,
            lineHeight: 1.2,
          }}>
            AI Resume Analyzer
          </h1>
          <p style={{ color: "#94a3b8", marginTop: 10, fontSize: 16 }}>
            Upload your resume and get instant AI-powered feedback
          </p>
        </div>

        {/* Upload Card */}
        <div style={{
          background: "rgba(255,255,255,0.06)",
          backdropFilter: "blur(12px)",
          borderRadius: 20,
          padding: 32,
          border: "1px solid rgba(255,255,255,0.12)",
          marginBottom: 28,
        }}>
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); setFile(e.dataTransfer.files[0]); }}
            style={{
              border: `2px dashed ${dragging ? "#818cf8" : "rgba(255,255,255,0.2)"}`,
              borderRadius: 14,
              padding: "36px 20px",
              textAlign: "center",
              background: dragging ? "rgba(129,140,248,0.1)" : "rgba(255,255,255,0.03)",
              marginBottom: 20,
              transition: "all 0.2s",
              cursor: "pointer",
            }}
          >
            <div style={{ fontSize: 44, marginBottom: 10 }}>📄</div>
            <p style={{ color: "#cbd5e1", marginBottom: 14, fontSize: 15 }}>
              Drag & drop your resume here, or
            </p>
            <label style={{
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              color: "white",
              padding: "10px 24px",
              borderRadius: 10,
              cursor: "pointer",
              fontSize: 14,
              fontWeight: 600,
              boxShadow: "0 4px 15px rgba(99,102,241,0.4)",
            }}>
              Browse File
              <input type="file" accept=".pdf" style={{ display: "none" }}
                onChange={(e) => setFile(e.target.files[0])} />
            </label>
            {file && (
              <p style={{ marginTop: 14, color: "#34d399", fontWeight: 600, fontSize: 14 }}>
                ✓ {file.name}
              </p>
            )}
          </div>

          <button
            onClick={handleSubmit}
            disabled={!file || loading}
            style={{
              width: "100%",
              background: !file || loading
                ? "rgba(255,255,255,0.1)"
                : "linear-gradient(135deg, #6366f1, #8b5cf6)",
              color: !file || loading ? "#64748b" : "white",
              border: "none",
              borderRadius: 12,
              padding: "15px",
              fontSize: 16,
              fontWeight: 700,
              cursor: !file || loading ? "not-allowed" : "pointer",
              boxShadow: !file || loading ? "none" : "0 4px 20px rgba(99,102,241,0.4)",
              transition: "all 0.2s",
              letterSpacing: 0.3,
            }}
          >
            {loading ? "⏳  Analyzing your resume..." : "Analyze Resume →"}
          </button>

          {error && <p style={{ color: "#f87171", marginTop: 12, textAlign: "center" }}>{error}</p>}
        </div>

        {/* Results */}
        {sections.map((section, i) => (
          <div key={i} style={{
            background: "rgba(255,255,255,0.06)",
            backdropFilter: "blur(12px)",
            borderRadius: 20,
            overflow: "hidden",
            border: "1px solid rgba(255,255,255,0.10)",
            marginBottom: 16,
          }}>
            <div style={{
              background: cardAccents[section.title] || cardAccents["Analysis"],
              padding: "14px 24px",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}>
              <span style={{ fontSize: 20 }}>{section.icon}</span>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: "white" }}>
                {section.title}
              </h2>
            </div>
            <div style={{ padding: 24 }}>
              {section.title === "Overall Score"
                ? <ScoreCard content={section.content} />
                : section.title === "Summary"
                  ? <p style={{ color: "#e2e8f0", lineHeight: 1.8, fontSize: 15, margin: 0 }}>{section.content.replace(/\*\*/g, "")}</p>
                  : <TextCard content={section.content} />
              }
            </div>
          </div>
        ))}

      </div>
    </div>
  );
}