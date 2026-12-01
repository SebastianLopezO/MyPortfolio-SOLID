import {projectIdBySlug} from "@/content/shared/project-links";
import {projectById, projectImages} from "@/content/shared/projects";
import {absoluteUrl, BUILD_DATE, SITE_URL} from "@/content/shared/site";
import {widestVariant} from "@/lib/image-widths";
import {prerenderRoutes, type Route} from "@/lib/paths";

const priority = (route: Route) => {
    if (route.kind === "profile") return route.role ? "0.8" : "1.0";
    if (route.kind === "projects") return route.slug ? "0.7" : "0.9";
    return route.slug ? "0.6" : "0.8";
};

/** The pictures a page shows of its own subject: a project's screens. */
const imagesOf = (route: Route) =>
    route.kind === "projects" && route.slug ? projectImages(projectById(projectIdBySlug(route.slug))) : [];

/**
 * `lastmod` gives the day a page last changed what it says (scripts/page-dates.ts); the build date otherwise.
 * `hreflang` alternates live in each page's `<head>`: emitting `<xhtml:link>` here makes Chromium treat the file as
 * XHTML+XML and disable its XML tree viewer, rendering the sitemap as unstyled inline text.
 */
export const buildSitemap = (lastmod: (path: string) => string = () => BUILD_DATE) => {
    const urls = prerenderRoutes.map((route) => {
        const images = imagesOf(route).map((image) => `    <image:image><image:loc>${absoluteUrl(widestVariant(image))}</image:loc></image:image>`);
        return [
            "  <url>",
            `    <loc>${absoluteUrl(route.path)}</loc>`,
            `    <lastmod>${lastmod(route.path)}</lastmod>`,
            "    <changefreq>monthly</changefreq>",
            `    <priority>${priority(route)}</priority>`,
            ...images,
            "  </url>",
        ].join("\n");
    });
    return [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
        ...urls,
        "</urlset>",
        "",
    ].join("\n");
};

export const buildRobots = () => [
    `# LLMs index: ${SITE_URL}/llms.txt`,
    "",
    "User-agent: *",
    "Allow: /",
    "",
    "User-agent: OAI-SearchBot",
    "Allow: /",
    "",
    "User-agent: ChatGPT-User",
    "Allow: /",
    "",
    "User-agent: GPTBot",
    "Allow: /",
    "",
    "User-agent: ClaudeBot",
    "Allow: /",
    "",
    "User-agent: PerplexityBot",
    "Allow: /",
    "",
    "User-agent: Google-Extended",
    "Allow: /",
    "",
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    "",
].join("\n");
