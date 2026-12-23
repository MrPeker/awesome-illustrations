// Astro's ClientRouter keeps its navigation index in history.state.
// Replacing it with null makes the browser Back button stop working.
export function replaceUrlQuery(query: string): void {
  const url = query ? `?${query}` : window.location.pathname;
  window.history.replaceState(window.history.state, '', url);
}
