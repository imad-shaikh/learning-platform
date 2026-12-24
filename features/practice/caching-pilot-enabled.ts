// Server-only opt-in used for local review and the dedicated pilot CI build.
export const cachingPilotEnabled = process.env.STKWISE_CACHING_PRACTICE_PILOT === '1'
