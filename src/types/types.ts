// Сгенерировано с помощью https://transform.tools/json-to-typescript

export interface Response {
  "@odata.context": string
  value: Value[]
}

export interface Value {
  id: number
  name: string
  description: string
  createdAt: string
  updatedAt: string
  price: number
  taskTypeId: number
  taskTypeName: string
  statusId: number
  statusName: string
  statusRgb: string
  priorityId: number
  priorityName: string
  serviceId: number
  serviceName: string
  resolutionDatePlan: string
  initiatorId: number
  initiatorName: string
  executorId: number
  executorName: string
  executorGroupId: number
  executorGroupName: string
  tags: Tag[]
}

export interface Tag {
  id: number
  name: string
}

export interface TaskCreateRequest {
  name: string;
  description: string;
  comment?: string;
  price?: number;
  taskTypeId?: number;
  statusId?: number;
  priorityId?: number;
  serviceId?: number;
  resolutionDatePlan?: string;
  tags?: number[];
  initiatorId?: number;
  executorId?: number;
  executorGroupId?: number;
}

export interface TaskDetails {
  id: number;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  price: number;
  taskTypeId: number;
  taskTypeName: string;
  statusId: number;
  statusName: string;
  statusRgb: string;
  priorityId: number;
  priorityName: string;
  serviceId: number;
  serviceName: string;
  resolutionDatePlan: string;
  tags: Tag[];
  initiatorId: number;
  initiatorName: string;
  executorId: number;
  executorName: string;
  executorGroupId: number;
  executorGroupName: string;
  lifetimeItems: LifetimeItem[];
}

export interface Tag {
  id: number;
  name: string;
}

export interface LifetimeItem {
  id: number;
  userName: string;
  lifetimeType: number;
  createdAt: string;
  comment: string;
  fieldName?: string;
  oldFieldValue?: string;
  newFieldValue?: string;
}

export interface TaskCommentRequest {
  id: number;
  comment: string;
  statusId: number;
  executorId: number;
  name?: string;
  description?: string;
  price?: number;
  taskTypeId?: number;
  priorityId?: number; 
  serviceId?: number;
  resolutionDatePlan?: string;
  tags?: number[];
  initiatorId?: number;
  executorGroupId?: number;
}


export interface Priority {
  id: number;
  name: string;
  rgb: string;
}

export interface Status {
  id: number;
  name: string;
  rgb: string;
}

export interface User {
  id: number;
  name: string;
}

export type ActvieSectionType = 'tasks' | 'knowledge' | 'users' | 'assets' | 'settings'
