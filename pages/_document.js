import { Html, Head, Main, NextScript } from 'next/document';

// Sets the light or dark theme before the page paints, so there is no flash.
const init = "try{var t=localStorage.getItem('theme');if(!t)t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t}catch(e){}";

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        {/* The font is loaded by the visitor's browser, so the website build never has to download it. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap" />
      </Head>
      <body>
        <script dangerouslySetInnerHTML={{ __html: init }} />
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
