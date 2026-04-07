const {
  GROQ_MODEL,
  createGroqRequest,
  isGroqEnabled,
} = require('../../config/groq');
const {
  buildStudyPlanMessages,
  buildRescheduleMessages,
  buildLeaveLetterMessages,
  buildRefineLeaveLetterMessages,
  buildChatMessages,
  buildLeaveImpactMessages,
  buildSuggestReasonMessages,
} = require('./prompts');

const parseJsonContent = (content) => {
  if (!content) {
    return null;
  }

  try {
    return JSON.parse(content);
  } catch (error) {
    return null;
  }
};

const requestGroqJson = async (messages) => {
  const response = await createGroqRequest({ messages });
  const content = response.choices?.[0]?.message?.content;
  const parsed = parseJsonContent(content);

  if (!parsed) {
    throw new Error('Groq response was not valid JSON.');
  }

  return parsed;
};

const fallbackStudyPlan = ({ student, timelineDays, subjects }) => ({
  mode: 'fallback',
  model: 'local-template',
  summary: `${student.fullName || 'The student'} should keep a steady ${timelineDays}-day cycle with equal attention on ${subjects.join(', ')} while leaving room for revision and project practice.`,
  weeklyFocus: [
    'Week 1: rebuild fundamentals and align daily routines.',
    'Week 2: combine theory with short implementation tasks.',
    'Week 3: strengthen weak spots using focused revision blocks.',
    'Week 4: simulate assessments and consolidate notes.',
  ],
  dailyAdvice: [
    'Start with FSD implementation, move to ML concepts, and end with DS problem-solving.',
    'Reserve one short review block at the end of every day.',
    'Track unfinished work so leave adjustments can be redistributed clearly.',
  ],
  riskFlags: [
    'Avoid stacking too many missed sessions into a single recovery day.',
  ],
});

const fallbackRescheduleReview = ({ leave }) => ({
  mode: 'fallback',
  model: 'local-template',
  explanation: `The leave from ${leave.fromDate} to ${leave.toDate} can be recovered gradually if the missed FSD, ML, and DS sessions are spread across the next active study days.`,
  scheduleRiskLevel: 'medium',
  recommendedStudentNote:
    'I will follow the updated recovery plan and use daily revision blocks to avoid backlog.',
  recoveryTips: [
    'Limit recovery to one extra class focus per day.',
    'Keep the original subject order whenever possible.',
    'Add a weekly checkpoint to verify backlog is shrinking.',
  ],
});

const detectReasonType = (leave = {}) => {
  const text = `${leave.reason || ''} ${leave.supportingDetails || ''}`.toLowerCase();

  if (
    text.includes('medical') ||
    text.includes('tooth') ||
    text.includes('doctor') ||
    text.includes('fever') ||
    text.includes('hospital')
  ) {
    return 'medical';
  }

  if (
    text.includes('family') ||
    text.includes('funeral') ||
    text.includes('home emergency') ||
    text.includes('personal emergency')
  ) {
    return 'family';
  }

  if (
    text.includes('event') ||
    text.includes('competition') ||
    text.includes('hackathon') ||
    text.includes('conference') ||
    text.includes('college duty')
  ) {
    return 'official';
  }

  return 'general';
};

const buildReasonParagraph = ({ leave, student, recipient }) => {
  const reasonType = detectReasonType(leave);
  const identity = `${student.fullName || 'I'}${student.department ? ` from ${student.department}` : ''}${student.semester ? `, semester ${student.semester}` : ''}`;
  const baseDates = `from ${leave.fromDate} to ${leave.toDate} for ${leave.numberOfDays} day(s)`;
  const details = leave.supportingDetails ? ` ${leave.supportingDetails.trim()}` : '';

  if (reasonType === 'medical') {
    return `${identity} respectfully request leave ${baseDates} due to ${leave.reason}. ${details || 'The medical concern has affected my ability to attend classes regularly during this period.'} I therefore seek your kind consideration of this request.`;
  }

  if (reasonType === 'family') {
    return `${identity} respectfully request leave ${baseDates} due to ${leave.reason}. ${details || 'This situation requires my presence with my family during the stated period.'} I request your understanding and approval.`;
  }

  if (reasonType === 'official') {
    return `${identity} respectfully request leave ${baseDates} in connection with ${leave.reason}. ${details || 'This responsibility requires my presence during the stated period.'} I am therefore requesting permission from ${recipient}.`;
  }

  return `${identity} respectfully request leave ${baseDates} due to ${leave.reason}.${details ? ` ${details}` : ''} I would be grateful for your consideration of this request.`;
};

const buildAcademicContinuityParagraph = (recoveryPlanSummary, leave = {}) => {
  const contactLine = leave.contactWhileAway
    ? ` I will remain reachable at ${leave.contactWhileAway} if any clarification is required during my absence.`
    : '';

  return `I understand the importance of academic continuity and I will take full responsibility for the missed FSD, ML, and DS classes. ${recoveryPlanSummary}${contactLine}`;
};

const buildRecipientCopies = ({ student, leave, recoveryPlanSummary }) => {
  const recipients = ['Principal', 'HOD', 'Teacher'];

  return recipients.map((recipient) => ({
    recipient,
    subject:
      recipient === 'Teacher'
        ? `Request for leave approval from ${leave.fromDate} to ${leave.toDate}`
        : `Leave application for ${leave.fromDate} to ${leave.toDate}`,
    body: [
      recipient === 'Principal' ? 'Respected Sir/Madam,' : `Respected ${recipient},`,
      '',
      buildReasonParagraph({ leave, student, recipient }),
      '',
      buildAcademicContinuityParagraph(recoveryPlanSummary, leave),
      '',
      recipient === 'HOD'
        ? 'I assure you that I will review the missed topics promptly and continue with the revised academic plan without delay.'
        : recipient === 'Teacher'
          ? 'I will coordinate promptly regarding any classwork, notes, or instructions that I need to complete after I return.'
          : 'I kindly request you to consider my application and grant me leave for the above period.',
      '',
      `Thank you for your time and consideration.\n\nYours sincerely,\n${student.fullName || 'Student'}`,
    ].join('\n'),
  }));
};

const fallbackLeaveLetter = ({ student, leave, recoveryPlanSummary }) => ({
  mode: 'fallback',
  model: 'local-template',
  recipientCopies: buildRecipientCopies({
    student,
    leave,
    recoveryPlanSummary,
  }),
});

const humanizeExtraContext = (userEdits = '') => {
  if (!userEdits.trim()) {
    return '';
  }

  const cleaned = userEdits
    .replace(/^also\s+/i, '')
    .replace(/^add\s+/i, '')
    .trim();

  if (!cleaned) {
    return '';
  }

  return ` ${cleaned.charAt(0).toUpperCase()}${cleaned.slice(1)}.`;
};

const fallbackRefinedLeaveLetter = ({
  recipient,
  student = {},
  leave,
  draft = {},
  userEdits = '',
  tone = 'formal',
  format = 'email',
}) => ({
  mode: 'fallback',
  model: 'local-template',
  subject:
    draft.subject ||
    (format === 'email'
      ? `Request for leave from ${leave.fromDate} to ${leave.toDate}`
      : `Leave application for the period ${leave.fromDate} to ${leave.toDate}`),
  body: [
    format === 'letter'
      ? recipient === 'Principal'
        ? 'Respected Sir/Madam,'
        : `Respected ${recipient},`
      : recipient === 'Principal'
        ? 'Respected Sir/Madam,'
        : `Respected ${recipient},`,
    '',
    `${buildReasonParagraph({ leave: { ...leave, supportingDetails: `${leave.supportingDetails || ''}${humanizeExtraContext(userEdits)}`.trim() }, student, recipient })}`,
    '',
    buildAcademicContinuityParagraph(
      'I will follow the revised academic plan and complete the missed FSD, ML, and DS sessions on the next available study days once I return.',
      leave,
    ),
    '',
    tone === 'warm'
      ? 'I would be sincerely grateful for your kind consideration and support.'
      : tone === 'urgent'
        ? 'I kindly request your approval at the earliest convenience so that I may manage this situation responsibly.'
        : tone === 'apologetic'
          ? 'I regret any inconvenience caused and humbly request your approval.'
          : 'I kindly request you to consider and approve my leave application.',
    '',
    format === 'letter'
      ? `Thank you for your time and understanding.\n\nYours sincerely,\n${student.fullName || 'Student'}`
      : `Thank you for your understanding.\n\nRegards,\n${student.fullName || 'Student'}`,
  ]
    .filter(Boolean)
    .join('\n'),
});

const fallbackChatReply = ({ message }) => ({
  mode: 'fallback',
  model: 'local-template',
  reply:
    message && message.toLowerCase().includes('leave')
      ? 'To apply for leave, share your reason, from date, to date, and number of days. The platform will then prepare recipient-ready letters and a revised study plan.'
      : 'I can help with onboarding, class planning for FSD, ML, and DS, leave requests, and rescheduling missed classes. Ask me what you want to do next.',
  quickReplies: [
    'How do I create my 30-day plan?',
    'How does leave rescheduling work?',
    'What details do I need for onboarding?',
  ],
});

const generateStudyPlan = async ({
  student = {},
  timelineDays = 30,
  subjects = ['FSD', 'ML', 'DS'],
}) => {
  if (!isGroqEnabled()) {
    return fallbackStudyPlan({ student, timelineDays, subjects });
  }

  try {
    const result = await requestGroqJson(
      buildStudyPlanMessages({
        student,
        timelineDays,
        subjects,
      }),
    );

    return {
      mode: 'groq',
      model: GROQ_MODEL,
      summary: result.summary,
      weeklyFocus: result.weeklyFocus || [],
      dailyAdvice: result.dailyAdvice || [],
      riskFlags: result.riskFlags || [],
    };
  } catch (error) {
    return fallbackStudyPlan({ student, timelineDays, subjects });
  }
};

const reviewReschedule = async ({
  student = {},
  leave = {},
  originalPlan = [],
  rescheduledPlan = [],
}) => {
  if (!isGroqEnabled()) {
    return fallbackRescheduleReview({ leave });
  }

  try {
    const result = await requestGroqJson(
      buildRescheduleMessages({
        student,
        leave,
        originalPlan,
        rescheduledPlan,
      }),
    );

    return {
      mode: 'groq',
      model: GROQ_MODEL,
      explanation: result.explanation,
      scheduleRiskLevel: result.scheduleRiskLevel || 'medium',
      recommendedStudentNote: result.recommendedStudentNote,
      recoveryTips: result.recoveryTips || [],
    };
  } catch (error) {
    return fallbackRescheduleReview({ leave });
  }
};

const generateLeaveLetters = async ({
  student = {},
  leave = {},
  recoveryPlanSummary = '',
}) => {
  if (!isGroqEnabled()) {
    return fallbackLeaveLetter({
      student,
      leave,
      recoveryPlanSummary,
    });
  }

  try {
    const result = await requestGroqJson(
      buildLeaveLetterMessages({
        student,
        leave,
        recoveryPlanSummary,
      }),
    );

    return {
      mode: 'groq',
      model: GROQ_MODEL,
      recipientCopies:
        result.recipientCopies?.length > 0
          ? result.recipientCopies
          : buildRecipientCopies({ student, leave, recoveryPlanSummary }),
    };
  } catch (error) {
    return fallbackLeaveLetter({
      student,
      leave,
      recoveryPlanSummary,
    });
  }
};

const getAiStatus = () => ({
  provider: 'groq',
  enabled: isGroqEnabled(),
  model: GROQ_MODEL,
});

const refineLeaveLetter = async ({
  recipient = 'Principal',
  student = {},
  leave = {},
  draft = {},
  userEdits = '',
  format = 'email',
  tone = 'formal',
}) => {
  if (!isGroqEnabled()) {
    return fallbackRefinedLeaveLetter({
      recipient,
      student,
      leave,
      draft,
      userEdits,
      tone,
      format,
    });
  }

  try {
    const result = await requestGroqJson(
      buildRefineLeaveLetterMessages({
        recipient,
        student,
        leave,
        draft,
        userEdits,
        format,
        tone,
      }),
    );

    return {
      mode: 'groq',
      model: GROQ_MODEL,
      subject: result.subject || draft.subject || '',
      body: result.body || draft.body || '',
    };
  } catch (error) {
    return fallbackRefinedLeaveLetter({
      recipient,
      student,
      leave,
      draft,
      userEdits,
      tone,
      format,
    });
  }
};

const chatWithAssistant = async ({
  message = '',
  history = [],
  pageContext = 'general',
}) => {
  if (!message.trim()) {
    return fallbackChatReply({ message });
  }

  if (!isGroqEnabled()) {
    return fallbackChatReply({ message });
  }

  try {
    const result = await requestGroqJson(
      buildChatMessages({
        message,
        history,
        pageContext,
      }),
    );

    return {
      mode: 'groq',
      model: GROQ_MODEL,
      reply: result.reply,
      quickReplies: result.quickReplies || [],
    };
  } catch (error) {
    return fallbackChatReply({ message });
  }
};

const getLeaveImpact = async ({
  student = {},
  leave = {},
  subjects = ['FSD', 'ML', 'DS'],
}) => {
  if (!isGroqEnabled()) {
    return {
      missedClasses: [],
      summary: 'AI analysis is currently disabled.',
      recoveryPriority: 'Unknown',
    };
  }

  try {
    const result = await requestGroqJson(
      buildLeaveImpactMessages({
        student,
        leave,
        subjects,
      }),
    );

    return {
      mode: 'groq',
      model: GROQ_MODEL,
      ...result,
    };
  } catch (error) {
    return {
      missedClasses: [],
      summary: 'Could not analyze leave impact at this time.',
      recoveryPriority: 'Medium',
    };
  }
};

const suggestReasons = async ({ context = '' }) => {
  if (!isGroqEnabled()) {
    return { suggestions: [] };
  }

  try {
    const result = await requestGroqJson(
      buildSuggestReasonMessages({ context }),
    );

    return {
      mode: 'groq',
      model: GROQ_MODEL,
      ...result,
    };
  } catch (error) {
    return { suggestions: [] };
  }
};

module.exports = {
  getAiStatus,
  generateStudyPlan,
  reviewReschedule,
  generateLeaveLetters,
  refineLeaveLetter,
  chatWithAssistant,
  getLeaveImpact,
  suggestReasons,
};
