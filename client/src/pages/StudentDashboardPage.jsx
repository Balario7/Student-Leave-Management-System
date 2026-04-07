import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Calendar from '../components/ui/calendar';
import { Button } from '../components/ui/button';
import { Sparkles, CalendarClock, AlertTriangle, CheckCircle2, Clock, XCircle, ArrowRight } from 'lucide-react';
import { getLeaveHistory } from '../features/leave/leave.api';

function StudentDashboardPage() {
  const [leaves, setLeaves] = useState([]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiReport, setAiReport] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLeaves = async () => {
      try {
        const studentId = window.localStorage.getItem('student-id') || 'local-student';
        const responseData = await getLeaveHistory(studentId);
        if (Array.isArray(responseData)) {
          setLeaves(responseData.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)));
        }
      } catch(e) {
        console.error(e);
      }
    };
    fetchLeaves();
  }, []);

  const latestLeave = leaves[0];

  const handleRescheduleExplanation = async () => {
    if (leaves.length === 0) {
      alert("No active leaves found to reschedule.");
      return;
    }
    
    setIsAiLoading(true);
    try {
      const latestLeave = leaves[leaves.length - 1];
      const response = await fetch('/api/ai/reschedule-review', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          leave: {
            fromDate: new Date(latestLeave.startDate).toLocaleDateString(),
            toDate: new Date(latestLeave.endDate).toLocaleDateString(),
            numberOfDays: latestLeave.days
          }
        })
      });
      
      const data = await response.json();
      if (data.ok && data.data) {
        setAiReport(data.data);
      } else {
        alert("Unable to fetch AI schedule review at this time.");
      }
    } catch (e) {
      console.error(e);
      alert("Error contacting the AI endpoint. Ensure your Groq API key is valid in .env.");
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-16 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl animate-in fade-in slide-in-from-bottom-8 duration-700">
        
        <div className="text-center mb-12">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-500 mb-3">
            Your Schedule
          </p>
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Academic Calendar
          </h1>
          <p className="mt-4 text-lg text-muted-foreground mx-auto max-w-2xl">
            Keep track of your classes and topics. Select a date or see your mapped rescheduled tasks safely curated by AI.
          </p>
        </div>

        {latestLeave && (
          <div className={`mb-12 rounded-[2.5rem] border p-8 shadow-xl flex flex-wrap items-center justify-between gap-6 animate-in slide-in-from-top-6 duration-700 ${
            latestLeave.status === 'pending' ? 'bg-amber-500/5 border-amber-500/20' :
            latestLeave.status === 'approved' ? 'bg-emerald-500/5 border-emerald-500/20' :
            latestLeave.status === 'on-hold' ? 'bg-blue-500/5 border-blue-500/20' :
            'bg-red-500/5 border-red-500/20'
          }`}>
            <div className="flex items-center gap-6">
              <div className={`w-16 h-16 rounded-3xl flex items-center justify-center shadow-inner ${
                latestLeave.status === 'pending' ? 'bg-amber-500/10 text-amber-600' :
                latestLeave.status === 'approved' ? 'bg-emerald-500/10 text-emerald-600' :
                latestLeave.status === 'on-hold' ? 'bg-blue-500/10 text-blue-600' :
                'bg-red-500/10 text-red-600'
              }`}>
                {latestLeave.status === 'pending' ? <Clock className="w-8 h-8 animate-spin-slow" /> :
                 latestLeave.status === 'approved' ? <CheckCircle2 className="w-8 h-8" /> :
                 latestLeave.status === 'on-hold' ? <AlertTriangle className="w-8 h-8" /> :
                 <XCircle className="w-8 h-8" />}
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                  Leave Application: {latestLeave.status === 'pending' ? 'Waiting for Approval' : latestLeave.status.charAt(0).toUpperCase() + latestLeave.status.slice(1)}
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {latestLeave.reason} • {new Date(latestLeave.startDate).toLocaleDateString()} to {new Date(latestLeave.endDate).toLocaleDateString()}
                </p>
              </div>
            </div>
            <Button 
              variant="outline" 
              onClick={() => navigate(`/leave/preview?leaveId=${latestLeave.id}`)}
              className="rounded-2xl px-6 h-12 font-bold group border-border hover:border-blue-500 transition-all"
            >
              View Application <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        )}
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Calendar Left View */}
          <div className="lg:col-span-7 flex justify-center w-full bg-card p-6 md:p-8 rounded-[2.5rem] shadow-2xl border border-border">
            <Calendar maxWidth="max-w-full" />
          </div>

          {/* AI Right View */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 rounded-3xl p-8 border border-blue-100 dark:border-blue-900/50 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                <Sparkles className="w-32 h-32 text-blue-600" />
              </div>

              <div className="flex items-center gap-3 mb-4 relative z-10">
                <div className="p-3 bg-blue-500/10 rounded-xl text-blue-600 dark:text-blue-400">
                  <CalendarClock className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-foreground">AI Rescheduler</h3>
              </div>
              
              <p className="text-sm text-muted-foreground mb-8 leading-relaxed relative z-10 w-11/12">
                Analyze your applied leaves to see exactly what you missed. The AI engine redistributes missing FSD, ML, and DS concepts so you stay perfectly on track.
              </p>
              
              <Button 
                onClick={handleRescheduleExplanation}
                disabled={isAiLoading || leaves.length === 0}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-xl shadow-blue-500/20 hover:-translate-y-1 transition-all group rounded-2xl h-14 font-bold text-base relative z-10"
              >
                {isAiLoading ? (
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 animate-spin text-blue-200" /> Analyzing Schedule...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform text-blue-200" /> 
                    Reschedule Explanation
                  </span>
                )}
              </Button>

              {leaves.length === 0 && !isAiLoading && (
                <p className="text-xs text-center text-blue-600/70 dark:text-blue-400/70 mt-3 font-medium relative z-10">
                  You need to apply for leave first to use this utility.
                </p>
              )}
            </div>

            {aiReport && (
              <div className="bg-card rounded-3xl p-8 border border-border shadow-xl animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="flex items-center gap-2 mb-6 border-b border-border pb-4">
                  <CheckCircle2 className="w-6 h-6 text-green-500" />
                  <h4 className="text-xl font-bold text-foreground">Recovery Plan</h4>
                </div>
                
                <div className="space-y-7">
                  <div>
                    <h5 className="text-sm font-bold text-foreground bg-muted w-fit px-3 py-1 rounded-lg mb-3 uppercase tracking-wide">Redistribution Strategy</h5>
                    <p className="text-sm text-muted-foreground leading-relaxed bg-muted/30 p-4 rounded-xl border border-border/50">{aiReport.explanation}</p>
                  </div>

                  <div>
                    <h5 className="text-sm font-bold text-foreground bg-muted w-fit px-3 py-1 rounded-lg mb-3 uppercase tracking-wide">Topics to Cover</h5>
                    <ul className="space-y-3 mt-2">
                      {aiReport.recoveryTips?.map((tip, idx) => (
                        <li key={idx} className="flex gap-3 text-sm text-muted-foreground bg-muted/20 p-3 rounded-xl border border-border/40">
                          <span className="text-blue-500 font-bold mt-0.5 opacity-80">{idx + 1}.</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {aiReport.scheduleRiskLevel && (
                    <div className="bg-orange-500/10 border border-orange-500/20 rounded-2xl p-5 flex gap-4 text-orange-700 dark:text-orange-400 mt-4">
                      <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-sm font-bold uppercase tracking-wider block mb-1">Risk Level: {aiReport.scheduleRiskLevel}</strong>
                        <p className="text-sm opacity-90 leading-relaxed">{aiReport.recommendedStudentNote}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default StudentDashboardPage;