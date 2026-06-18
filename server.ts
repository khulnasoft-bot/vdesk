import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Shared server-side Gemini AI client initialization
  let ai: GoogleGenAI | null = null;
  const key = process.env.GEMINI_API_KEY;

  if (key) {
    ai = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }

  // API Route for Gemini AI responses
  app.post("/api/gemini", async (req, res) => {
    try {
      const { prompt, systemInstruction, modelConfig } = req.body;

      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      // 1. Support Custom OpenAI/Gemini/Ollama compatible endpoints
      if (modelConfig && modelConfig.provider === "custom" && modelConfig.endpoint) {
        const customEndpoint = modelConfig.endpoint.trim();
        const customApiKey = modelConfig.apiKey ? modelConfig.apiKey.trim() : "";
        const customModel = modelConfig.model ? modelConfig.model.trim() : "";
        const temperature = typeof modelConfig.temperature === "number" ? modelConfig.temperature : 0.7;

        let targetUrl = customEndpoint;
        if (!targetUrl.endsWith("/chat/completions") && !targetUrl.endsWith("/completions")) {
          targetUrl = targetUrl.replace(/\/$/, "") + "/chat/completions";
        }

        console.log(`[Proxy] Routing to custom LLM: ${targetUrl} (model: ${customModel})`);

        const requestHeaders: Record<string, string> = {
          "Content-Type": "application/json",
        };
        if (customApiKey) {
          requestHeaders["Authorization"] = `Bearer ${customApiKey}`;
        }

        const responseJson = await fetch(targetUrl, {
          method: "POST",
          headers: requestHeaders,
          body: JSON.stringify({
            model: customModel || "default",
            messages: [
              ...(systemInstruction ? [{ role: "system", content: systemInstruction }] : []),
              { role: "user", content: prompt },
            ],
            temperature,
          }),
        });

        if (!responseJson.ok) {
          const errText = await responseJson.text();
          throw new Error(`Custom LLM Endpoint returned status ${responseJson.status}: ${errText}`);
        }

        const data: any = await responseJson.json();
        const textResult =
          data.choices?.[0]?.message?.content ||
          data.choices?.[0]?.text ||
          data.response ||
          data.output ||
          JSON.stringify(data);

        return res.json({ text: textResult });
      }

      // 2. Default to native Gemini SDK
      if (!ai) {
        return res.status(503).json({
          error: "Gemini API key is not configured. Please add GEMINI_API_KEY to your secrets.",
        });
      }

      const preferredModel = (modelConfig && modelConfig.model) || "gemini-3.5-flash";
      const preferredTemp = (modelConfig && typeof modelConfig.temperature === "number") ? modelConfig.temperature : undefined;
      const finalSysInstruction = systemInstruction || (modelConfig && modelConfig.systemInstruction);

      // Helper function to handle generation with retries and fallback
      async function generateWithRetryAndFallback(
        client: GoogleGenAI,
        modelName: string,
        contents: any,
        sysInstruction?: string,
        temperature?: number,
        retriesLeft = 2,
        delayMs = 1500
      ): Promise<any> {
        try {
          const config: any = {};
          if (sysInstruction) config.systemInstruction = sysInstruction;
          if (typeof temperature === "number") config.temperature = temperature;

          return await client.models.generateContent({
            model: modelName,
            contents,
            config: Object.keys(config).length > 0 ? config : undefined,
          });
        } catch (err: any) {
          const errMsg = err?.message || "";
          const errStatus = err?.status;
          
          const isTransient = 
            errStatus === 503 ||
            errStatus === 429 ||
            errMsg.includes("503") ||
            errMsg.includes("429") ||
            errMsg.includes("high demand") ||
            errMsg.includes("UNAVAILABLE") ||
            errMsg.includes("RESOURCE_EXHAUSTED");

          if (isTransient && retriesLeft > 0) {
            console.warn(`[Gemini SDK] ${modelName} transient error (${errStatus || "unknown"}). Retrying in ${delayMs}ms...`);
            await new Promise((resolve) => setTimeout(resolve, delayMs));
            return generateWithRetryAndFallback(client, modelName, contents, sysInstruction, temperature, retriesLeft - 1, delayMs * 2);
          }

          // Fallback from 3.5-flash to 3.1-flash-lite if the error is transient or service unavailable
          if (modelName === "gemini-3.5-flash") {
            console.warn(`[Gemini SDK] Primary model gemini-3.5-flash failed/unavailable. Falling back to ` + (preferredModel === "gemini-3.5-flash" ? "gemini-3.1-flash-lite" : "gemini-3.5-flash") + `...`);
            return generateWithRetryAndFallback(client, "gemini-3.1-flash-lite", contents, sysInstruction, temperature, 2, 1000);
          } else if (modelName === "gemini-3.1-flash-lite") {
            console.warn(`[Gemini SDK] Fallback model gemini-3.1-flash-lite failed. Trying gemini-2.5-flash...`);
            return generateWithRetryAndFallback(client, "gemini-2.5-flash", contents, sysInstruction, temperature, 2, 1000);
          }

          throw err;
        }
      }

      const response = await generateWithRetryAndFallback(
        ai,
        preferredModel,
        prompt,
        finalSysInstruction,
        preferredTemp
      );

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini API error:", error);
      
      let errorMessage = error.message || "An error occurred with Gemini AI service.";
      
      if (typeof errorMessage === 'string' && (errorMessage.includes('503') || errorMessage.includes('high demand')) || error?.status === 503) {
        errorMessage = "The AI model is currently experiencing high demand. Please try again in a few moments.";
      } else if (error?.response?.data?.error?.message) {
        errorMessage = error.response.data.error.message;
      }

      res.status(500).json({ error: errorMessage });
    }
  });

  // Serve Vite app in dev or static files in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`vdesk server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
