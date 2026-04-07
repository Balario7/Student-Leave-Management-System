"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { getLeaveHistory } from "../../features/leave/leave.api";
import { getStudyPlan } from "../../features/plan/plan.api";

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
}

interface CalendarProps {
  initialDate?: Date;
  onDateSelect?: (date: Date) => void;
  showSelectedDateInfo?: boolean;
  className?: string;
  maxWidth?: string;
  studentId?: string;
}

const getClassesForDate = (date: Date, plan?: any) => {
  if (plan && plan.days) {
    const dateStr = date.toLocaleDateString('en-CA');
    const dayPlan = plan.days[dateStr];
    if (dayPlan && dayPlan.classes) {
      return {
        classes: dayPlan.classes,
        modifiedBy: dayPlan.modifiedBy,
        modifiedAt: dayPlan.modifiedAt
      };
    }
  }

  // Simple deterministic pseudo-random logic based on the date
  const seed = date.getFullYear() * 10000 + date.getMonth() * 100 + date.getDate();
  const subjects = ['Data Structures', 'Machine Learning', 'Database Systems', 'Cloud Computing', 'Web Development', 'Computer Networks', 'Operating Systems'];
  const topics = ['Introduction', 'Advanced Patterns', 'Project Work', 'Review Session', 'Final Exam Prep', 'Midterm Evaluation', 'Hands-on Lab'];
  
  const subject1 = subjects[(seed * 13) % subjects.length];
  const topic1 = topics[(seed * 17) % topics.length];
  const subject2 = subjects[(seed * 19) % subjects.length];
  const topic2 = topics[(seed * 23) % topics.length];
  
  return {
    classes: [
      { subject: subject1, topic: topic1 },
      { subject: subject2, topic: topic2 },
    ]
  };
};

const Calendar: React.FC<CalendarProps> = ({
  initialDate = new Date(),
  onDateSelect,
  showSelectedDateInfo = true,
  className = "",
  maxWidth = "max-w-2xl",
  studentId: propStudentId,
}) => {
  const [currentDate, setCurrentDate] = useState(initialDate);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [plan, setPlan] = useState<any>(null);

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const studentId = propStudentId || window.localStorage.getItem('student-id') || 'local-student';
        
        const [leavesData, planData] = await Promise.all([
          getLeaveHistory(studentId),
          getStudyPlan(studentId)
        ]);

        if (Array.isArray(leavesData)) {
          setLeaves(leavesData);
        }
        if (planData) {
          setPlan(planData);
        }
      } catch(e) {
        console.error(e);
      }
    };
    fetchData();
  }, [propStudentId]);

  const isDateOnLeave = (date: Date) => {
    return leaves.some(leave => {
      const start = new Date(leave.startDate);
      const end = new Date(leave.endDate);
      start.setHours(0,0,0,0);
      end.setHours(23,59,59,999);
      return date >= start && date <= end;
    });
  };

  const getDaysInMonth = (date: Date): CalendarDay[] => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    const days: CalendarDay[] = [];
    const today = new Date();

    for (let i = 0; i < 42; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);

      days.push({
        date: currentDate,
        isCurrentMonth: currentDate.getMonth() === month,
        isToday: currentDate.toDateString() === today.toDateString(),
        isSelected: selectedDate
          ? currentDate.toDateString() === selectedDate.toDateString()
          : false,
      });
    }

    return days;
  };

  const nextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
    );
  };

  const prevMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)
    );
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    onDateSelect?.(date);
  };

  const days = getDaysInMonth(currentDate);
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  return (
    <motion.div
      initial={{ scale: 0.9, y: 10, filter: "blur(10px)" }}
      animate={{ scale: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.5 }}
      className={cn(
        "bg-white rounded-2xl shadow-2xl p-8 w-full relative",
        maxWidth,
        className
      )}
    >
      {/* Header */}
      <motion.div
        initial={{ y: -10, filter: "blur(5px)" }}
        animate={{ y: 0, filter: "blur(0px)" }}
        className="flex items-center justify-between mb-8"
      >
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={prevMonth}
          className="p-2 rounded-full hover:bg-gray-100 transition-colors"
        >
          <ChevronLeft className="w-6 h-6 text-gray-700" />
        </motion.button>

        <motion.h1
          key={currentDate.getMonth()}
          initial={{ opacity: 0, y: 10, filter: "blur(5px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          className="text-3xl font-bold text-gray-800"
        >
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </motion.h1>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={nextMonth}
          className="p-2 rounded-full hover:bg-gray-100 transition-colors"
        >
          <ChevronRight className="w-6 h-6 text-gray-700" />
        </motion.button>
      </motion.div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1 mb-4">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <motion.div
            key={day}
            initial={{ opacity: 0, filter: "blur(3px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            className="p-3 text-center font-semibold text-gray-600"
          >
            {day}
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        <AnimatePresence mode="wait">
          {days.map((day, index) => (
            <motion.button
              key={`${day.date.toDateString()}-${index}`}
              initial={{ opacity: 0, scale: 0.8, filter: "blur(5px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.8, filter: "blur(5px)" }}
              transition={{ delay: index * 0.001 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleDateClick(day.date)}
              className={cn(
                "p-4 rounded-lg text-center transition-all duration-200 relative group",
                day.isCurrentMonth
                  ? "text-gray-800 hover:bg-blue-50"
                  : "text-gray-400 hover:bg-gray-50",
                day.isToday ? "bg-blue-500 !text-white hover:bg-blue-600 shadow-md" : "",
                day.isSelected && !day.isToday
                  ? "bg-blue-200 text-blue-800 hover:bg-blue-200"
                  : "",
                isDateOnLeave(day.date) ? "bg-red-100 text-red-800 hover:bg-red-200 border border-red-200 shadow-sm" : ""
              )}
            >
              {day.date.getDate()}

              {/* Hover Tooltip with Random Classes or Leave status */}
              <div className="absolute bottom-full left-1/2 z-50 mb-3 w-56 -translate-x-1/2 scale-50 opacity-0 transition-all duration-300 group-hover:scale-100 group-hover:opacity-100 bg-slate-900 border border-slate-700 text-white rounded-xl p-4 text-xs text-left shadow-2xl pointer-events-none">
                <div className="font-bold mb-2 border-b border-slate-700 pb-2 text-slate-300">{day.date.toDateString()}</div>
                {isDateOnLeave(day.date) ? (
                  <div className="flex flex-col items-center justify-center py-2">
                    <span className="font-bold text-red-400 text-base">🔴 On Leave</span>
                    <span className="text-slate-300 mt-1 text-center font-medium">Classes are automatically rescheduled</span>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {(() => {
                      const dayData = getClassesForDate(day.date, plan);
                      return (
                        <>
                          {dayData.classes.map((cls: any, idx: number) => (
                            <div key={idx} className="flex flex-col">
                              <span className="font-bold text-blue-400 text-[13px]">{cls.subject}</span>
                              <span className="text-slate-300">{cls.topic}</span>
                              {cls.description && (
                                <span className="text-slate-400 text-[10px] italic">{cls.description}</span>
                              )}
                            </div>
                          ))}
                          {dayData.modifiedBy && (
                            <div className="mt-2 pt-2 border-t border-slate-700 text-[10px] text-emerald-400 flex items-center gap-1.5">
                              <div className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
                              Modified by {dayData.modifiedBy}
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                )}
                {/* Arrow */}
                <div className="absolute left-1/2 top-full -translate-x-1/2 border-[6px] border-transparent border-t-slate-900" />
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      {/* Selected Date Info */}
      {showSelectedDateInfo && selectedDate && (
        <motion.div
          initial={{ opacity: 0, y: 10, filter: "blur(5px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          className="mt-8 p-6 bg-gray-50 border border-gray-100 rounded-xl"
        >
          <p className="text-gray-700 font-medium">
            Selected:{" "}
            <span className="text-blue-600 font-semibold">{selectedDate.toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}</span>
          </p>
        </motion.div>
      )}
    </motion.div>
  );
};

export default Calendar;
