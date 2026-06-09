import "dotenv/config";
import OpenAI from "openai";

const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey) {
  throw new Error("OPENAI_API_KEY não foi definida no .env");
}

const client = new OpenAI({
  apiKey,
});

const response = await client.responses.create({
  model: "gpt-4o-mini",
  input: "Responda apenas: API funcionando",
});

console.log(response.output_text);