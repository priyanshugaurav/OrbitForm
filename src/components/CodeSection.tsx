import { useState } from "react";
import { Check, Copy } from "lucide-react";

const CODE_EXAMPLES = {
  html: `<form action="https://api.orbitform.space/submit" method="POST">
  <input type="hidden" name="access_key" value="YOUR_ACCESS_KEY" />
  
  <!-- Anti-bot honeypot field -->
  <input type="checkbox" name="botcheck" style="display:none" />

  <input type="text" name="name" placeholder="Your name" required />
  <input type="email" name="email" placeholder="you@company.com" required />
  <textarea name="message" placeholder="Your message..." required></textarea>

  <button type="submit">Send Message</button>
</form>`,
  react: `import { useState } from 'react';

export function ContactForm() {
  const [sent, setSent] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const data = new FormData(e.target);
    data.append("access_key", "YOUR_ACCESS_KEY");

    const res = await fetch("https://api.orbitform.space/submit", {
      method: "POST",
      body: data
    });

    if (res.ok) setSent(true);
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="email" type="email" required />
      <button type="submit">{sent ? "Sent!" : "Submit"}</button>
    </form>
  );
}`,
  curl: `curl -X POST https://api.orbitform.space/submit \\
  -H "Content-Type: application/json" \\
  -d '{
    "access_key": "YOUR_ACCESS_KEY",
    "name": "Sarah Connor",
    "email": "sarah@cyberdyne.io",
    "message": "Testing webhook delivery through NanoJS"
  }'`,
};

export function CodeSection({ accessKey }: { accessKey: string }) {
  const [tab, setTab] = useState<keyof typeof CODE_EXAMPLES>("html");
  const [copied, setCopied] = useState(false);

  const activeSnippet = CODE_EXAMPLES[tab].replace(/YOUR_ACCESS_KEY/g, accessKey);

  const handleCopy = () => {
    navigator.clipboard.writeText(activeSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section id="integration" className="py-24 border-t border-zinc-100 dark:border-zinc-800/60">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center max-w-xl mx-auto mb-12">
          <p className="text-xs uppercase tracking-widest text-zinc-400 dark:text-zinc-500 font-semibold mb-3">
            Quickstart
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Works with any HTML or JavaScript stack
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-3">
            Add a hidden access key input to your form, and OrbitForm takes care of the rest.
          </p>
        </div>

        {/* Minimal Code Card */}
        <div className="rounded-3xl bg-zinc-950 text-zinc-100 border border-zinc-800/80 shadow-xl overflow-hidden">
          {/* Code Header Bar */}
          <div className="px-6 py-4 border-b border-zinc-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {(
                [
                  ["html", "HTML <form>"],
                  ["react", "React / Next.js"],
                  ["curl", "cURL"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    tab === id
                      ? "bg-zinc-800 text-white"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-medium border border-zinc-800 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? "Copied" : "Copy snippet"}</span>
            </button>
          </div>

          {/* Snippet display */}
          <pre className="p-6 text-xs sm:text-[13px] font-mono-code text-zinc-300 leading-relaxed overflow-x-auto">
            {activeSnippet}
          </pre>
        </div>
      </div>
    </section>
  );
}
