import { useState, useEffect } from 'react'
import { 
  useGetTenantGuidQuery, 
  useLazyGetTasksQuery, 
  useCreateTaskMutation,
  useLazyGetTaskDetailsQuery 
} from '../tasksApi'
import { TaskDetails } from './TaskDetails'
import { CreateTaskForm } from './CreateTaskForm'
import { TasksTable } from './TasksTable'
import styles from './TasksList.module.scss'
import { ActvieSectionType } from '../types/types'

export const TasksList: React.FC = () => {
  const [isCreating, setIsCreating] = useState(false)
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null)
  const [activeSection, setActiveSection] = useState<ActvieSectionType>('tasks')
  
  const { data: tenantguid } = useGetTenantGuidQuery()
  const [fetchTasks, { data: tasks, isLoading, error }] = useLazyGetTasksQuery()
  const [createTask] = useCreateTaskMutation()
  const [fetchTaskDetails, { data: taskDetails, isFetching: isDetailsLoading }] = useLazyGetTaskDetailsQuery()

  useEffect(() => {
    if (tenantguid && activeSection === 'tasks') {
      fetchTasks(tenantguid);
    }
  }, [tenantguid, fetchTasks, activeSection]);

  const handleCreateTask = async (taskData: { 
      name: string; 
      description: string;
      statusId: number;
      priorityId: number;
    }) => {
    if (!tenantguid) return;
    try {
      // Создание заявки
      const createdTaskId = await createTask({ 
          tenantguid, 
          taskData: {
            ...taskData,
            taskTypeId: 1,
            serviceId: 1,
          }
        }).unwrap()

      // Сразу загружаются детали новой заявки (не дожидаясь обновления списка)
      setSelectedTaskId(createdTaskId)
      await fetchTaskDetails({ tenantguid, taskId: createdTaskId })
      
      // Обновление списка заявок (в фоне)
      fetchTasks(tenantguid)
      
      setIsCreating(false)
    } catch (error) {
      console.error('Ошибка при создании заявки:', error)
    }
  }

  const handleRowClick = (taskId: number) => {
    if (!tenantguid || selectedTaskId === taskId) return
    setSelectedTaskId(taskId)
    setIsCreating(false)
    fetchTaskDetails({ tenantguid, taskId })
  }

  const closeDetails = () => {
    setSelectedTaskId(null)
  }

    const renderContent = () => {
    switch (activeSection) {
      case 'knowledge':
        return <div className={styles.sectionContent}><h2>База знаний</h2></div>;
      case 'users':
        return <div className={styles.sectionContent}><h2>Пользователи</h2></div>;
      case 'assets':
        return <div className={styles.sectionContent}><h2>Активы</h2></div>;
      case 'settings':
        return <div className={styles.sectionContent}><h2>Настройки</h2></div>;
      case 'tasks':
      default:
        return (
          <>
            <div className={styles.searchContainer}>
              <input
                type="text"
                placeholder="Поиск ответа по базе знаний"
                className={styles.searchInput}
              />
              <button 
                className={styles.createButton}
                onClick={() => {
                  setIsCreating(!isCreating);
                  setSelectedTaskId(null);
                }}
                disabled={!!selectedTaskId}
              >
                {isCreating ? 'Отменить создание' : 'Создать заявку'}
              </button>
            </div>
            
            <div className={styles.tableWrapper}>
              {isLoading ? (
                <div className={styles.loading}>Загрузка списка заявок...</div>
              ) : error ? (
                <div className={styles.error}>
                  Ошибка: {'status' in error ? error.status : 'Не удалось загрузить заявки'}
                </div>
              ) : (
                <>
                  {tasks?.value && (
                    <TasksTable
                      tasks={tasks.value}
                      selectedTaskId={selectedTaskId}
                      onRowClick={handleRowClick}
                      isCreating={isCreating}
                    />
                  )}

                  {isCreating && tenantguid && (
                    <div className={styles.formOverlay}>
                      <CreateTaskForm
                        tenantguid={tenantguid}
                        onCreate={handleCreateTask}
                        onCancel={() => setIsCreating(false)}
                      />
                    </div>
                  )}

                  {selectedTaskId && taskDetails && tenantguid && (
                    <TaskDetails
                      taskDetails={taskDetails}
                      tenantguid={tenantguid}
                      selectedTaskId={selectedTaskId}
                      onClose={closeDetails}
                      refreshDetails={() => fetchTaskDetails({ tenantguid, taskId: selectedTaskId })}
                      isDetailsLoading={isDetailsLoading}
                      onRefreshDetails={() => fetchTaskDetails({ tenantguid, taskId: selectedTaskId })}
                    />
                  )}
                </>
              )}
            </div>
          </>
        );
    }
  };

  return (
    <>
      <div className={styles.container}>
        <div className={styles.sidebar}>
          <div 
            className={`${styles.menuItem} ${activeSection === 'tasks' ? styles.active : ''}`}
            onClick={() => setActiveSection('tasks')}
          >
            <span className={styles.menuIcon}>📋</span>
            <span className={styles.menuText}>Заявки</span>
          </div>
          <div 
            className={`${styles.menuItem} ${activeSection === 'knowledge' ? styles.active : ''}`}
            onClick={() => setActiveSection('knowledge')}
          >
            <span className={styles.menuIcon}>📚</span>
            <span className={styles.menuText}>База знаний</span>
          </div>
          <div 
            className={`${styles.menuItem} ${activeSection === 'users' ? styles.active : ''}`}
            onClick={() => setActiveSection('users')}
          >
            <span className={styles.menuIcon}>👥</span>
            <span className={styles.menuText}>Пользователи</span>
          </div>
          <div 
            className={`${styles.menuItem} ${activeSection === 'assets' ? styles.active : ''}`}
            onClick={() => setActiveSection('assets')}
          >
            <span className={styles.menuIcon}>💻</span>
            <span className={styles.menuText}>Активы</span>
          </div>
          <div 
            className={`${styles.menuItem} ${activeSection === 'settings' ? styles.active : ''}`}
            onClick={() => setActiveSection('settings')}
          >
            <span className={styles.menuIcon}>⚙️</span>
            <span className={styles.menuText}>Настройки</span>
          </div>
        </div>
        
        <div className={styles.mainContent}>
          {renderContent()}
        </div>
      </div>
    </>
  )
}
