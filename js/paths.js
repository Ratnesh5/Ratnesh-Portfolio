// The module lives in <site directory>/js/ on every supported host.
const siteRoot = new URL('../', import.meta.url);

export const sitePath = (relativePath = '') => new URL(relativePath, siteRoot).pathname;
