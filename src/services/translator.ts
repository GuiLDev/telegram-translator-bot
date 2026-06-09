import "dotenv/config";
import OpenAI from "openai";

const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey) {
  throw new Error("OPENAI_API_KEY não foi definida no .env");
}

const client = new OpenAI({
  apiKey,
});

type TranslateDirection = "pt-to-zh" | "zh-to-pt";

interface TranslateParams {
  text: string;
  direction: TranslateDirection;
  formal?: boolean;
}

export async function translateText({
  text,
  direction,
  formal = false,
}: TranslateParams): Promise<string> {
  const target =
    direction === "pt-to-zh"
      ? "chinês simplificado"
      : "português do Brasil";

  const source =
    direction === "pt-to-zh"
      ? "português do Brasil"
      : "chinês simplificado";

  const tone =
    direction === "pt-to-zh" && formal
      ? "Use um tom profissional, educado e natural para ambiente de trabalho."
      : "Use uma tradução natural, clara e direta.";

  const response = await client.responses.create({
    model: "gpt-4o-mini",
    input: [
      {
        role: "system",
        content:
          "Você é um tradutor profissional. Responda somente com a tradução final, sem explicações, comentários ou formatação extra.",
      },
      {
        role: "user",
        content: `Traduza de ${source} para ${target}. ${tone}

Texto:
${text}`,
      },
    ],
  });

  const translatedText = response.output_text.trim();

  if (!translatedText) {
    throw new Error("A OpenAI retornou uma tradução vazia.");
  }

  return translatedText;
}