import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it('matches independent tenant storefront and product URLs', () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const first = router.matchRoutes('/tienda/mi-tienda-urban');
    const second = router.matchRoutes('/tienda/otra-marca');
    expect(first.at(-1)?.routeId).toBe('/tienda/$slug/');
    expect(first.at(-1)?.params).toMatchObject({ slug: 'mi-tienda-urban' });
    expect(second.at(-1)?.params).toMatchObject({ slug: 'otra-marca' });
    expect(router.matchRoutes('/tienda/otra-marca/producto/zapato').at(-1)?.params).toMatchObject({ slug: 'otra-marca', id: 'zapato' });
  });
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
  it('matches the public store directory route', () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const matches = router.matchRoutes('/directorio');
    expect(matches.at(-1)?.routeId).toBe('/directorio');
  });
});
