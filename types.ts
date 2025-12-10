export enum MarketType {
  MERCADINHO = 'Mercadinho',
  SUPERMERCADO = 'Supermercado',
  MERCEARIA = 'Mercearia',
  HORTIFRUTI = 'Hortifruti',
  PADARIA = 'Padaria',
  ACOUGUE = 'Açougue',
  ADEGA = 'Adega/Bebidas',
  EMPORIO = 'Empório/Natural',
  CONVENIENCIA = 'Loja de Conveniência'
}

export enum ContactStatus {
  NAO_CONTATADO = 'Não Contatado',
  EM_NEGOCIACAO = 'Em Negociação',
  CLIENTE = 'Cliente',
  FECHADO = 'Fechado/Inativo'
}

export enum DataSource {
  GOOGLE_MAPS = 'Google Maps',
  IFOOD = 'iFood',
  MANUAL = 'Manual',
  SOLUTUDO = 'Solutudo'
}

export interface MarketEstablishment {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  whatsapp: string | null;
  socialLink: string | null;
  type: MarketType;
  status: ContactStatus;
  source: DataSource;
  lastUpdated: string;
}

export interface SearchFilters {
  state: string;
  city: string;
  neighborhood: string;
  type: MarketType | '';
}

export interface DashboardStats {
  total: number;
  newThisWeek: number;
  contactable: number;
  conversionRate: number;
}