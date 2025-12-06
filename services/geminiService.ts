import { GoogleGenAI } from "@google/genai";
import { AnalysisMode, StockAnalysis } from "../types";

// Helper to extract JSON from markdown code blocks if present
const extractJson = (text: string): any => {
  const jsonCodeBlockRegex = /```json\s*([\s\S]*?)\s*```/;
  const match = text.match(jsonCodeBlockRegex);
  if (match && match[1]) {
    try {
      return JSON.parse(match[1]);
    } catch (e) {
      console.error("Failed to parse JSON from code block", e);
    }
  }
  // Try parsing raw text if no code block
  try {
    return JSON.parse(text);
  } catch (e) {
    console.error("Failed to parse JSON from raw text", e);
    throw new Error("Could not parse analysis results.");
  }
};

export const analyzeStocks = async (
  input: string,
  mode: AnalysisMode
): Promise<StockAnalysis[]> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please check your environment configuration.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  let promptContext = "";
  
  switch (mode) {
    case AnalysisMode.SINGLE:
      promptContext = `Analiza la empresa con ticker: ${input}.`;
      break;
    case AnalysisMode.LIST:
      promptContext = `Analiza la siguiente lista de empresas: ${input}. Clasifícalas en un ranking de mejor a peor oportunidad.`;
      break;
    case AnalysisMode.SECTOR:
      promptContext = `Analiza las principales empresas del sector: ${input}. Selecciona las top 5-10 y clasifícalas en un ranking.`;
      break;
    case AnalysisMode.INDEX:
      promptContext = `Analiza las principales empresas influyentes del índice: ${input}. Selecciona las oportunidades más destacadas y clasifícalas.`;
      break;
  }

  const technicalRules = `
    Eres un experto analista técnico financiero. Tu objetivo es realizar un análisis técnico preciso usando datos recientes obtenidos vía Google Search.
    
    Usa las siguientes reglas para tu análisis:
    
    1. **Zonas Clave y Pivotes**:
       - Calcula el Pivote (P = (High + Low + Close) / 3) del día anterior.
       - R1 = (2 * P) - Low; S1 = (2 * P) - High.
       - Tendencia alcista si Precio > Pivote.
       
    2. **Indicadores de Compra Fuerte**:
       - RSI (Relative Strength Index): Obtén el valor numérico actual (0-100).
       - MACD (12, 26, 9): Obtén los valores numéricos actuales de la línea MACD, la línea de Señal (Signal) y el Histograma.
       - Estocástico (Stochastic): Obtén los valores actuales de %K y %D (14, 3, 3).
       - RSI > 50 y < 80 suele indicar fuerza. RSI < 30 sobreventa, RSI > 70 sobrecompra.
       - MACD > 0 y cruzando señal hacia arriba (Histograma creciente) es alcista.
       - Estocástico: %K > 80 sobrecompra, %K < 20 sobreventa.
       - Precio por encima de medias móviles (SMA 50 y SMA 200).
       - ROC > 0.
       
    3. **Patrones Gráficos (Chart Patterns)**:
       - Busca activamente formaciones o patrones gráficos en el precio reciente.
       - Ejemplos Alcistas: **Cup and Handle (Taza con Asa)**, Ascending Triangle (Triángulo Ascendente), Bull Flag (Bandera Alcista), Double Bottom (Doble Suelo), Golden Cross.
       - Ejemplos Bajistas: Head and Shoulders (Hombro-Cabeza-Hombro), Descending Triangle, Bear Flag, Double Top, Death Cross.
       - Si no hay un patrón claro, indícalo como "Sin patrón claro".
       
    4. **Volatilidad y Divergencia**:
       - Analiza Beta y ATR (Average True Range). Obtén el valor numérico actual del ATR.
       - **Divergencia**: Compara la dirección reciente del precio vs la dirección reciente de la volatilidad (ATR/VIX).
         - Precio UP + Volatilidad UP = Subida con tensión (Posible reversión/corrección).
         - Precio UP + Volatilidad DOWN = Subida estable (Tendencia sólida).
         - Precio DOWN + Volatilidad UP = Caída con miedo (Continuación bajista).
         - Precio DOWN + Volatilidad DOWN = Caída calmada (Posible rebote).
       
    5. **Probabilidad**:
       - Estima probabilidad basada en confluencia de señales (más indicadores a favor = mayor %).
       
    6. **Gestión de Riesgo**:
       - Define Stop Loss (Precio Salida) bajo soportes clave.
       - Define Precio Objetivo usando resistencias R1/R2.
       - Beta > 1 es alto riesgo, Beta < 1 es bajo.

    **IMPORTANTE**: Debes buscar los datos de mercado más recientes (Precio, High, Low, Close, Volumen, Beta, RSI, MACD, Estocástico, ATR) para realizar los cálculos.
  `;

  const outputFormat = `
    Retorna la respuesta ESTRICTAMENTE en formato JSON dentro de un bloque de código \`\`\`json \`\`\`.
    El JSON debe ser un array de objetos con esta estructura:
    [
      {
        "ticker": "string",
        "nombre": "string",
        "valor_actual": "string (con moneda)",
        "indicador_tecnico": "Resumen breve de la señal principal",
        "probabilidad_estimada": "string (ej. 85%)",
        "rango_precio_entrada": "string",
        "precio_salida_recomendada": "string (Stop Loss)",
        "precio_objetivo": "string",
        "riesgo_asociado": "string (ej. Bajo (beta 0.88))",
        "rsi": number (valor numérico del RSI, ej: 64.5),
        "stochastic": { "k": number, "d": number } (Valores numéricos, ej: k: 45.2, d: 40.1),
        "atr": number (valor numérico del ATR, ej: 2.5),
        "volatility_status": {
           "price_trend": "UP" | "DOWN" | "NEUTRAL",
           "volatility_trend": "UP" | "DOWN" | "NEUTRAL",
           "interpretation": "string"
        },
        "chart_pattern": {
           "name": "string (ej. Cup and Handle, Double Bottom, None)",
           "signal": "BULLISH" | "BEARISH" | "NEUTRAL",
           "confidence": "High" | "Medium" | "Low",
           "description": "Breve descripción de la implicación del patrón"
        },
        "macd": { "value": number, "signal": number, "histogram": number } (Valores numéricos exactos del MACD),
        "niveles": { "pivot": number, "r1": number, "r2": number, "s1": number, "s2": number } (Estima estos valores numéricos basándote en los datos encontrados)
      }
    ]
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `${technicalRules}\n\n${promptContext}\n\n${outputFormat}`,
      config: {
        tools: [{ googleSearch: {} }],
        // responseMimeType: "application/json" // Avoid explicit JSON mime type when using Search to prevent conflicts, parse manually instead.
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    const data = extractJson(text);
    
    // Attach source URLs if available for grounding
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map(c => c.web?.uri)
      .filter((uri): uri is string => !!uri);

    const distinctSources = Array.from(new Set(sources || []));

    if (Array.isArray(data)) {
        return data.map((item: any) => ({
            ...item,
            source_urls: distinctSources
        }));
    }
    
    return [];

  } catch (error) {
    console.error("Analysis Error:", error);
    throw error;
  }
};