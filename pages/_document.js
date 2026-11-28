import { Html, Head, Main, NextScript } from 'next/document';

// Sets the light or dark theme before the page paints, so there is no flash.
const init = "try{var t=localStorage.getItem('theme');if(!t)t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t}catch(e){}";

export default function Document() {
  return (
    <Html lang="en">
      <Head />
      <body>
        <script dangerouslySetInnerHTML={{ __html: init }} />
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
