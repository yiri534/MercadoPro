// Service to interact with IBGE API for Brazilian locations

export interface IbgeState {
  id: number;
  sigla: string;
  nome: string;
}

export interface IbgeCity {
  id: number;
  nome: string;
}

const BASE_URL = 'https://servicodados.ibge.gov.br/api/v1/localidades';

export const getStates = async (): Promise<IbgeState[]> => {
  try {
    const response = await fetch(`${BASE_URL}/estados?orderBy=nome`);
    if (!response.ok) throw new Error('Failed to fetch states');
    return await response.json();
  } catch (error) {
    console.error("Error fetching states:", error);
    return [];
  }
};

export const getCitiesByState = async (uf: string): Promise<IbgeCity[]> => {
  if (!uf) return [];
  try {
    const response = await fetch(`${BASE_URL}/estados/${uf}/municipios?orderBy=nome`);
    if (!response.ok) throw new Error('Failed to fetch cities');
    return await response.json();
  } catch (error) {
    console.error(`Error fetching cities for ${uf}:`, error);
    return [];
  }
};