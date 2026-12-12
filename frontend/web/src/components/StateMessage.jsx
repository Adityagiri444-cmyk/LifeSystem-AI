export default function StateMessage({ kind, children }) {
    const colors = { loading: "#666", error: "#b00020", empty: "#444" };
    return (
        <div style={{ padding: 16, border: "1px dashed #ccc", borderRadius: 12, color: colors[kind] }}>
            {children}
        </div>
    );
}