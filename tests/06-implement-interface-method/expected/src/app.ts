import { MemoryCache } from './memoryCache';

const cache = new MemoryCache<string>();
cache.set('a', 'value-a');
cache.set('b', 'value-b');

// These lines will cause TS errors because methods aren't implemented:
const allValues = cache.values();
const allEntries = cache.entries();
cache.setMany({ c: 'value-c', d: 'value-d' });
const multiple = cache.getMany(['a', 'b', 'c']);

export { cache, allValues, allEntries, multiple };
