import { definePreview } from "@storybook/react-vite";
import addonDocs from "@storybook/addon-docs";
import { applyTokens } from "../src/tokens/tokens";
import "../src/styles/global.css";

applyTokens();

export default definePreview({
  addons: [addonDocs()],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
});
