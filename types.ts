
export enum TruckType {
  FROTISTA = 'FROTISTA',
  TERCEIRO = 'TERCEIRO'
}

export enum LoadStatus {
  PENDENTE = 'PENDENTE',
  EM_ANDAMENTO = 'EM_ANDAMENTO',
  CONCLUIDA = 'CONCLUIDA'
}

export interface Truck {
  id: string;
  plate: string;
  driverName: string;
  type: TruckType;
  lastDischargeTime: Date; // Usado para a prioridade da fila
  status: 'DISPONIVEL' | 'CARREGANDO' | 'EM_VIAGEM';
  currentLoadId?: string; // ID da carga sendo transportada atualmente
}

export interface Load {
  id: string;
  origin: string;
  destination: string;
  client: string;
  quantity: number;
  date: Date;
  status: LoadStatus;
  assignedTruckId?: string;
}

export interface DispatchRecord {
  id: string;
  loadId: string;
  truckId: string;
  dispatchTime: Date;
  finishTime?: Date; // Novo campo para data de descarga
  isCancelled?: boolean;
}
