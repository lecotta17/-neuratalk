// app/layout.tsx
"use client";

import "./globals.css";            // <- voltou o CSS global ✨
import Script from "next/script";
import React from "react";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head />
      {/* evita barulho de hidratação quando extensões alteram o <body> */}
      <body suppressHydrationWarning>
        {children}

        {/* Intercom carregado após a página montar */}
        <Script
          id="intercom-all"
          strategy="lazyOnload"
          dangerouslySetInnerHTML={{
            __html: `
              window.intercomSettings = { app_id: "ldyl0kdz" };
              (function(){
                var w=window, ic=w.Intercom;
                if(typeof ic==="function"){ ic('reattach_activator'); ic('update', w.intercomSettings); }
                else{
                  var d=document, i=function(){ i.c(arguments); }; i.q=[]; i.c=function(args){ i.q.push(args); };
                  w.Intercom=i;
                  function l(){
                    var s=d.createElement('script'); s.type='text/javascript'; s.async=true;
                    s.src='https://widget.intercom.io/widget/ldyl0kdz';
                    var x=d.getElementsByTagName('script')[0]; x.parentNode.insertBefore(s,x);
                  }
                  if(d.readyState==='complete'){ l(); }
                  else if(w.attachEvent){ w.attachEvent('onload', l); }
                  else { w.addEventListener('load', l, false); }
                }
              })();
            `,
          }}
        />
      </body>
    </html>
  );
}