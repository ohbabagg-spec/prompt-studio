# Contributing to Prompt Studio

Thanks for helping grow the template library!

## Adding a Template

1. Open `templates.js`.
2. Append a new entry with these fields:
   ```js
   {
     id: "unique-kebab-id",
     title: "Short Clear Title",
     category: "Coding", // AI Agents | Coding | Architecture | Data | Writing | Product | Research | Career
     role: "Who the model should act as.",
     tone: "Concise and direct",
     context: "Use {{variables}} for reusable inputs.",
     task: "Clear, actionable instructions.",
     constraints: "Guardrails and limits.",
     format: "Expected output format.",
     example: "Optional short few-shot example."
   }
   ```
3. Open `index.html` in your browser and confirm the template loads, detects variables properly, and scores well.
4. Submit a Pull Request describing when the prompt works best!
