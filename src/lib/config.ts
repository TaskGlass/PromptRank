import { AppConfigPublic } from "./types";

export const appConfig: AppConfigPublic = {
  projectName: "PromptRank",
  projectSlug: "PromptRank",
  keywords: [
    "PromptRank",
    "AEO Keywords",
    "Rank in ChatGPT",
    "Get Your Brand Mentioned",
    "Answer in ChatGPT",
    "AEO Keywords",
    "Get menitoined in ChatGPT",
  ],
  description:
    "PromptRank is a tool that helps you get your brand mentioned in ChatGPT, Claude, Gemini, and more.",
  legal: {
    address: {
      street: "1 Scott Street",
      city: "Toronto",
      state: "Ontario",
      postalCode: "M5E 1A1",
      country: "Canada",
    },
    email: "support@promptrank.ai",
    phone: "+1 519-732-4667",
  },
  social: {
    twitter: "https://twitter.com/cjsingg",
    instagram: "https://instagram.com/-",
    linkedin: "https://linkedin.com/-",
    facebook: "https://facebook.com/-",
    youtube: "https://youtube.com/-",
  },
  email: {
    senderName: "PromptRank",
    senderEmail: "support@promptrank.ai",
  },
  auth: {
    enablePasswordAuth: false, // Set to true to enable password authentication
  },
};
