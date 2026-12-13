export default function StatusHeader({ status }) {
    return (
        <section style={{ padding: "16px", border: "1px solid #ddd", borderRadius: 12, marginBottom: 12 }}>
            <div style={{ display: "flex", gap: 24, alignItems: "baseline", flexWrap: "wrap" }}>
                <h2 style={{ margin: 0 }}>Level {status.level}</h2>
                <span style={{ fontSize: 18 }}>{status.rank}</span>
                <span>{status.xp} XP</span>
                <span>Balance: {status.balance_score}</span>
            </div>
            {status.trend && (
                <p style={{ margin: "8px 0 0", color: "#666", fontSize: 14 }}>{status.trend}</p>
            )}
        </section>
    );
}