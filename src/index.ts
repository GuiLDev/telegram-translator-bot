import "dotenv/config";
import { Bot } from "grammy";
import { translateText } from "./services/translator.js";

const telegramToken = process.env.TELEGRAM_BOT_TOKEN;

if (!telegramToken) {
  throw new Error("TELEGRAM_BOT_TOKEN não foi definido no .env");
}

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY não foi definido no .env");
}

const bot = new Bot(telegramToken);

function extractCommandText(message: string, command: string): string {
  return message.replace(command, "").trim();
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Erro desconhecido";
}

bot.command("start", async (ctx) => {
  await ctx.reply(
    [
      "Olá! Eu sou seu bot tradutor PT-BR ↔ Chinês Simplificado.",
      "",
      "Comandos disponíveis:",
      "",
      "/zh texto em português",
      "/pt texto em chinês",
      "/zhformal texto em português",
      "/help",
    ].join("\n")
  );
});

bot.command("help", async (ctx) => {
  await ctx.reply(
    [
      "Exemplos de uso:",
      "",
      "/zh Pessoal, vocês conseguem validar esse fluxo?",
      "",
      "/zhformal Identificamos uma divergência no retorno da API. Vocês poderiam verificar?",
      "",
      "/pt 请问你们能确认一下这个流程是否正确吗？",
    ].join("\n")
  );
});

bot.command("zh", async (ctx) => {
  const message = ctx.message?.text ?? "";
  const text = extractCommandText(message, "/zh");

  if (!text) {
    await ctx.reply("Envie assim: /zh sua mensagem em português");
    return;
  }

  try {
    await ctx.replyWithChatAction("typing");

    const translated = await translateText({
      text,
      direction: "pt-to-zh",
    });

    await ctx.reply(`🇨🇳 ${translated}`);
  } catch (error) {
    console.error("Erro ao traduzir /zh:", error);

    await ctx.reply(
      [
        "Não consegui traduzir agora.",
        "",
        `Erro: ${getErrorMessage(error)}`,
      ].join("\n")
    );
  }
});

bot.command("zhformal", async (ctx) => {
  const message = ctx.message?.text ?? "";
  const text = extractCommandText(message, "/zhformal");

  if (!text) {
    await ctx.reply("Envie assim: /zhformal sua mensagem em português");
    return;
  }

  try {
    await ctx.replyWithChatAction("typing");

    const translated = await translateText({
      text,
      direction: "pt-to-zh",
      formal: true,
    });

    await ctx.reply(`🇨🇳 ${translated}`);
  } catch (error) {
    console.error("Erro ao traduzir /zhformal:", error);

    await ctx.reply(
      [
        "Não consegui traduzir agora.",
        "",
        `Erro: ${getErrorMessage(error)}`,
      ].join("\n")
    );
  }
});

bot.command("pt", async (ctx) => {
  const message = ctx.message?.text ?? "";
  const text = extractCommandText(message, "/pt");

  if (!text) {
    await ctx.reply("Envie assim: /pt mensagem em chinês");
    return;
  }

  try {
    await ctx.replyWithChatAction("typing");

    const translated = await translateText({
      text,
      direction: "zh-to-pt",
    });

    await ctx.reply(`🇧🇷 ${translated}`);
  } catch (error) {
    console.error("Erro ao traduzir /pt:", error);

    await ctx.reply(
      [
        "Não consegui traduzir agora.",
        "",
        `Erro: ${getErrorMessage(error)}`,
      ].join("\n")
    );
  }
});

bot.on("message:text", async (ctx) => {
  await ctx.reply(
    [
      "Use um dos comandos:",
      "",
      "/zh texto em português",
      "/pt texto em chinês",
      "/zhformal texto em português",
    ].join("\n")
  );
});

bot.catch((error) => {
  console.error("Erro geral do bot:", error);
});

bot.start();

console.log("Bot tradutor iniciado.");