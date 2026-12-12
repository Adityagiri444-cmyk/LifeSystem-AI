export const MAX_SCORE = 5;

export const DOMAIN_LABELS = {
    physical: "Physical",
    educational: "Educational",
    mental_wellness: "Mental Wellness",
    emotional: "Emotional",
    career: "Career",
};

export function toDomainList(domainScores) {
    return Object.entries(DOMAIN_LABELS).map(([key, label]) => ({
        key,
        label,
        score: Number(domainScores?.[key] ?? 0),
    }));
}