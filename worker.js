export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        const assetPattern = /\.(css|js|png|jpg|svg|ico|webp)$/i;

        if (assetPattern.test(url.pathname)) {
            const asset = await env.ASSETS.fetch(request);

            if (asset.ok) return asset;
        }

        const page = await env.ASSETS.fetch(
            new URL("/", request.url)
        );

        const headers = new Headers(page.headers);
        headers.set("Cache-Control", "no-store");
        headers.set("Retry-After", "3600");

        return new HTMLRewriter()
            .on("head", {
                element(element) {
                    element.prepend('<base href="/">', {
                        html: true
                    });
                }
            })
            .transform(new Response(page.body, {
                status: 503,
                headers
            }));
    }
};
