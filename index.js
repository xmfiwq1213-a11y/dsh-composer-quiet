/**
 * Host half of the bundle is intentionally inert.
 * The Client module (client.js) only shadows composer slot occupants with
 * higher-priority `null` renderers; no Host service, data, or setting is
 * touched, so disabling this plugin restores the prior composer immediately.
 */
export function apply() {}
