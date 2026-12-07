// Synthetic demo component showing intentional Sitecore & security anti-patterns
export function LegacyBanner(props: { rawHtml: string; mediaUrl: string }) {
  const apiKey = process.env.NEXT_PUBLIC_SITECORE_API_KEY;
  const boxeverQueue = (globalThis as Record<string, unknown>)._boxeverq;
  const query = `query { item(path: "/sitecore/content/home") { children { results { name } } } }`;
  return {
    apiKey,
    boxeverQueue,
    query,
    markup: `<div dangerouslySetInnerHTML={{ __html: props.rawHtml }} /><Image field={fields.HeroImage} />`
  };
}
