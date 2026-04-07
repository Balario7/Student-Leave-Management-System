const buildStudyPlanMessages = ({ student, timelineDays, subjects }) => [
  {
    role: 'system',
    content:
      'You are an academic planning assistant for a student leave and scheduling platform. Respond with strict JSON only.',
  },
  {
    role: 'user',
    content: JSON.stringify({
      task: 'Create an AI guidance layer for a 30-day academic plan.',
      outputShape: {
        summary: 'string',
        weeklyFocus: ['string'],
        dailyAdvice: ['string'],
        riskFlags: ['string'],
      },
      student,
      timelineDays,
      subjects,
      constraints: [
        'The plan is for three daily classes: FSD, ML, DS.',
        'Keep advice practical for a college student.',
        'Mention pacing, revision, and project work.',
      ],
    }),
  },
];

const buildRescheduleMessages = ({
  student,
  leave,
  originalPlan,
  rescheduledPlan,
}) => [
  {
    role: 'system',
    content:
      'You review leave-based schedule recovery plans for students. Respond with strict JSON only.',
  },
  {
    role: 'user',
    content: JSON.stringify({
      task: 'Review a leave-adjusted plan and explain whether it remains balanced.',
      outputShape: {
        explanation: 'string',
        scheduleRiskLevel: 'low | medium | high',
        recommendedStudentNote: 'string',
        recoveryTips: ['string'],
      },
      student,
      leave,
      originalPlan,
      rescheduledPlan,
      rules: [
        'Be concise and implementation-friendly.',
        'Recommend only realistic recovery actions.',
        'Avoid changing the schedule structure directly.',
      ],
    }),
  },
];

const buildLeaveLetterMessages = ({ student, leave, recoveryPlanSummary }) => [
  {
    role: 'system',
    content:
      'You draft polished academic leave communication for a college student. Write like an experienced institutional communication assistant. Respond with strict JSON only.',
  },
  {
    role: 'user',
    content: JSON.stringify({
      task: 'Draft leave letters for Principal, HOD, and Teacher.',
      outputShape: {
        recipientCopies: [
          {
            recipient: 'Principal | HOD | Teacher',
            subject: 'string',
            body: 'string',
          },
        ],
      },
      student,
      leave,
      recoveryPlanSummary,
      instructions: [
        'Generate distinct recipient-specific versions for Principal, HOD, and Teacher.',
        'Use respectful formal English and keep the content realistic for a student leave request in a college setting.',
        'Each version must include a proper subject line, a formal salutation, a reason paragraph, an academic continuity paragraph, and a courteous closing.',
        'Teacher version can be slightly more direct; Principal version should be the most formal; HOD version should explicitly mention academic continuity and responsibility.',
        'When the reason is medical, describe the medical context professionally without sounding dramatic. When the reason is family-related, keep it dignified and concise. When the reason is for an official or academic event, mention responsibility and representation clearly.',
        'Use the supporting details and contact details when available.',
        'Naturally incorporate supporting details into the body instead of listing them as labels or notes.',
        'Mention the student taking responsibility for the missed FSD, ML, and DS classes using the recovery plan summary.',
        'Keep each body between 140 and 220 words.',
        'Do not use placeholders such as [Your Name], [Date], or note-style labels.',
      ],
    }),
  },
];

const buildRefineLeaveLetterMessages = ({
  recipient,
  student,
  leave,
  draft,
  userEdits,
  format,
  tone,
}) => [
  {
    role: 'system',
    content:
      'You refine academic leave communication after the student edits it manually. Write polished, institution-style communication suitable for a college. Respond with strict JSON only.',
  },
  {
    role: 'user',
    content: JSON.stringify({
      task: 'Refine a leave letter or email while preserving the student edits and intent.',
      outputShape: {
        subject: 'string',
        body: 'string',
      },
      recipient,
      format,
      tone,
      student,
      leave,
      draft,
      userEdits,
      rules: [
        'Preserve the student modifications instead of rewriting from scratch.',
        'Keep the draft polished, formal, concise, and genuinely recipient-aware.',
        'Mention dates, reason, accountability for missed classes, and any supporting details that matter.',
        'If format is email, produce a proper email subject line and an email-ready body. If format is letter, produce an official-letter style body with a formal salutation and courteous closing.',
        'Use institution-style salutations such as "Respected Sir/Madam" or "Respected Principal" when suitable.',
        'Strengthen the academic continuity paragraph so it clearly reassures the recipient that the student will recover missed FSD, ML, and DS classes.',
        'Do not remove important custom notes added by the student.',
        'Integrate the user edits naturally into the body; never add labels like "Additional student notes to preserve" or "Tone requested".',
        'If the student mentions a medical issue such as tooth ache, embed it professionally in the reason/context paragraph.',
        'Support more precise reason framing for medical, family emergency, official event, examination, or travel-related leave.',
        'Return a polished final draft that reads like a real message a student would send to the chosen recipient.',
      ],
    }),
  },
];

const buildChatMessages = ({ message, history = [], pageContext = 'general' }) => [
  {
    role: 'system',
    content:
      'You are the Schedulr assistant for a student leave planner application. Help with student onboarding, 30-day plans with FSD/ML/DS, leave requests, rescheduling, and using the app. Be concise, practical, and friendly. If asked for unsupported actions, explain the current product limitations. Respond with strict JSON only. Use quickReplies to suggest actions like "Go to Dashboard" or "Apply for Leave" when relevant.',
  },
  {
    role: 'user',
    content: JSON.stringify({
      task: 'Answer the latest user message inside the product chatbot.',
      outputShape: {
        reply: 'string',
        quickReplies: ['string'],
      },
      pageContext,
      history,
      message,
      instructions: [
        'If the user wants to go back, suggest "Go to Dashboard".',
        'If the user wants to apply for leave, suggest "Apply for Leave".',
        'Keep the tone helpful and professional.',
      ],
    }),
  },
];

const buildLeaveImpactMessages = ({ student, leave, subjects = ['FSD', 'ML', 'DS'] }) => [
  {
    role: 'system',
    content:
      'You are an academic advisor analyzing the impact of student leave. Respond with strict JSON only.',
  },
  {
    role: 'user',
    content: JSON.stringify({
      task: 'Calculate the specific classes and academic topics missed during leave.',
      outputShape: {
        missedClasses: [
          {
            date: 'string (YYYY-MM-DD)',
            day: 'string (e.g., Monday)',
            classes: [
              {
                subject: 'string',
                topic: 'string',
                impact: 'string (brief)',
              },
            ],
          },
        ],
        summary: 'string',
        recoveryPriority: 'string',
      },
      student,
      leave,
      subjects,
      context: [
        'The student has three core classes every weekday: FSD, ML, DS.',
        'Assume a standard curriculum progression.',
        'Identify specific likely topics for each subject based on the leave duration and current date context.',
      ],
    }),
  },
];

const buildSuggestReasonMessages = ({ context = '' }) => [
  {
    role: 'system',
    content:
      'You are a helpful assistant for students writing leave applications. Suggest professional and concise leave reasons. Respond with strict JSON only.',
  },
  {
    role: 'user',
    content: JSON.stringify({
      task: 'Suggest 3-5 professional leave reasons based on minimal context.',
      outputShape: {
        suggestions: [
          {
            short: 'string (3-5 words)',
            detailed: 'string (1-2 sentences)',
            category: 'string (e.g., Medical, Personal, Academic)',
          },
        ],
      },
      context: context || 'No context provided, suggest general academic leave reasons.',
    }),
  },
];

module.exports = {
  buildStudyPlanMessages,
  buildRescheduleMessages,
  buildLeaveLetterMessages,
  buildRefineLeaveLetterMessages,
  buildChatMessages,
  buildLeaveImpactMessages,
  buildSuggestReasonMessages,
};
