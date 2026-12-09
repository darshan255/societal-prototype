# LearnEase prototype

A standalone, local-first learning support demo for exploring accessible lesson formats, focus tools, and reading preferences. This is a fictional-data prototype, not a medical product.

## Requirements

- Node.js 20 LTS or newer
- npm

## Install and run

```powershell
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Mock AI works offline by default. No database or external service is needed to explore the demo.

## Optional real AI

Copy `.env.example` to `.env.local`, configure the provider values below, then restart the dev server:

```dotenv
NEXT_PUBLIC_AI_MODE=real
AI_API_URL=https://your-provider.example/v1/chat/completions
AI_API_KEY=your-server-side-key
AI_MODEL=your-chat-model
```

The API key is read only by the server route. Never commit a real key. When the endpoint or key is not configured, requests fall back to the offline mock. The provider should accept the OpenAI-compatible `messages`, `model`, and `max_tokens` request shape and return `choices[0].message.content`.

## Demo walkthrough

1. Select **Learner setup**, enter a name and age group, choose learning supports and a preferred mode, then review the non-diagnostic learning profile.
2. Open **Fractions made friendly**. Switch between Read, Listen, See it, and Try it. Try **Make it simpler** and the audio controls.
3. In the interactive check, answer incorrectly twice. The lesson simplifies, changes to the learner's preferred mode, and explains why.
4. Open **Focus time** and start or pause a short focus session. Visit **Break it down** to create checkable steps for an assignment.
5. In **Reading settings**, adjust the font, text size, ruler, and theme. Check progress or open the grown-up demo view.

## Notes and limitations

- No medical diagnosis, real authentication, protected parent access, school integrations, realtime messaging, or real student-data collection.
- Demo profile, settings, progress, and tasks are stored in browser local storage on this device.
- Adaptation uses simple explainable demo rules, not a validated clinical or predictive AI model.
- Browser speech voices and speech recognition support vary by device and browser. The named reading fonts use device font fallbacks if they are not installed.
- The standalone app was separated from the original workspace so it can be installed and run independently. `node_modules` and private environment files are intentionally not included.
