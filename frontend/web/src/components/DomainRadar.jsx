import {
    RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer,
} from "recharts";
import { MAX_SCORE, toDomainList } from "./domains";

export default function DomainRadar({ domainScores }) {
    const data = toDomainList(domainScores).map((d) => ({ domain: d.label, score: d.score }));

    return (
        <section style={{ height: 320, marginTop: 16 }}>
            <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={data}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="domain" />
                    <PolarRadiusAxis domain={[0, MAX_SCORE]} tick={false} axisLine={false} />
                    <Radar dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.4} />
                </RadarChart>
            </ResponsiveContainer>
        </section>
    );
}