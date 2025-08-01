import { useState } from 'react'
import { useAddCommentMutation } from '../tasksApi'
import styles from './TaskComments.module.scss'

interface TaskCommentsProps {
  tenantguid: string;
  taskId: number;
  taskDetails: {
    id: number;
    statusId: number;
    executorId: number;
  };
  lifetimeItems: {
    id: number;
    userName: string;
    createdAt: string;
    comment?: string;
    fieldName?: string;
    oldFieldValue?: string;
    newFieldValue?: string;
  }[];
  refreshDetails: () => void;
}

export const TaskComments: React.FC<TaskCommentsProps> = ({
  tenantguid,
  taskId,
  taskDetails,
  lifetimeItems,
  refreshDetails,
}) => {
  const [newComment, setNewComment] = useState('')
  const [addComment, { isLoading }] = useAddCommentMutation()

  const handleAddComment = async () => {
    if (!newComment.trim()) return
    
    try {
      await addComment({
        tenantguid,
        taskId,
        comment: newComment,
        id: taskDetails.id,
        statusId: taskDetails.statusId,
        executorId: taskDetails.executorId
      }).unwrap()

      setNewComment('')
      refreshDetails()
    } catch (err) {
      console.error('Ошибка при добавлении комментария:', err)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('ru-RU')
  }

  return (
    <div className={styles.commentsContainer}>
      <div className={styles.commentsHistory}>
        <h4>История изменений и комментарии</h4>
        {lifetimeItems.length === 0 ? (
          <div className={styles.noComments}>Нет комментариев</div>
        ) : (
          <div className={styles.historyList}>
            {lifetimeItems
              .filter(item => item.comment || item.fieldName)
              .map(item => (
                <div key={item.id} className={styles.historyItem}>
                  <div className={styles.historyHeader}>
                    <span className={styles.historyUser}>{item.userName}</span>
                    <span className={styles.historyDate}>{formatDate(item.createdAt)}</span>
                    <span className={styles.historyType}>
                      {item.fieldName ? 'Изменение' : 'Комментарий'}
                    </span>
                  </div>
                  {item.comment && (
                    <div className={styles.historyComment}>
                      {item.comment}
                    </div>
                  )}
                  {item.fieldName && (
                    <div className={styles.historyChange}>
                      Изменено поле <strong>{item.fieldName}</strong>: 
                      <span className={styles.oldValue}> {item.oldFieldValue}</span> → 
                      <span className={styles.newValue}> {item.newFieldValue}</span>
                    </div>
                  )}
                </div>
              ))
            }
          </div>
        )}
      </div>

      <div className={styles.commentForm}>
        <h4>Добавить комментарий</h4>
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Введите ваш комментарий..."
          className={styles.commentInput}
          disabled={isLoading}
        />
        <button
          onClick={handleAddComment}
          disabled={!newComment.trim() || isLoading}
          className={styles.commentButton}
        >
          {isLoading ? 'Отправка...' : 'Отправить комментарий'}
        </button>
      </div>
    </div>
  )
}
