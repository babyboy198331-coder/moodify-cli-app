import axios from "axios";
import { MOOD_TAGS_MAP } from "./moodMap.js";
const BASE_URL = "http://ws.audioscrobbler.com/2.0/";
export async function getRecommendations(mood, limit = 10) {
    const apiKey = process.env.LASTFM_API_KEY;
    if (!apiKey) {
        throw new Error("Missing LASTFM_API_KEY in .env.local. Get a free key at https://www.last.fm/api/account/create");
    }
    const tags = MOOD_TAGS_MAP[mood];
    const tag = tags[Math.floor(Math.random() * tags.length)];
    const res = await axios.get(BASE_URL, {
        params: {
            method: "tag.getTopTracks",
            tag,
            api_key: apiKey,
            format: "json",
            limit,
        },
    });
    const items = res.data?.tracks?.track;
    if (!Array.isArray(items)) {
        throw new Error(`No tracks found for tag "${tag}"`);
    }
    return items.map((t) => ({
        name: t.name,
        artists: t.artist.name,
        url: t.url,
    }));
}
//# sourceMappingURL=client.js.map