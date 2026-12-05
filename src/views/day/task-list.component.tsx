import { TaskRow } from "@/components/task-row.component";
import type { TaskActions } from "@/hooks/task-actions.hook";
import { rowKey } from "@/hooks/task-actions.hook";
import type { DayTask } from "@/types/task.types";
import { Title } from "@/ui";

/** Props of {@link TaskList}. */
export interface TaskListProps {
  /** Tasks without a start time, shown first. */
  anytime: readonly DayTask[];
  /** Tasks with a start time, shown below the anytime tasks. */
  scheduled: readonly DayTask[];
  openRow: string | null;
  onToggleRow: (key: string) => void;
  actions: TaskActions;
}

/** The day's tasks in one section with done/total progress: anytime tasks on top, scheduled tasks below. */
export function TaskList({ anytime, scheduled, openRow, onToggleRow, actions }: TaskListProps) {
  const total = anytime.length + scheduled.length;
  const done = [...anytime, ...scheduled].filter((task) => task.done).length;

  const renderRows = (tasks: readonly DayTask[]) =>
    tasks.map((task) => {
      const key = rowKey(task);
      return (
        <TaskRow
          key={key}
          task={task}
          expanded={openRow === key}
          onToggleExpanded={() => onToggleRow(key)}
          onToggleDone={() => actions.toggleDone(task)}
          onEdit={() => actions.edit(task)}
          onMoveToTomorrow={() => actions.moveToTomorrow(task)}
          onDelete={() => actions.remove(task)}
        />
      );
    });

  return (
    <section className="task-list" aria-label="Tasks">
      <div className="task-list__header">
        <Title size="3">Tasks</Title>
        <Title size="3">
          {done}/{total}
        </Title>
      </div>
      {anytime.length > 0 ? <ul className="task-list__items">{renderRows(anytime)}</ul> : null}
      {scheduled.length > 0 ? (
        <ul className="task-list__items task-list__items--scheduled">{renderRows(scheduled)}</ul>
      ) : null}
    </section>
  );
}
