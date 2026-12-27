import { ColorModeScript } from "@chakra-ui/react";
import NextDocument, { Html, Head, Main, NextScript } from "next/document";
import theme from "src/theme";
import { getAbsolutePath } from "utils/assets";

export default class Document extends NextDocument {
  render() {
    return (
      <Html lang="en">
        <Head />
        <body>
          <ColorModeScript
            storageKey="color-mode"
            initialColorMode={theme.config.initialColorMode}
          />
          <Main />
          <link
            rel="stylesheet"
            href={getAbsolutePath("/fonts/rodin/rodin.css")}
          />
          <NextScript />
        </body>
      </Html>
    );
  }
}
