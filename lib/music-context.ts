import { JourneyContext } from "@/components/MusicPlayer";

export function getSearchQueriesForContext(
    context: JourneyContext
): string[] {
    const queries: string[] = [];

    const vibe = context.vibe?.toLowerCase().trim();
    const weather = context.weather?.toLowerCase().trim();
    const time = context.time?.toLowerCase().trim();
    const destination = context.destination?.toLowerCase().trim();

    /*
     * PMPL FM MUSIC IDENTITY
     *
     * Pune first.
     * Marathi first.
     * Hindi-Marathi mix only when it fits the vibe.
     */

    // ============================================
    // VIBE
    // ============================================

    if (vibe === "chill") {
        queries.push(
            "Marathi chill songs",
            "Marathi indie acoustic",
            "Marathi soft songs",
            "Pune indie Marathi",
            "Marathi lo-fi",
            "Marathi peaceful songs"
        );
    }

    if (vibe === "energetic") {
        queries.push(
            "Marathi energetic songs",
            "Marathi dance songs",
            "Marathi party songs",
            "Marathi upbeat songs",
            "Marathi lavani",
            "Pune Marathi party songs"
        );
    }

    if (vibe === "nostalgic") {
        queries.push(
            "classic Marathi songs",
            "old Marathi songs",
            "90s Marathi songs",
            "Marathi nostalgic songs",
            "Marathi retro songs",
            "old Pune Marathi songs"
        );
    }

    if (vibe === "romantic") {
        queries.push(
            "Marathi romantic songs",
            "Marathi love songs",
            "Marathi soft romantic",
            "Marathi indie love songs",
            "Marathi Hindi romantic songs",
            "Pune romantic songs"
        );
    }

    if (vibe === "focus") {
        queries.push(
            "Marathi instrumental",
            "Indian instrumental peaceful",
            "Marathi classical instrumental",
            "sitar tabla instrumental",
            "calm Indian instrumental",
            "Marathi ambient"
        );
    }

    if (vibe === "road trip") {
        queries.push(
            "Marathi road trip songs",
            "Marathi travel songs",
            "Marathi upbeat travel",
            "Pune road trip Marathi",
            "Maharashtra travel songs",
            "Marathi indie road trip"
        );
    }

    // ============================================
    // WEATHER
    // ============================================

    if (weather === "rainy") {
        queries.push(
            "Marathi monsoon songs",
            "Marathi rain songs",
            "Marathi rainy day songs",
            "Marathi romantic monsoon",
            "Pune monsoon Marathi",
            "Marathi soft rain songs"
        );
    }

    if (weather === "sunny") {
        queries.push(
            "Marathi feel good songs",
            "happy Marathi songs",
            "Marathi upbeat songs",
            "Marathi summer vibe",
            "Pune happy songs"
        );
    }

    if (weather === "cold") {
        queries.push(
            "Marathi cozy songs",
            "Marathi acoustic songs",
            "Marathi soft songs",
            "Marathi peaceful songs",
            "Marathi winter morning"
        );
    }

    if (weather === "hot") {
        queries.push(
            "Marathi summer songs",
            "Marathi energetic songs",
            "Marathi fun songs",
            "Marathi dance songs",
            "Marathi feel good songs"
        );
    }

    // ============================================
    // TIME OF DAY
    // ============================================

    if (time === "morning") {
        queries.push(
            "Marathi morning songs",
            "Marathi peaceful morning",
            "Marathi feel good morning",
            "Pune morning Marathi"
        );
    }

    if (time === "afternoon") {
        queries.push(
            "Marathi afternoon chill",
            "Marathi easy listening",
            "Marathi acoustic songs",
            "Marathi indie"
        );
    }

    if (time === "evening") {
        queries.push(
            "Marathi evening songs",
            "Pune evening vibe",
            "Marathi sunset songs",
            "Marathi chill evening"
        );
    }

    if (time === "night") {
        queries.push(
            "Marathi late night songs",
            "Marathi night chill",
            "Marathi soft songs",
            "Marathi midnight songs",
            "Pune night vibe"
        );
    }

    // ============================================
    // DESTINATION
    // ============================================

    if (
        destination.includes("pune") ||
        destination.includes("exploring")
    ) {
        queries.push(
            "Pune Marathi songs",
            "Pune indie Marathi",
            "Pune city vibe Marathi",
            "Pune local music",
            "Marathi songs Pune"
        );
    }

    if (destination.includes("college")) {
        queries.push(
            "Marathi college songs",
            "Marathi youth songs",
            "Pune college vibe",
            "Marathi indie youth"
        );
    }

    if (destination.includes("home")) {
        queries.push(
            "Marathi songs at home",
            "Marathi relaxing songs",
            "Marathi cozy music"
        );
    }

    // ============================================
    // FALLBACK
    // ============================================

    /*
     * Never fall back to generic Bollywood/Top 50.
     * PMPL FM should always feel Pune + Marathi.
     */

    if (queries.length === 0) {
        queries.push(
            "Marathi songs Pune",
            "best Marathi songs",
            "Marathi indie",
            "Marathi feel good songs"
        );
    }

    // ============================================
    // REMOVE DUPLICATES
    // ============================================

    const uniqueQueries = [...new Set(queries)];

    // ============================================
    // SHUFFLE
    // ============================================

    return uniqueQueries
        .sort(() => Math.random() - 0.5)
        .slice(0, 4);
}