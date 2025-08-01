import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { Response, TaskDetails, TaskCommentRequest, Priority, Status, User } from './types/types'
import { Value, TaskCreateRequest } from './types/types'

export const tasksApi = createApi({
  reducerPath: 'tasksApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: 'http://intravision-task.test01.intravision.ru/'
  }),
  tagTypes: ['Task'], // Определение типа тега
  
  endpoints: (builder) => ({
    getTenantGuid: builder.query<string, void>({
      query: () => 'api/Tenants',
      transformResponse: (response: string) => response
    }),

    getTasks: builder.query<Response, string>({
      query: (tenantguid) => `odata/tasks?tenantguid=${tenantguid}`,
      providesTags: ['Task'], // Указание на то, что этот endpoint предоставляет теги
    }),
    
    createTask: builder.mutation<number, { tenantguid: string; taskData: TaskCreateRequest }>({
      query: ({ tenantguid, taskData }) => ({
        url: `api/${tenantguid}/Tasks`,
        method: 'POST',
        body: taskData,
      }),
      invalidatesTags: ['Task'],
      transformResponse: (response: number) => response // API возвращает только ID
    }),

    getTaskDetails: builder.query<TaskDetails, { tenantguid: string; taskId: number }>({
      query: ({ tenantguid, taskId }) => `api/${tenantguid}/Tasks/${taskId}`,
    }),

    addComment: builder.mutation<Value, {
      tenantguid: string;
      taskId: number;
      comment: string;
      id: number;
      statusId: number;
      executorId: number;
    }>({
      query: ({ tenantguid, comment, id, statusId, executorId }) => ({
        url: `api/${tenantguid}/Tasks`,
        method: 'PUT',
        body: {
          id,
          comment,
          statusId,
          executorId
        } as TaskCommentRequest,
      }),
      invalidatesTags: ['Task'],
    }),

    getPriorities: builder.query<Priority[], string>({
      query: (tenantguid) => `api/${tenantguid}/Priorities`,
    }),
    
    getStatuses: builder.query<Status[], string>({
      query: (tenantguid) => `api/${tenantguid}/Statuses`,
    }),

    getUsers: builder.query<User[], string>({
      query: (tenantguid) => `api/${tenantguid}/Users`,
    }),
    
    updateTask: builder.mutation<Value, {
      tenantguid: string;
      taskData: {
        id: number;
        name?: string;
        description?: string;
        statusId?: number;
        priorityId?: number;
        executorId?: number;
      }
    }>({
      query: ({ tenantguid, taskData }) => ({
        url: `api/${tenantguid}/Tasks`,
        method: 'PUT',
        body: taskData,
      }),
      invalidatesTags: ['Task'],
    }),
  

  }),
})

export const { 
  useGetTenantGuidQuery,
  useGetTasksQuery,
  useLazyGetTasksQuery,
  useCreateTaskMutation,
  useGetTaskDetailsQuery,
  useLazyGetTaskDetailsQuery,
  useAddCommentMutation,
  useGetPrioritiesQuery,
  useGetStatusesQuery,
  useGetUsersQuery,
  useUpdateTaskMutation,
} = tasksApi
