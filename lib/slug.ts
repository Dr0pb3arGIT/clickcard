export function slugify(value: string) { return value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)+/g,'').slice(0,48); }
export function randomSuffix() { return Math.random().toString(36).slice(2,8); }
export function makeSlug(name: string) { return `${slugify(name) || 'campaign'}-${randomSuffix()}`; }
