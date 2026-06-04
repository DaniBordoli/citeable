import "./globals.css";

export const metadata = {
  title: "Citeable — Does AI recommend your product?",
  description: "Check whether ChatGPT, Perplexity, Gemini and Google AI mention your product — and how to get cited more. Built for SaaS founders.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
