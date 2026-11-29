// GA4 + Microsoft Clarity for the public pages only (never the internal dashboard).
// Both IDs are public identifiers, set via env; nothing renders when they are unset.
import Script from "next/script";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID;
const SAFE_ID = /^[A-Za-z0-9-]+$/;
const GA_ON = Boolean(GA_ID && SAFE_ID.test(GA_ID));
const CLARITY_ON = Boolean(CLARITY_ID && SAFE_ID.test(CLARITY_ID));

/** Tools that actually load on this build; the privacy page lists exactly these. */
export const ANALYTICS_TOOLS: string[] = [
  ...(GA_ON ? ["Google Analytics"] : []),
  ...(CLARITY_ON ? ["Microsoft Clarity"] : []),
];

export function Analytics() {
  return (
    <>
      {GA_ON && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
          </Script>
        </>
      )}
      {CLARITY_ON && (
        <Script id="clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");`}
        </Script>
      )}
    </>
  );
}
