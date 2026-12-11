import { defineCheckoutConfig } from "./src/lib/config-schema";

// Branding for your checkout. Every setting is optional: leave one out and the checkout uses a sensible default.
export default defineCheckoutConfig({
  // Your app's name, shown above the plan summary. Without it, the checkout shows your Paddle product name.
  // appName: "Acme",

  // Your app icon: put the file in the public/ folder and give its name. Without it, the checkout shows your Paddle product image.
  // appIcon: "/app-icon.png",

  // Any CSS colour for the panel behind the plan summary on desktop. Without it, the panel is soft grey.
  // brandColor: "#5b21b6",

  // Show "Pay another way" under Apple Pay and Google Pay, so buyers can pay by card and other methods.
  showNonExpressPaymentMethods: true,

  // "light" or "dark". Your app can override it per buyer by adding ?theme=dark to the checkout link.
  defaultTheme: "light",
});
