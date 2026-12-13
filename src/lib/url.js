import { goto } from '$app/navigation';
import { untrack } from 'svelte';

/**
 * Write values into the query string (empty values are removed) without a navigation or a
 * server round trip, so filters and servings can be shared and bookmarked.
 *
 * Call it from an `$effect` with values read from the component's own state. The URL work
 * runs untracked and compares against `location`: a shallow update leaves `page.url`
 * unchanged and gives `page.state` a new object, so reading either inside the effect would
 * re-run it after every update and loop forever.
 * @param {Record<string, string | number | null | undefined>} values
 */
export function writeSearchParams(values) {
	untrack(() => {
		const url = new URL(location.href);
		for (const [key, value] of Object.entries(values)) {
			if (value) url.searchParams.set(key, String(value));
			else url.searchParams.delete(key);
		}
		if (url.href !== location.href) goto(url, { replace: true, shallow: true });
	});
}
