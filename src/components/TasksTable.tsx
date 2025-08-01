import { Value } from '../types/types'
import styles from './TasksTable.module.scss'

interface TasksTableProps {
  tasks: Value[];
  selectedTaskId: number | null;
  onRowClick: (taskId: number) => void;
  isCreating?: boolean;
}

export const TasksTable: React.FC<TasksTableProps> = ({
  tasks,
  selectedTaskId,
  onRowClick,
  isCreating = false,
}) => {
  return (
    <table className={styles.tasksTable}>
      <thead>
        <tr>
          <th>ID</th>
          <th>Название</th>
          {!isCreating && (
            <>
              <th>Статус</th>
              <th>Исполнитель</th>
            </>
          )}
        </tr>
      </thead>
      <tbody>
        {tasks.map((task) => (
          <tr 
            key={task.id}
            onClick={() => onRowClick(task.id)}
            className={`${styles.taskRow} ${selectedTaskId === task.id ? styles.selectedRow : ''}`}
          >
            <td>{task.id}</td>
            <td>{task.name}</td>
            {!isCreating && (
              <>
                <td>
                  <span 
                    className={styles.statusBadge} 
                    style={{ backgroundColor: task.statusRgb }}
                  >
                    {task.statusName}
                  </span>
                </td>
                <td>{task.executorName || 'Не назначен'}</td>
              </>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
