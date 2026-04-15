import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { DAYS, getWeekStart } from "./utils";
import { api } from "./api";
export { getTodayIndex, getWeekStart } from "./utils";

const RoutinesContext = createContext(null);

const buildRoutineMap = (tasks) => {
  const map = {};
  DAYS.forEach(day => {
    map[day] = { morning: [], midday: [], evening: [], night: [] };
  });
  tasks.forEach(task => {
    if (map[task.day] && map[task.day][task.block]) {
      map[task.day][task.block].push(task);
    }
  });
  DAYS.forEach(day => {
    ['morning', 'midday', 'evening', 'night'].forEach(block => {
      map[day][block].sort((a, b) => a.order - b.order);
    });
  });
  return map;
};

export const RoutinesProvider = ({ children }) => {
  const [stus, setStus] = useState([]);
  const [activeStuIdx, setActiveStuIdx] = useState(0);
  const [allRoutines, setAllRoutines] = useState({});
  const [activeWeekStart, setActiveWeekStart] = useState(getWeekStart());
  const [loading, setLoading] = useState(true);

  // Load stus once on mount
  useEffect(() => {
    api.getStus()
      .then(({ stus }) => setStus(stus))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const activeStu = stus[activeStuIdx] ?? null;

  // Re-fetch tasks whenever the active stu or active week changes
  useEffect(() => {
    if (!activeStu) return;
    api.getTasks(activeStu.id, { weekStart: activeWeekStart })
      .then(({ tasks }) => {
        setAllRoutines(prev => ({
          ...prev,
          [activeStu.id]: {
            ...(prev[activeStu.id] ?? {}),
            [activeWeekStart]: buildRoutineMap(tasks),
          },
        }));
      })
      .catch(console.error);
  }, [activeStu?.id, activeWeekStart]);

  // weekRoutines: the active week's day->block->tasks map for the active stu
  const weekRoutines = activeStu
    ? (allRoutines[activeStu.id]?.[activeWeekStart] ?? {})
    : {};

  const setWeekRoutines = (updater) => {
    if (!activeStu) return;
    setAllRoutines(prev => ({
      ...prev,
      [activeStu.id]: {
        ...(prev[activeStu.id] ?? {}),
        [activeWeekStart]: typeof updater === "function"
          ? updater(prev[activeStu.id]?.[activeWeekStart] ?? {})
          : updater,
      },
    }));
  };

  const createTask = useCallback(async (day, block, taskData) => {
    if (!activeStu) return;
    const { task } = await api.createTask(activeStu.id, {
      day,
      block,
      weekStart: activeWeekStart,
      order: 0,
      allTeem: false,
      subtasks: [],
      ...taskData,
    });
    setAllRoutines(prev => {
      const stuRoutines = { ...(prev[activeStu.id] ?? {}) };
      const weekData = { ...(stuRoutines[activeWeekStart] ?? {}) };
      weekData[day] = { ...(weekData[day] ?? {}) };
      weekData[day][block] = [...(weekData[day][block] ?? []), task];
      stuRoutines[activeWeekStart] = weekData;
      return { ...prev, [activeStu.id]: stuRoutines };
    });
    return task;
  }, [activeStu?.id, activeWeekStart]);

  const updateTask = useCallback(async (taskId, updates) => {
    if (!activeStu) return;
    const { task } = await api.updateTask(taskId, updates);
    setAllRoutines(prev => {
      const stuRoutines = { ...(prev[activeStu.id] ?? {}) };
      const weekData = { ...(stuRoutines[activeWeekStart] ?? {}) };
      weekData[task.day] = { ...(weekData[task.day] ?? {}) };
      weekData[task.day][task.block] = weekData[task.day][task.block].map(t =>
        t.id === taskId ? task : t
      );
      stuRoutines[activeWeekStart] = weekData;
      return { ...prev, [activeStu.id]: stuRoutines };
    });
    return task;
  }, [activeStu?.id, activeWeekStart]);

  const deleteTask = useCallback(async (taskId, day, block) => {
    if (!activeStu) return;
    await api.deleteTask(taskId);
    setAllRoutines(prev => {
      const stuRoutines = { ...(prev[activeStu.id] ?? {}) };
      const weekData = { ...(stuRoutines[activeWeekStart] ?? {}) };
      weekData[day] = { ...(weekData[day] ?? {}) };
      weekData[day][block] = weekData[day][block].filter(t => t.id !== taskId);
      stuRoutines[activeWeekStart] = weekData;
      return { ...prev, [activeStu.id]: stuRoutines };
    });
  }, [activeStu?.id, activeWeekStart]);

  return (
    <RoutinesContext.Provider value={{
      stus,
      setStus,
      activeStu: activeStuIdx,
      setActiveStu: setActiveStuIdx,
      weekRoutines,
      setWeekRoutines,
      activeWeekStart,
      setActiveWeekStart,
      createTask,
      updateTask,
      deleteTask,
      allRoutines,
      loading,
    }}>
      {children}
    </RoutinesContext.Provider>
  );
};

export const useRoutines = () => useContext(RoutinesContext);
