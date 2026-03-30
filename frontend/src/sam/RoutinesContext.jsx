import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { DAYS } from "./utils";
import { api } from "./api";
export { getTodayIndex } from "./utils";

const RoutinesContext = createContext(null);

export const RoutinesProvider = ({ children }) => {
  const [stus, setStus] = useState([]);
  const [activeStuIdx, setActiveStuIdx] = useState(0);
  const [allRoutines, setAllRoutines] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getStus()
      .then(({ stus }) => {
        setStus(stus);
        return Promise.all(
          stus.map(stu =>
            api.getTasks(stu.id).then(({ tasks }) => ({ stuId: stu.id, tasks }))
          )
        );
      })
      .then(results => {
        const routines = {};
        results.forEach(({ stuId, tasks }) => {
          routines[stuId] = buildRoutineMap(tasks);
        });
        setAllRoutines(routines);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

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
      ['morning','midday','evening','night'].forEach(block => {
        map[day][block].sort((a, b) => a.order - b.order);
      });
    });
    return map;
  };

  const activeStu = stus[activeStuIdx] ?? null;
  const weekRoutines = activeStu ? (allRoutines[activeStu.id] ?? {}) : {};

  const setWeekRoutines = (updater) => {
    if (!activeStu) return;
    setAllRoutines(prev => ({
      ...prev,
      [activeStu.id]: typeof updater === "function"
        ? updater(prev[activeStu.id] ?? {})
        : updater,
    }));
  };

  const createTask = useCallback(async (day, block, taskData) => {
    if (!activeStu) return;
    const { task } = await api.createTask(activeStu.id, {
      day, block, order: 0, allTeem: false, subtasks: [], ...taskData,
    });
    setAllRoutines(prev => {
      const stuRoutines = { ...prev[activeStu.id] };
      stuRoutines[day] = { ...stuRoutines[day] };
      stuRoutines[day][block] = [...(stuRoutines[day][block] ?? []), task];
      return { ...prev, [activeStu.id]: stuRoutines };
    });
    return task;
  }, [activeStu]);

  const updateTask = useCallback(async (taskId, updates) => {
    if (!activeStu) return;
    const { task } = await api.updateTask(taskId, updates);
    setAllRoutines(prev => {
      const stuRoutines = { ...prev[activeStu.id] };
      stuRoutines[task.day] = { ...stuRoutines[task.day] };
      stuRoutines[task.day][task.block] = stuRoutines[task.day][task.block].map(t =>
        t.id === taskId ? task : t
      );
      return { ...prev, [activeStu.id]: stuRoutines };
    });
    return task;
  }, [activeStu]);

  const deleteTask = useCallback(async (taskId, day, block) => {
    if (!activeStu) return;
    await api.deleteTask(taskId);
    setAllRoutines(prev => {
      const stuRoutines = { ...prev[activeStu.id] };
      stuRoutines[day] = { ...stuRoutines[day] };
      stuRoutines[day][block] = stuRoutines[day][block].filter(t => t.id !== taskId);
      return { ...prev, [activeStu.id]: stuRoutines };
    });
  }, [activeStu]);

  return (
    <RoutinesContext.Provider value={{
      stus,
      setStus,
      activeStu: activeStuIdx,
      setActiveStu: setActiveStuIdx,
      weekRoutines,
      setWeekRoutines,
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
