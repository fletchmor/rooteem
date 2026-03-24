import { createContext, useContext, useState, useEffect } from "react";
import { DAYS, getTodayIndex } from "./utils";
export { getTodayIndex };

export const STUS = [
  { name: "Maya", age: 8 },
  { name: "Leo", age: 12 },
];

const makeDefaultRoutine = () => ({
  morning: [
    { name: "Wake up", allTeem: false, subtasks: [{n:"Get out of bed",m:2,d:"solo"},{n:"Stretch",m:2,d:"solo"},{n:"Use the bathroom",m:3,d:"solo"},{n:"Wash face",m:2,d:"solo"}] },
    { name: "Get ready", allTeem: false, subtasks: [{n:"Brush teeth",m:3,d:"solo"},{n:"Comb hair",m:2,d:"solo"},{n:"Get dressed",m:5,d:"teem"},{n:"Put on shoes",m:2,d:"solo"}] },
    { name: "Breakfast", allTeem: false, subtasks: [{n:"Sit at table",m:1,d:"solo"},{n:"Eat breakfast",m:15,d:"solo"},{n:"Clear plate",m:2,d:"solo"}] },
    { name: "Head out", allTeem: true, subtasks: [{n:"Check backpack",m:3,d:"teem"},{n:"Grab lunch",m:2,d:"teem"},{n:"Jacket",m:1,d:"teem"},{n:"Say goodbye",m:1,d:"teem"}] },
    { name: "Tidy room", allTeem: false, subtasks: [{n:"Make bed",m:3,d:"solo"},{n:"Pick up toys",m:5,d:"solo"},{n:"Put books away",m:3,d:"solo"}] },
  ],
  midday: [
    { name: "After school", allTeem: false, subtasks: [{n:"Unpack backpack",m:3,d:"solo"},{n:"Put away lunch box",m:2,d:"solo"},{n:"Change clothes",m:5,d:"solo"},{n:"Have a snack",m:10,d:"solo"}] },
    { name: "Homework time", allTeem: false, subtasks: [{n:"Gather supplies",m:3,d:"teem"},{n:"Review assignments",m:5,d:"teem"},{n:"Work 20 min",m:20,d:"solo"},{n:"Take a break",m:5,d:"solo"}] },
  ],
  evening: [
    { name: "Dinner", allTeem: false, subtasks: [{n:"Wash hands",m:2,d:"solo"},{n:"Set table",m:3,d:"solo"},{n:"Eat together",m:20,d:"solo"},{n:"Clear plate",m:2,d:"solo"}] },
    { name: "Wind down", allTeem: false, subtasks: [{n:"Pick up belongings",m:5,d:"solo"},{n:"Choose tomorrow's clothes",m:3,d:"solo"},{n:"Pack backpack",m:5,d:"solo"}] },
  ],
  night: [
    { name: "Bedtime routine", allTeem: false, subtasks: [{n:"Bath or shower",m:15,d:"teem"},{n:"Brush teeth",m:3,d:"solo"},{n:"Pajamas",m:3,d:"solo"},{n:"Pick a story",m:2,d:"solo"}] },
    { name: "Settle in", allTeem: false, subtasks: [{n:"Get into bed",m:2,d:"solo"},{n:"Lights dimmed",m:1,d:"solo"},{n:"Deep breaths",m:3,d:"solo"},{n:"Goodnight!",m:1,d:"solo"}] },
  ],
});

const initWeek = () => {
  const week = {};
  DAYS.forEach(d => { week[d] = makeDefaultRoutine(); });
  week["Sat"] = {
    morning: [
      { name: "Sleep in", allTeem: false, subtasks: [{n:"Rest",m:30,d:"solo"},{n:"Stretch",m:5,d:"solo"}] },
      { name: "Weekend breakfast", allTeem: true, subtasks: [{n:"Help cook",m:10,d:"teem"},{n:"Eat together",m:20,d:"teem"},{n:"Clean up",m:5,d:"teem"}] },
    ],
    midday: [
      { name: "Free play", allTeem: false, subtasks: [{n:"Choose activity",m:5,d:"solo"},{n:"Play",m:45,d:"solo"},{n:"Tidy up",m:5,d:"solo"}] },
      { name: "Math tutoring", allTeem: false, subtasks: [{n:"Review last week",m:5,d:"solo"},{n:"Practice problems",m:25,d:"teem"},{n:"Ask questions",m:10,d:"teem"}] },
    ],
    evening: [
      { name: "Family time", allTeem: false, subtasks: [{n:"Board game or movie",m:45,d:"solo"},{n:"Snack",m:10,d:"solo"}] },
    ],
    night: [
      { name: "Bedtime routine", allTeem: false, subtasks: [{n:"Bath or shower",m:15,d:"teem"},{n:"Brush teeth",m:3,d:"solo"},{n:"Pajamas",m:3,d:"solo"},{n:"Pick a story",m:2,d:"solo"}] },
    ],
  };
  week["Sun"] = week["Sat"];
  return week;
};

const initAllStus = () => {
  const data = {};
  STUS.forEach(stu => { data[stu.name] = initWeek(); });
  return data;
};

const RoutinesContext = createContext(null);

export const RoutinesProvider = ({ children }) => {
  const [allRoutines, setAllRoutines] = useState(() => {
    try {
      const saved = localStorage.getItem("rooteem_week_routines_v2");
      return saved ? JSON.parse(saved) : initAllStus();
    } catch { return initAllStus(); }
  });

  const [activeStu, setActiveStu] = useState(0);

  useEffect(() => {
    localStorage.setItem("rooteem_week_routines_v2", JSON.stringify(allRoutines));
  }, [allRoutines]);

  const stuName = STUS[activeStu].name;

  const weekRoutines = allRoutines[stuName] ?? initWeek();

  const setWeekRoutines = (updater) => {
    setAllRoutines(prev => ({
      ...prev,
      [stuName]: typeof updater === "function"
        ? updater(prev[stuName] ?? initWeek())
        : updater,
    }));
  };

  return (
    <RoutinesContext.Provider value={{ weekRoutines, setWeekRoutines, activeStu, setActiveStu, stus: STUS, allRoutines }}>
      {children}
    </RoutinesContext.Provider>
  );
};

export const useRoutines = () => useContext(RoutinesContext);
