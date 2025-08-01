import { useState } from 'react'
import { useGetPrioritiesQuery, useGetStatusesQuery } from '../tasksApi'
import styles from './CreateTaskForm.module.scss'

interface CreateTaskFormProps {
  tenantguid: string;
  onCreate: (taskData: { 
    name: string; 
    description: string;
    statusId: number;
    priorityId: number;
  }) => Promise<void>;
  onCancel: () => void;
}

export const CreateTaskForm: React.FC<CreateTaskFormProps> = ({ 
  tenantguid,
  onCreate,
  onCancel
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    statusId: 0,
    priorityId: 0
  })

  const { data: priorities = [] } = useGetPrioritiesQuery(tenantguid)
  const { data: statuses = [] } = useGetStatusesQuery(tenantguid)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: name.endsWith('Id') ? Number(value) : value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name.trim() || !formData.statusId || !formData.priorityId) return
    await onCreate(formData)
  }

  return (
    <div className={styles.formContainer}>
      <form onSubmit={handleSubmit} className={styles.taskForm}>
        <div className={styles.formGroup}>
          <input
            type="text"
            name="name"
            placeholder="Название заявки"
            value={formData.name}
            onChange={handleChange}
            required
            className={styles.formInput}
          />
        </div>
        <div className={styles.formGroup}>
          <textarea
            name="description"
            placeholder="Описание"
            value={formData.description}
            onChange={handleChange}
            className={styles.formTextarea}
          />
        </div>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <select
              name="statusId"
              value={formData.statusId}
              onChange={handleChange}
              className={styles.formSelect}
              required
            >
              <option value={0}>Выберите статус</option>
              {statuses.map(status => (
                <option key={status.id} value={status.id}>
                  {status.name}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.formGroup}>
            <select
              name="priorityId"
              value={formData.priorityId}
              onChange={handleChange}
              className={styles.formSelect}
              required
            >
              <option value={0}>Выберите приоритет</option>
              {priorities.map(priority => (
                <option key={priority.id} value={priority.id}>
                  {priority.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className={styles.formActions}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={onCancel}
          >
            Отмена
          </button>
          <button
            type="submit"
            className={styles.submitButton}
            disabled={!formData.name.trim() || !formData.statusId || !formData.priorityId}
          >
            Сохранить
          </button>
        </div>
      </form>
    </div>
  )
}
