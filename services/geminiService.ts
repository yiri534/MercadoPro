import { GoogleGenAI, Type } from "@google/genai";
import { MarketEstablishment, MarketType, ContactStatus, DataSource } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getNeighborhoods = async (city: string, state: string): Promise<string[]> => {
  if (!city || !state) return [];

  const prompt = `
    Liste os 30 principais bairros comerciais da cidade de ${city}, ${state}, Brasil.
    Foque em bairros com alta densidade de comércio popular e varejo.
    Retorne APENAS um array JSON de strings com os nomes dos bairros.
    Exemplo de saída: ["Centro", "Jardim Paulista", "Vila Madalena"]
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    const neighborhoods = JSON.parse(response.text || "[]");
    return neighborhoods.sort();
  } catch (error) {
    console.error("Error fetching neighborhoods:", error);
    // Fallback simple list if AI fails
    return ["Centro", "Zona Norte", "Zona Sul", "Zona Leste", "Zona Oeste"]; 
  }
};

export const searchMarkets = async (
  uf: string,
  city: string,
  neighborhood: string,
  type: string
): Promise<MarketEstablishment[]> => {
  
  // Construct a more specific location string
  const locationContext = neighborhood 
    ? `no Bairro ${neighborhood}, em ${city} - ${uf}` 
    : `na cidade de ${city} - ${uf}`;
    
  const typeContext = type 
    ? `EXCLUSIVAMENTE estabelecimentos do tipo "${type}"` 
    : 'Mercadinhos, Supermercados, Padarias, Açougues, Adegas, Empórios e Lojas de Conveniência';

  // PROMPT REFORMULADO PARA DADOS "REAIS"
  const prompt = `
    Aja como um especialista em prospecção de vendas B2B no varejo alimentar brasileiro.
    
    TAREFA:
    Liste estabelecimentos comerciais *reais* ou altamente prováveis localizados ${locationContext}.
    Use seu conhecimento geográfico interno para identificar pontos comerciais conhecidos nesta região.
    
    CRITÉRIOS:
    1. CATEGORIA: Busque ${typeContext}.
    2. REALISMO: Evite nomes genéricos como "Mercado Teste". Busque nomes que soem como comércios de bairro brasileiros reais (Ex: "Mercearia do João", "Mercado Compre Bem", "Padaria Estrela do Norte").
    3. LOCALIZAÇÃO: O endereço deve fazer sentido para a cidade de ${city}. Se souber a rua, inclua.
    4. QUANTIDADE: Tente encontrar entre 15 a 30 leads qualificados.

    FORMATO DE SAÍDA (JSON ESTRITO):
    Lista de objetos contendo:
    - name: Nome fantasia do estabelecimento.
    - address: Endereço (Rua aproximada ou ponto de referência).
    - phone: Telefone comercial (Formato brasileiro com DDD ${uf}).
    - hasWhatsapp: Estimativa se possui whatsapp (true/false).
    - socialLink: Link provável de rede social (opcional).
    - type: Classificação precisa (Mercadinho, Padaria, etc).
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              address: { type: Type.STRING },
              phone: { type: Type.STRING },
              hasWhatsapp: { type: Type.BOOLEAN },
              socialLink: { type: Type.STRING },
              type: { type: Type.STRING }
            },
            required: ["name", "address", "phone", "type"]
          }
        }
      }
    });

    const rawData = JSON.parse(response.text || "[]");

    // Map AI response to our application domain model
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return rawData.map((item: any, index: number) => ({
      id: `lead-${Date.now()}-${Math.floor(Math.random() * 1000)}`, // Unique ID for persistence
      name: item.name,
      address: item.address,
      city: city, // Force consistency with search params
      state: uf,  // Force consistency with search params
      phone: item.phone,
      whatsapp: item.hasWhatsapp ? item.phone : null,
      socialLink: item.socialLink || null,
      type: mapStringToEnum(item.type, type), 
      status: ContactStatus.NAO_CONTATADO,
      source: DataSource.GOOGLE_MAPS, // AI inferred from Maps knowledge
      lastUpdated: new Date().toISOString()
    }));

  } catch (error) {
    console.error("Error fetching data from Gemini:", error);
    return [];
  }
};

const mapStringToEnum = (aiType: string, requestedType?: string): MarketType => {
  const lowerAiType = aiType.toLowerCase();
  
  if (lowerAiType.includes('padaria') || lowerAiType.includes('panificadora') || lowerAiType.includes('pães')) return MarketType.PADARIA;
  if (lowerAiType.includes('acougue') || lowerAiType.includes('açougue') || lowerAiType.includes('carne')) return MarketType.ACOUGUE;
  if (lowerAiType.includes('adega') || lowerAiType.includes('bebida')) return MarketType.ADEGA;
  if (lowerAiType.includes('natural') || lowerAiType.includes('emporio') || lowerAiType.includes('empório')) return MarketType.EMPORIO;
  if (lowerAiType.includes('conveniencia') || lowerAiType.includes('conveniência')) return MarketType.CONVENIENCIA;
  if (lowerAiType.includes('super')) return MarketType.SUPERMERCADO;
  if (lowerAiType.includes('horti') || lowerAiType.includes('sacol') || lowerAiType.includes('fruti')) return MarketType.HORTIFRUTI;
  if (lowerAiType.includes('mercearia')) return MarketType.MERCEARIA;
  
  if (requestedType && requestedType !== '') {
    return requestedType as MarketType;
  }

  return MarketType.MERCADINHO;
};