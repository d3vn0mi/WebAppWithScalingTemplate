import { Helmet } from 'react-helmet-async';

interface Props {
  title?: string;
  description?: string;
  ogImage?: string;
  canonical?: string;
}

export function SEOHead({
  title = 'MyApp',
  description = 'Build and scale your web application fast.',
  ogImage,
  canonical,
}: Props) {
  const fullTitle = title === 'MyApp' ? title : `${title} | MyApp`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      {ogImage && <meta property="og:image" content={ogImage} />}
      {canonical && <link rel="canonical" href={canonical} />}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
    </Helmet>
  );
}
