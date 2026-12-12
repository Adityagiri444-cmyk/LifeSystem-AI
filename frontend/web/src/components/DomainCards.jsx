import { MAX_SCORE, toDomainList } from "./domains";

export default function DomainCards({ domainScores }) {
    const domains = toDomainList(domainScores);
    const lowest = Math.min(...domains.map((d) => d.score));

    return (
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
            {domains.map((d) => (
                <div
                    key={d.key}
                    style={{
                        padding: 12,
                        borderRadius: 12,
                        border: d.score === lowest ? "2px solid #e08a00" : "1px solid #ddd",
                    }}
                >
                    <div style={{ fontWeight: 600 }}>{d.label}</div>
                    <div style={{ fontSize: 24 }}>{d.score.toFixed(1)}</div>
                    <div style={{ height: 6, background: "#eee", borderRadius: 3, marginTop: 6 }}>
                        <div
                            style={{
                                height: 6,
                                borderRadius: 3,
                                width: `${Math.min(100, (d.score / MAX_SCORE) * 100)}%`,
                                background: "#3b82f6",
                            }}
                        />
                    </div>
                    {d.score === lowest && (
                        <div style={{ fontSize: 12, color: "#b36b00", marginTop: 6 }}>Needs most attention</div>
                    )}
                </div>
            ))}
        </section>
    );
}