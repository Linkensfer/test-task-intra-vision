import { useState } from 'react'
import { 
  useGetStatusesQuery,
  useGetPrioritiesQuery,
  useGetUsersQuery,
  useUpdateTaskMutation
} from '../tasksApi'
import { TaskComments } from './TaskComments'
import styles from './TaskDetails.module.scss'

interface TaskDetailsProps {
  taskDetails: {
    id: number;
    name: string;
    description: string;
    createdAt: string;
    updatedAt: string;
    statusId: number;
    statusName: string;
    statusRgb: string;
    executorId: number;
    executorName: string;
    priorityName: string;
    priorityId: number;
    taskTypeName: string;
    serviceName: string;
    initiatorName: string;
    executorGroupName: string;
    resolutionDatePlan: string;
    tags: { id: number; name: string }[];
    lifetimeItems: {
      id: number;
      userName: string;
      createdAt: string;
      comment?: string;
      fieldName?: string;
      oldFieldValue?: string;
      newFieldValue?: string;
    }[];
  };
  tenantguid: string | undefined;
  selectedTaskId: number;
  onClose: () => void;
  refreshDetails: () => void;
  isDetailsLoading: boolean;
  onRefreshDetails: () => void;
}

export const TaskDetails: React.FC<TaskDetailsProps> = ({
  taskDetails,
  tenantguid,
  selectedTaskId,
  onClose,
  isDetailsLoading,
  onRefreshDetails,
}) => {
  const [isEditing, setIsEditing] = useState(false)
  const [editedData, setEditedData] = useState({
    statusId: taskDetails.statusId,
    priorityId: taskDetails.priorityId,
    executorId: taskDetails.executorId
  })

  const { data: statuses = [] } = useGetStatusesQuery(tenantguid || '')
  const { data: priorities = [] } = useGetPrioritiesQuery(tenantguid || '')
  const { data: users = [] } = useGetUsersQuery(tenantguid || '')
  const [updateTask, { isLoading }] = useUpdateTaskMutation()

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('ru-RU')
  }

  const handleEditToggle = () => {
    setIsEditing(!isEditing)
    if (!isEditing) {
      setEditedData({
        statusId: taskDetails.statusId,
        priorityId: taskDetails.priorityId,
        executorId: taskDetails.executorId
      })
    }
  }

  const handleFieldChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target
    setEditedData(prev => ({ 
      ...prev, 
      [name]: value ? Number(value) : null 
    }))
  }

  const handleSaveChanges = async () => {
    if (!tenantguid) return
    
    try {
      await updateTask({
        tenantguid,
        taskData: {
          id: selectedTaskId,
          statusId: editedData.statusId,
          priorityId: editedData.priorityId,
          executorId: editedData.executorId
        }
      }).unwrap()
      
      onRefreshDetails()
      setIsEditing(false)
    } catch (error) {
      console.error('Ошибка при обновлении заявки:', error)
    }
  }

  if (isDetailsLoading) {
    return <div className={styles.loading}>Загрузка деталей заявки...</div>
  }

return (
    <div className={styles.overlayPanel}>
      <div className={styles.detailsForm}>
        <div className={styles.detailsHeader}>
          <h3>Заявка #{taskDetails.id}: {taskDetails.name}</h3>
          <div>
            {isEditing ? (
              <>
                <button 
                  onClick={handleSaveChanges}
                  disabled={isLoading}
                  className={styles.saveButton}
                >
                  {isLoading ? 'Сохранение...' : 'Сохранить'}
                </button>
                <button 
                  onClick={handleEditToggle}
                  disabled={isLoading}
                  className={styles.cancelButton}
                >
                  Отмена
                </button>
              </>
            ) : (
              <button 
                onClick={handleEditToggle}
                className={styles.editButton}
              >
                Редактировать
              </button>
            )}
            <button 
              onClick={onClose}
              className={styles.closeButton}
              disabled={isLoading}
            >
              ×
            </button>
          </div>
        </div>
        
        <div className={styles.detailsContent}>
          <div className={styles.detailsSection}>
            <h4>Описание</h4>
            <p>{taskDetails.description || 'Нет описания'}</p>
          </div>

          <div className={styles.detailsSection}>
            <h4>Основная информация</h4>
            <div className={styles.detailsGrid}>
              <div>
                <span className={styles.detailLabel}>Статус:</span>
                {isEditing ? (
                  <select
                    name="statusId"
                    value={editedData.statusId}
                    onChange={handleFieldChange}
                    className={styles.editSelect}
                    disabled={isLoading}
                  >
                    {statuses.map(status => (
                      <option key={status.id} value={status.id}>
                        {status.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span 
                    className={styles.statusBadge} 
                    style={{ backgroundColor: taskDetails.statusRgb }}
                  >
                    {taskDetails.statusName}
                  </span>
                )}
              </div>

              <div>
                <span className={styles.detailLabel}>Приоритет:</span>
                {isEditing ? (
                  <select
                    name="priorityId"
                    value={editedData.priorityId}
                    onChange={handleFieldChange}
                    className={styles.editSelect}
                    disabled={isLoading}
                  >
                    {priorities.map(priority => (
                      <option key={priority.id} value={priority.id}>
                        {priority.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span>{taskDetails.priorityName}</span>
                )}
              </div>

              <div>
                <span className={styles.detailLabel}>Исполнитель:</span>
                {isEditing ? (
                  <select
                    name="executorId"
                    value={editedData.executorId || ''}
                    onChange={handleFieldChange}
                    className={styles.editSelect}
                    disabled={isLoading}
                  >
                    <option value="">Не назначен</option>
                    {users.map(user => (
                      <option key={user.id} value={user.id}>
                        {user.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span>{taskDetails.executorName || 'Не назначен'}</span>
                )}
              </div>

              <div>
                <span className={styles.detailLabel}>Тип:</span>
                <span>{taskDetails.taskTypeName}</span>
              </div>

              <div>
                <span className={styles.detailLabel}>Сервис:</span>
                <span>{taskDetails.serviceName}</span>
              </div>

              <div>
                <span className={styles.detailLabel}>Инициатор:</span>
                <span>{taskDetails.initiatorName}</span>
              </div>

              <div>
                <span className={styles.detailLabel}>Группа исполнителя:</span>
                <span>{taskDetails.executorGroupName || 'Не назначена'}</span>
              </div>

              <div>
                <span className={styles.detailLabel}>Планируемая дата решения:</span>
                <span>{formatDate(taskDetails.resolutionDatePlan)}</span>
              </div>

              <div>
                <span className={styles.detailLabel}>Создана:</span>
                <span>{formatDate(taskDetails.createdAt)}</span>
              </div>

              <div>
                <span className={styles.detailLabel}>Обновлена:</span>
                <span>{formatDate(taskDetails.updatedAt)}</span>
              </div>
            </div>
          </div>

          {taskDetails.tags.length > 0 && (
            <div className={styles.detailsSection}>
              <h4>Теги</h4>
              <div className={styles.tagsContainer}>
                {taskDetails.tags.map(tag => (
                  <span key={tag.id} className={styles.tag}>
                    {tag.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {tenantguid && (
          <TaskComments
            tenantguid={tenantguid}
            taskId={selectedTaskId}
            taskDetails={{
              id: taskDetails.id,
              statusId: isEditing ? editedData.statusId : taskDetails.statusId,
              executorId: isEditing ? editedData.executorId : taskDetails.executorId
            }}
            lifetimeItems={taskDetails.lifetimeItems}
            refreshDetails={onRefreshDetails}
          />
        )}
      </div>
    </div>
  )
}
