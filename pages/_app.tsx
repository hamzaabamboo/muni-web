import { ChakraProvider, createLocalStorageManager } from "@chakra-ui/react";
import { getEventUrl } from "api/events";
import { getLeaderboardUrls } from "api/getLeaderboardData";
import { Layout } from "components/Layout";
import Head from "next/head";
import Script from "next/script";
import React from "react";
import { ComposeProviders } from "src/contexts/ComposeProviders";
import { EventProvider } from "src/contexts/EventContext";
import { GraphProvider } from "src/contexts/GraphContext";
import { LeaderboardChangesProvider } from "src/contexts/LeaderboardChangesContext";
import { LeaderboardProvider } from "src/contexts/LeaderboardContext";
import { ServerProvider } from "src/contexts/ServerProvider";
import { ThemeProvider } from "src/contexts/ThemeContext";
import theme from "src/theme";
import { PageProps } from "types/PageProps";
import { getAbsolutePath } from "utils/assets";

const manager = createLocalStorageManager("color-mode");
const DEFAULT_IMAGE = `https://hamzaabamboo.github.io${getAbsolutePath(
  "/images/munihappy.png"
)}`;

function MyApp({
  Component,
  pageProps,
}: {
  Component: React.FC<PageProps>;
  pageProps: PageProps;
}) {
  const { isStatic, head, server, backgroundImage } = pageProps;
  const { title, image, description, url } = head || {};

  return (
    <>
      <Head>
        <title>{title || "Muni Web"}</title>
        <link rel="icon" href={getAbsolutePath("/favicon.ico")} />
        {!isStatic &&
          [getEventUrl(server), ...getLeaderboardUrls(server)].map((url) => (
            <link
              key={url}
              rel="preload"
              as="fetch"
              href={url}
              crossOrigin="anonymous"
            />
          ))}
        <meta property="og:type" content={"website"} />
        <meta property="og:title" content={title || "Muni Web"} />
        <meta property="og:site_name" content={"Muni Web"} />
        <meta
          property="og:url"
          content={url || "https://hamzaabamboo.github.io/muni-web"}
        />
        {typeof image === "string" || !image ? (
          <meta
            property="og:image"
            content={(image as string) || DEFAULT_IMAGE}
          />
        ) : (
          image.map((i, idx) => {
            return <meta key={idx} property="og:image" content={i} />;
          })
        )}
        <meta
          property="og:description"
          content={description || "Munimunimunimunimuni"}
        />

        <meta
          name="twitter:card"
          content={image ? "summary_large_image" : "summary"}
        />
        <meta name="twitter:site" content="@HamP_punipuni" />
        <meta
          name="twitter:image:src"
          content={
            (typeof image === "string" ? image : image?.[0]) || DEFAULT_IMAGE
          }
        />
        <meta name="twitter:title" content={title || "Muni Web"} />
        <meta
          name="twitter:description"
          content={description || "Munimunimunimunimuni"}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
          
            gtag('config', 'G-30SD4N2YY8')
          `,
          }}
        />
      </Head>
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-30SD4N2YY8"
        strategy="lazyOnload"
      />
      <ThemeProvider defaultImage={backgroundImage}>
        <ChakraProvider colorModeManager={manager} theme={theme}>
          <ServerProvider server={server ?? "jp"}>
            {!isStatic ? (
              <ComposeProviders
                providers={[
                  EventProvider,
                  LeaderboardProvider,
                  GraphProvider,
                  LeaderboardChangesProvider,
                ]}
              >
                <Layout>
                  <Component {...pageProps} />
                </Layout>
              </ComposeProviders>
            ) : (
              <Layout>
                <Component {...pageProps} />
              </Layout>
            )}
          </ServerProvider>
        </ChakraProvider>
      </ThemeProvider>
    </>
  );
}

export default MyApp;
