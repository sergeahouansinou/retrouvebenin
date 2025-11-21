
import { GoogleGenAI, Type } from "@google/genai";
import { Category, ItemType } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to strip base64 header
const stripBase64Header = (base64String: string) => {
  return base64String.split(',')[1] || base64String;
};

export const analyzeItemContent = async (
  description: string,
  imageBase64?: string
): Promise<{ title: string; category: string; summary: string } | null> => {
  try {
    const model = "gemini-2.5-flash";
    
    const parts: any[] = [];
    
    if (imageBase64) {
      parts.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: stripBase64Header(imageBase64),
        },
      });
    }

    parts.push({
      text: `Analyse cette annonce d'objet perdu ou trouvé au Bénin. 
      Description: "${description}".
      
      Tâche:
      1. Génère un titre précis (ex: "Carte CIP - Nom Prénom").
      2. Catégorie parmi: Documents, Électronique, Clés, Portefeuille, Vêtements, Accessoires, Animaux, Véhicules, Autre.
      3. Résumé de 10-15 mots.
      `
    });

    const response = await ai.models.generateContent({
      model: model,
      contents: { parts: parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            category: { type: Type.STRING },
            summary: { type: Type.STRING },
          },
          required: ["title", "category", "summary"],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) return null;
    
    return JSON.parse(resultText);

  } catch (error) {
    console.error("Error analysing content with Gemini:", error);
    return null;
  }
};

export const parseSearchQuery = async (query: string): Promise<{ category?: string; location?: string; type?: string } | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Extrais les filtres de recherche de cette phrase: "${query}".
      Contexte: Application d'objets perdus/trouvés au Bénin.
      
      Retourne un JSON avec:
      - category: (Documents, Électronique, Clés, Portefeuille, Vêtements, Accessoires, Animaux, Véhicules, Autre) ou null.
      - location: Ville ou quartier mentionné (ex: Cotonou, Calavi) ou null.
      - type: "LOST" si l'utilisateur a perdu, "FOUND" s'il a trouvé, ou null.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING, nullable: true },
            location: { type: Type.STRING, nullable: true },
            type: { type: Type.STRING, nullable: true },
          }
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Search parsing error:", error);
    return null;
  }
};
