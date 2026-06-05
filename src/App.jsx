import React, { useEffect, useMemo, useState, useRef } from 'react';

const currentDateLabel = 'Friday, June 5, 2026';
const statusBarTime = '9:41';

const initialJobs = [
  {
    id: '412',
    room: '412',
    floor: '4',
    guestName: 'Guest',
    issueType: 'AC Failure',
    summary: 'AC is not cooling the room',
    description: "Hi, our AC isn't working at all. It's really hot in here.",
    priority: 'P1',
    reportedMinutesAgo: 18,
    status: 'New',
    reportedText: 'Reported 18 min ago',
    history: [
      {
        title: 'March 3',
        body: 'AC issue reported once before and resolved the same day.',
      },
    ],
  },
  {
    id: '208',
    room: '208',
    floor: '2',
    guestName: 'Guest',
    issueType: 'Toilet Running',
    summary: 'Toilet keeps running',
    description: "The toilet won't stop running, it's been all night.",
    priority: 'P2',
    reportedMinutesAgo: 42,
    status: 'New',
    reportedText: 'Reported 42 min ago',
    history: [
      {
        title: 'No recent issues',
        body: 'No prior issues in the last 60 days.',
      },
    ],
  },
  {
    id: '315',
    room: '315',
    floor: '3',
    guestName: 'Guest',
    issueType: 'TV Remote',
    summary: 'Remote is not responding',
    description: "TV remote isn't working, tried new batteries already.",
    priority: 'P3',
    reportedMinutesAgo: 60,
    status: 'New',
    reportedText: 'Reported 1 hr ago',
    history: [
      {
        title: 'No recent issues',
        body: 'No prior issues in the last 60 days.',
      },
    ],
  },
  {
    id: '501',
    room: '501',
    floor: '5',
    guestName: 'Guest',
    issueType: 'Bathroom Odor',
    summary: 'Strong musty smell from bathroom',
    description: "There's a strong musty smell coming from the bathroom.",
    priority: 'P2',
    reportedMinutesAgo: 72,
    status: 'New',
    reportedText: 'Reported 1 hr 12 min ago',
    history: [
      {
        title: 'No recent issues',
        body: 'No prior issues in the last 60 days.',
      },
    ],
  },
  {
    id: '107',
    room: '107',
    floor: '1',
    guestName: 'Guest',
    issueType: 'Drain Clog',
    summary: 'Shower drain is completely clogged',
    description: 'The shower drain is completely clogged.',
    priority: 'P2',
    reportedMinutesAgo: 0,
    status: 'New',
    reportedText: 'Just dispatched',
    history: [
      {
        title: 'Assistant • 9:41',
        body: "Sorry to hear that! I have submitted a maintenance request to have someone come fix your AC as soon as possible.",
      },
      {
        title: 'Assistant • 9:41',
        body: "I'll notify you when someone is on the way.",
      },
      {
        title: 'James Okafor • 9:46',
        body: 'James Okafor is on the way to resolve the issue!',
      },
      {
        title: 'January 18',
        body: 'Drain clog reported and resolved the next day.',
      },
    ],
  },
];

// Bottom nav simplified: just switch between Maintenance Tech and Front Desk

const boardFilters = ['All', 'New', 'In Progress', 'Needs Help', 'Completed'];
const priorityFilters = ['All', 'P1', 'P2', 'P3', 'P4'];

function App() {
  const [viewMode, setViewMode] = useState('tech');
  const [techScreen, setTechScreen] = useState('list');
  const [frontScreen, setFrontScreen] = useState('board');
  const [selectedTechJobId, setSelectedTechJobId] = useState('412');
  const [selectedFrontJobId, setSelectedFrontJobId] = useState('107');
  const [boardFilter, setBoardFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [reportSort, setReportSort] = useState('oldest');
  const [jobs, setJobs] = useState(initialJobs);
  const [resolveNote, setResolveNote] = useState('');
  const [resolutionComplete, setResolutionComplete] = useState(false);
  const [followupReviewVisible, setFollowupReviewVisible] = useState(false);
  const [toast, setToast] = useState(null);

  // currently logged in tech (demo)
  const currentTechName = 'Marco Rivera';

  const availableJobs = useMemo(() => {
    return jobs.filter((job) => !job.claimedBy && job.status !== 'Completed');
  }, [jobs]);

  const myActiveJobs = useMemo(() => {
    return jobs.filter((job) => job.claimedBy === currentTechName && job.status !== 'Completed');
  }, [jobs]);

  // For compatibility with existing component props, expose them as new/accepted lists
  const newTechJobs = availableJobs;
  const acceptedTechJobs = myActiveJobs;

  const selectedTechJob = useMemo(() => {
    return (
      jobs.find((job) => job.id === selectedTechJobId) ?? myActiveJobs[0] ?? availableJobs[0] ?? null
    );
  }, [jobs, selectedTechJobId, myActiveJobs, availableJobs]);

  const selectedFrontJob = useMemo(() => {
    return jobs.find((job) => job.id === selectedFrontJobId) ?? jobs[0] ?? null;
  }, [jobs, selectedFrontJobId]);

  const boardJobs = useMemo(() => {
    const filteredJobs = jobs.filter((job) => {
      const statusMatches =
        boardFilter === 'All' ||
        (boardFilter === 'Completed' && job.status === 'Completed') ||
        (boardFilter === 'New' && job.status === 'New') ||
        (boardFilter === 'In Progress' && job.status === 'In Progress') ||
        (boardFilter === 'Needs Help' && job.status === 'Needs Help');
      const priorityMatches = priorityFilter === 'All' || job.priority === priorityFilter;
      return statusMatches && priorityMatches;
    });

    return [...filteredJobs].sort((leftJob, rightJob) => {
      const leftAge = leftJob.reportedMinutesAgo ?? 0;
      const rightAge = rightJob.reportedMinutesAgo ?? 0;
      return reportSort === 'oldest' ? rightAge - leftAge : leftAge - rightAge;
    });
  }, [boardFilter, jobs, priorityFilter, reportSort]);

  const openIssueCount = useMemo(
    () => jobs.filter((job) => job.status !== 'Completed').length,
    [jobs]
  );

  useEffect(() => {
    if (toast) {
      const timer = window.setTimeout(() => setToast(null), 2200);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [toast]);

  useEffect(() => {
    if (
      viewMode === 'tech' &&
      techScreen === 'list' &&
      (newTechJobs.length > 0 || acceptedTechJobs.length > 0)
    ) {
      setSelectedTechJobId((currentId) => {
        const combined = [...acceptedTechJobs, ...newTechJobs];
        const stillExists = combined.some((job) => job.id === currentId);
        return stillExists ? currentId : combined[0].id;
      });
    }
  }, [newTechJobs, acceptedTechJobs, techScreen, viewMode]);

  useEffect(() => {
    if (viewMode === 'front' && frontScreen === 'board' && selectedFrontJobId === '412') {
      setSelectedFrontJobId('107');
    }
  }, [frontScreen, selectedFrontJobId, viewMode]);

  // activeTechCount is the number of jobs claimed by the current tech

  const switchView = (nextView) => {
    setViewMode(nextView);
    if (nextView === 'tech') {
      setTechScreen('list');
      setBoardFilter('All');
      setPriorityFilter('All');
      setReportSort('oldest');
    } else {
      setFrontScreen('board');
      setBoardFilter('All');
      setPriorityFilter('All');
      setReportSort('oldest');
    }
  };

  const openTechJob = (jobId) => {
    setSelectedTechJobId(jobId);
    setResolutionComplete(false);
    setResolveNote('');
    setTechScreen('detail');
  };

  const openFrontJob = (jobId) => {
    setSelectedFrontJobId(jobId);
    setFrontScreen('thread');
  };

  const markJobCompleted = (jobId) => {
    setJobs((currentJobs) =>
      currentJobs.map((job) => (job.id === jobId ? { ...job, status: 'Completed' } : job))
    );
    setResolutionComplete(true);
    setFollowupReviewVisible(true);
  };

  const confirmFollowupSend = () => {
    setFollowupReviewVisible(false);
    setResolutionComplete(false);
    setResolveNote('');
    setTechScreen('list');
    setToast('Follow-up message sent to guest.');
  };

  const acceptJob = (jobId) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setJobs((currentJobs) =>
      currentJobs.map((job) =>
        job.id === jobId
          ? {
              ...job,
              status: 'In Progress',
              claimedBy: currentTechName,
              claimedAt: timestamp,
            }
          : job
      )
    );
    setToast('Job accepted. You can now start working on it.');
  };

  const sendMessage = (jobId, author, text) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setJobs((currentJobs) =>
      currentJobs.map((job) =>
        job.id === jobId
          ? {
              ...job,
              history: [
                ...(job.history || []),
                { title: `${author} • ${timestamp}`, body: text },
              ],
            }
          : job
      )
    );
    setToast('Message sent.');
  };

  const confirmDispatch = (jobId) => {
    setJobs((currentJobs) =>
      currentJobs.map((job) =>
        job.id === jobId
          ? {
              ...job,
              status: 'Dispatched',
              assignedTech: 'James Okafor',
            }
          : job
      )
    );
    setToast('Room 107 was dispatched to James Okafor.');
  };

  const activeTechCount = acceptedTechJobs.length;

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-8 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl items-center justify-center">
        <div className="relative w-full max-w-[420px] rounded-[38px] bg-slate-950 p-[10px] shadow-[0_24px_80px_rgba(15,23,42,0.28)]">
          <div className="relative h-[812px] overflow-hidden rounded-[30px] bg-[#f8fafc]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.08),_transparent_40%)]" />
            <div className="relative flex h-full flex-col">
              <StatusBar />

              <div className="px-4 pb-3 pt-2">
                <div className="flex items-center justify-between rounded-full bg-white/90 p-1 shadow-sm ring-1 ring-slate-200 backdrop-blur">
                  <ViewToggle viewMode={viewMode} onChange={switchView} />
                </div>
              </div>

              <main className="relative flex-1 overflow-hidden">
                {viewMode === 'tech' ? (
                  <TechView
                    screen={techScreen}
                    jobs={jobs}
                    activeTechCount={activeTechCount}
                    selectedJob={selectedTechJob}
                    newTechJobs={newTechJobs}
                    acceptedTechJobs={acceptedTechJobs}
                    onBack={() => setTechScreen('list')}
                    onOpenJob={openTechJob}
                    onAcceptJob={acceptJob}
                    onMarkComplete={() => setTechScreen('resolve')}
                    resolveNote={resolveNote}
                    setResolveNote={setResolveNote}
                    onConfirmResolution={() => selectedTechJob && markJobCompleted(selectedTechJob.id)}
                    resolutionComplete={resolutionComplete}
                    followupReviewVisible={followupReviewVisible}
                    onConfirmFollowupSend={confirmFollowupSend}
                    setResolutionComplete={setResolutionComplete}
                  />
                ) : (
                  <FrontDeskView
                    screen={frontScreen}
                    jobs={jobs}
                    filters={boardFilters}
                    activeFilter={boardFilter}
                    setActiveFilter={setBoardFilter}
                    priorityFilter={priorityFilter}
                    setPriorityFilter={setPriorityFilter}
                    reportSort={reportSort}
                    setReportSort={setReportSort}
                    selectedJob={selectedFrontJob}
                    boardJobs={boardJobs}
                    onBack={() => setFrontScreen('board')}
                    onOpenJob={openFrontJob}
                    onConfirmDispatch={() => selectedFrontJob && confirmDispatch(selectedFrontJob.id)}
                    onSendMessage={(jobId, text) => sendMessage(jobId, 'Front Desk', text)}
                  />
                )}
              </main>

              {toast ? <Toast message={toast} /> : null}

              <BottomNav />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusBar() {
  return (
    <div className="flex items-center justify-between px-5 pt-3 text-[13px] font-semibold text-slate-900">
      <span>{statusBarTime}</span>
      <div className="flex items-center gap-2 text-slate-900">
        <SignalIcon />
        <WifiIcon />
        <BatteryIcon />
      </div>
    </div>
  );
}

function ViewToggle({ viewMode, onChange }) {
  return (
    <div className="grid flex-1 grid-cols-2 gap-1 text-sm font-semibold">
      <button
        className={`rounded-full px-3 py-2 transition ${
          viewMode === 'tech' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500'
        }`}
        onClick={() => onChange('tech')}
      >
        Maintenance Tech
      </button>
      <button
        className={`rounded-full px-3 py-2 transition ${
          viewMode === 'front' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500'
        }`}
        onClick={() => onChange('front')}
      >
        Front Desk
      </button>
    </div>
  );
}

function TechView({
  screen,
  jobs,
  activeTechCount,
  selectedJob,
  newTechJobs,
  acceptedTechJobs,
  onBack,
  onOpenJob,
  onAcceptJob,
  onMarkComplete,
  resolveNote,
  setResolveNote,
  onConfirmResolution,
  resolutionComplete,
  followupReviewVisible,
  onConfirmFollowupSend,
  setResolutionComplete,
}) {
  if (screen === 'detail' && selectedJob) {
    return (
      <TechJobDetail
        job={selectedJob}
        onBack={onBack}
        onAccept={onAcceptJob}
        onMarkComplete={onMarkComplete}
      />
    );
  }

  if (screen === 'resolve' && selectedJob) {
    return (
      <ResolveScreen
        job={selectedJob}
        resolveNote={resolveNote}
        setResolveNote={setResolveNote}
        onBack={onBack}
        onConfirmResolution={onConfirmResolution}
        resolutionComplete={resolutionComplete}
        followupReviewVisible={followupReviewVisible}
        onConfirmFollowupSend={onConfirmFollowupSend}
        setResolutionComplete={setResolutionComplete}
      />
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="px-4 pb-4 pt-2">
        <div className="rounded-[28px] bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-500">Good morning, Marco</p>
              <h1 className="mt-1 text-[28px] font-semibold tracking-tight text-slate-950">My Jobs</h1>
              <p className="mt-1 text-sm text-slate-500">{currentDateLabel}</p>
            </div>
            <div className="rounded-2xl bg-slate-950 px-3 py-2 text-right text-white shadow-sm">
              <p className="text-[11px] uppercase tracking-[0.16em] text-slate-300">Active</p>
              <p className="mt-1 text-2xl font-semibold leading-none">{acceptedTechJobs.length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {newTechJobs.length > 0 && (
          <div className="mb-4">
            <h2 className="mb-2 text-sm font-semibold text-slate-600">Available Jobs</h2>
            <div className="space-y-2">
              {newTechJobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onClick={() => onOpenJob(job.id)}
                  showAssigned={true}
                />
              ))}
            </div>
          </div>
        )}

        {acceptedTechJobs.length > 0 && (
          <div className="mb-4">
            <h2 className="mb-2 text-sm font-semibold text-slate-600">My Active Jobs</h2>
            <div className="space-y-2">
              {acceptedTechJobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onClick={() => onOpenJob(job.id)}
                  showAssigned={false}
                />
              ))}
            </div>
          </div>
        )}

        {newTechJobs.length === 0 && acceptedTechJobs.length === 0 && (
          <div className="flex items-center justify-center py-8 text-slate-500">
            <p>No jobs yet. Check back soon!</p>
          </div>
        )}

        <div className="mb-3 flex items-center justify-between px-1 text-sm text-slate-500">
          <span>Shared queue</span>
          <span>Tap a card for details</span>
        </div>

        <div className="space-y-3">
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              compact
              showAssigned={false}
              onClick={() => onOpenJob(job.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function TechJobDetail({ job, onBack, onAccept, onMarkComplete }) {
  const isNew = job.status === 'New';

  return (
    <div className="flex h-full flex-col">
      <ScreenHeader title={`Room ${job.room}`} subtitle={`${job.priority} • ${job.status}`} onBack={onBack} />
      <div className="flex-1 overflow-y-auto px-4 pb-4 pt-1">
        <div className="rounded-[28px] bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-500">{job.issueType}</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">{job.summary}</h2>
            </div>
            <PriorityBadge priority={job.priority} />
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
            <DetailStat label="Room" value={job.room} />
            <DetailStat label="Floor" value={job.floor} />
            <DetailStat label="Reported" value={job.reportedText} />
          </div>

          <div className="mt-4 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Guest message</p>
            <div className="mt-3 rounded-2xl rounded-tl-md bg-white px-4 py-3 text-[15px] leading-6 text-slate-700 shadow-sm ring-1 ring-slate-200">
              “{job.description}”
            </div>
          </div>
        </div>

        <section className="mt-4 rounded-[28px] bg-white p-4 shadow-sm ring-1 ring-slate-200 mb-24">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Room history</p>
          <div className="mt-3 space-y-3">
            {job.history.map((item) => (
              <div key={item.title} className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-slate-950">{item.title}</p>
                  <span className="rounded-full bg-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600">
                    Prior
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.body}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="absolute bottom-16 left-0 right-0 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
        <div className={isNew ? 'grid grid-cols-1 gap-3' : 'grid grid-cols-2 gap-3'}>
          {isNew ? (
            <button
              onClick={() => onAccept(job.id)}
              className="h-12 rounded-2xl bg-slate-950 text-sm font-semibold text-white shadow-sm transition active:scale-[0.98]"
            >
              Accept Job
            </button>
          ) : (
            <>
              <button
                className="h-12 rounded-2xl bg-green-600 text-sm font-semibold text-white shadow-sm transition active:scale-[0.98]"
                onClick={onMarkComplete}
              >
                Mark Complete
              </button>
              <button className="h-12 rounded-2xl bg-slate-950 text-sm font-semibold text-white shadow-sm transition active:scale-[0.98]">
                Need Help / Parts
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ResolveScreen({
  job,
  resolveNote,
  setResolveNote,
  onBack,
  onConfirmResolution,
  resolutionComplete,
  followupReviewVisible,
  onConfirmFollowupSend,
}) {
  if (followupReviewVisible && resolutionComplete) {
    const followupMessage = `Hi! Thank you for letting us know about the issue in Room ${job.room}. Our maintenance team has resolved the problem and your room is now ready. If you need anything else, please don't hesitate to reach out.`;

    return (
      <div className="flex h-full flex-col">
        <ScreenHeader
          title="Review Follow-up"
          subtitle="AI-drafted message for your review"
          onBack={onBack}
          hideBack={false}
        />
        <div className="flex-1 overflow-y-auto px-4 pb-24 pt-1">
          <div className="rounded-[28px] bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center gap-2">
              <MessageIcon />
              <p className="font-semibold text-slate-950">Message to Guest</p>
            </div>

            <div className="mt-4 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
              <p className="text-[15px] leading-6 text-slate-700">"{followupMessage}"</p>
            </div>

            <p className="mt-4 text-sm text-slate-600">
              This message will be sent to the guest via email and SMS if available.
            </p>
          </div>
        </div>

        <div className="absolute bottom-16 left-0 right-0 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={onBack}
              className="h-12 rounded-2xl bg-slate-100 text-sm font-semibold text-slate-800 shadow-sm ring-1 ring-slate-200 transition active:scale-[0.98]"
            >
              Edit
            </button>
            <button
              onClick={onConfirmFollowupSend}
              className="h-12 rounded-2xl bg-slate-950 text-sm font-semibold text-white shadow-sm transition active:scale-[0.98]"
            >
              Confirm & Send
            </button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col">
      <ScreenHeader title="Resolve Job" subtitle={`Room ${job.room} • ${job.priority}`} onBack={onBack} hideBack={false} />
      <div className="flex-1 overflow-y-auto px-4 pb-24 pt-1">
        {!resolutionComplete ? (
          <>
            <div className="rounded-[28px] bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-500">Confirm before closing</p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">Final check for Room {job.room}</h2>
                </div>
                <PriorityBadge priority={job.priority} />
              </div>

              <label className="mt-4 block text-sm font-semibold text-slate-700">Optional note</label>
              <textarea
                value={resolveNote}
                onChange={(event) => setResolveNote(event.target.value)}
                placeholder="Add a quick completion note for the team"
                className="mt-2 h-28 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-[15px] outline-none transition focus:border-slate-400"
              />

              <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
                  <PhotoIcon />
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-800">Optional photo upload</p>
                <p className="mt-1 text-sm leading-6 text-slate-500">UI placeholder only, no file upload needed.</p>
              </div>
            </div>

            <div className="mt-4 rounded-[28px] bg-sky-50 p-4 ring-1 ring-sky-100">
              <p className="text-sm font-semibold text-sky-900">What happens next</p>
              <p className="mt-2 text-sm leading-6 text-sky-800">
                Confirming logs the issue as complete and starts an AI guest follow-up draft.
              </p>
            </div>
          </>
        ) : (
          <div className="rounded-[28px] bg-white p-5 text-center shadow-sm ring-1 ring-slate-200">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckIcon />
            </div>
            <h2 className="mt-4 text-[26px] font-semibold tracking-tight text-slate-950">Issue logged</h2>
            <p className="mt-2 text-[15px] leading-7 text-slate-600">
              The resolution has been saved and a guest follow-up is being drafted by AI.
            </p>
            {resolveNote ? (
              <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-left ring-1 ring-slate-200">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Saved note</p>
                <p className="mt-2 text-sm leading-6 text-slate-700">{resolveNote}</p>
              </div>
            ) : null}
          </div>
        )}
      </div>

      {!resolutionComplete ? (
        <div className="border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
          <button
            className="h-14 w-full rounded-2xl bg-emerald-600 text-base font-semibold text-white shadow-sm transition active:scale-[0.98]"
            onClick={onConfirmResolution}
          >
            Confirm Resolution
          </button>
        </div>
      ) : null}
    </div>
  );
}

function FrontDeskView({
  screen,
  jobs,
  filters,
  activeFilter,
  setActiveFilter,
  priorityFilter,
  setPriorityFilter,
  reportSort,
  setReportSort,
  selectedJob,
  boardJobs,
  onBack,
  onOpenJob,
  onConfirmDispatch,
  onSendMessage,
}) {
  if (screen === 'thread' && selectedJob) {
    return <IssueThread job={selectedJob} onBack={onBack} onConfirmDispatch={onConfirmDispatch} onSendMessage={onSendMessage} />;
  }

  return (
    <div className="flex h-full flex-col px-4 pb-4 pt-2">
      <div className="mb-4 rounded-[28px] bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <p className="text-sm font-medium text-slate-500">Operations</p>
        <div className="mt-1 flex items-end justify-between gap-4">
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-slate-950">Live Operations Board</h1>
            <p className="mt-1 text-sm text-slate-500">{currentDateLabel} • {jobs.filter((job) => job.status !== 'Completed').length} open issues</p>
          </div>
          <div className="rounded-2xl bg-slate-100 px-3 py-2 text-right text-slate-900 ring-1 ring-slate-200">
            <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500">Active</p>
            <p className="mt-1 text-2xl font-semibold leading-none">{jobs.filter((job) => job.status !== 'Completed').length}</p>
          </div>
        </div>
      </div>

      <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
        {filters.map((filter) => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
              activeFilter === filter ? 'bg-slate-950 text-white shadow-sm' : 'bg-white text-slate-600 ring-1 ring-slate-200'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      <div className="mb-3 rounded-[24px] bg-white p-3 shadow-sm ring-1 ring-slate-200">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-slate-700">Priority</p>
          <p className="text-xs font-medium text-slate-500">Filter cards by urgency</p>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {priorityFilters.map((priority) => (
            <button
              key={priority}
              onClick={() => setPriorityFilter(priority)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                priorityFilter === priority ? 'bg-slate-950 text-white shadow-sm' : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200'
              }`}
            >
              {priority}
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <p className="text-sm font-semibold text-slate-700">Reports</p>
          <div className="grid grid-cols-2 rounded-full bg-slate-100 p-1 ring-1 ring-slate-200">
            <button
              onClick={() => setReportSort('oldest')}
              className={`rounded-full px-3 py-2 text-xs font-semibold transition ${
                reportSort === 'oldest' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500'
              }`}
            >
              Old → New
            </button>
            <button
              onClick={() => setReportSort('newest')}
              className={`rounded-full px-3 py-2 text-xs font-semibold transition ${
                reportSort === 'newest' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500'
              }`}
            >
              New → Old
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto pr-1 pb-24">
        {boardJobs.map((job) => (
          <JobCard
              key={job.id}
              job={job}
              compact={false}
              showAssigned
              isHighlighted={job.room === '107' && job.status === 'New'}
              onClick={() => onOpenJob(job.id)}
            />
        ))}
      </div>
    </div>
  );
}

function IssueThread({ job, onBack, onConfirmDispatch, onSendMessage }) {
  const [messageText, setMessageText] = useState('');
  const [tab, setTab] = useState('chat');
  const hasAiSuggestion = /ac|air conditioning|aircon|not cooling|not cooling|a[cC]\b|cooling/i.test(job.description || '');
  const [aiVisible, setAiVisible] = useState(hasAiSuggestion);
  const scrollRef = useRef(null);

  const renderedMessages = [
    // include original guest message first with a friendly time label
    { author: 'Guest', time: job.reportedText || 'Now', text: job.description },
    // map history entries into author/time/text
    ...(job.history || []).map((h) => {
      const parts = (h.title || '').split(' • ');
      return { author: parts[0] || 'Note', time: parts[1] || '', text: h.body };
    }),
  ];

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [job, job.history, renderedMessages.length]);

  const handleSend = () => {
    if (!messageText.trim()) return;
    onSendMessage(job.id, messageText.trim());
    setMessageText('');
  };

  return (
    <div className="flex h-full flex-col">
      <ScreenHeader title={`Room ${job.room}`} subtitle={`${job.status}`} onBack={onBack} />

      <div className="px-4 pt-2">
        <div className="inline-flex rounded-full bg-slate-100 p-1 ring-1 ring-slate-200">
          <button onClick={() => setTab('chat')} className={`px-4 py-2 rounded-full text-sm font-semibold ${tab === 'chat' ? 'bg-white text-slate-950' : 'text-slate-500'}`}>
            Chat
          </button>
          <button onClick={() => setTab('details')} className={`px-4 py-2 rounded-full text-sm font-semibold ${tab === 'details' ? 'bg-white text-slate-950' : 'text-slate-500'}`}>
            Details
          </button>
        </div>
      </div>

      {tab === 'chat' ? (
        <>
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 pb-40 pt-3">
            <div className="space-y-4">
              {aiVisible ? (
                <div className="rounded-[28px] bg-sky-50 p-4 ring-1 ring-sky-100">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-900">AI Assistant</p>
                    <span className="rounded-full bg-sky-100 px-2 py-1 text-[11px] font-semibold text-sky-800">Suggested</span>
                  </div>
                  <div className="mt-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-sky-100 text-sm">
                    <p>Sorry to hear that — I can submit a maintenance request to have someone come fix your AC as soon as possible. Would you like me to submit?</p>
                    <div className="mt-4 flex items-center gap-3">
                      <button
                        className="h-10 flex-1 rounded-2xl bg-sky-600 px-4 text-sm font-semibold text-white shadow-sm"
                        onClick={() => {
                          // Assistant submits and dispatches
                          onSendMessage(job.id, "Sorry to hear that! I have submitted a maintenance request to have someone come fix your AC as soon as possible.");
                          onConfirmDispatch();
                          setTimeout(() => onSendMessage(job.id, "Perfect — I'll notify you when someone is on the way."), 250);
                          setTimeout(() => onSendMessage(job.id, "James Okafor is on the way to resolve the issue!"), 5000);
                          setAiVisible(false);
                        }}
                      >
                        Submit request
                      </button>
                      <button className="h-10 rounded-2xl bg-white px-4 text-sm font-semibold text-sky-700 ring-1 ring-sky-200" onClick={() => setAiVisible(false)}>
                        Dismiss
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
              {renderedMessages.map((m, i) => (
                <ChatBubble key={i} role={m.author} text={m.text} time={m.time} />
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100 bg-white/95 px-4 py-3 backdrop-blur">
            <div className="flex items-center gap-3">
              <input
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Reply to guest or add an internal note"
                className="flex-1 h-12 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-200"
              />
              <button
                onClick={handleSend}
                disabled={!messageText.trim()}
                className={`h-12 w-12 flex items-center justify-center rounded-2xl transition active:scale-[0.98] ${messageText.trim() ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-400'}`}
                aria-label="Send message"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transform rotate-45">
                  <path d="M22 2L11 13" />
                  <path d="M22 2L15 22L11 13L2 9L22 2Z" />
                </svg>
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="flex-1 overflow-y-auto px-4 pb-40 pt-3">
          <div className="space-y-4">
            <div className="rounded-[28px] bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">AI-generated work order</p>
              <div className="mt-3 space-y-3 text-sm">
                <InfoRow label="Issue type" value={job.issueType} />
                <InfoRow label="Priority" value={job.priority} />
                <InfoRow label="Status" value={job.status} />
                <InfoRow label="Claimed" value={job.claimedBy ? `${job.claimedBy} • ${job.claimedAt ?? ''}` : 'Unclaimed'} />
              </div>
              <div className="mt-4 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Guest message</p>
                <p className="mt-2 text-[15px] leading-6 text-slate-700">“{job.description}”</p>
              </div>
            </div>

            {hasAiSuggestion ? (
              <div className="rounded-[28px] bg-sky-50 p-4 ring-1 ring-sky-100">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-900">AI Suggestion</p>
                  <span className="rounded-full bg-sky-100 px-2 py-1 text-[11px] font-semibold text-sky-800">High confidence</span>
                </div>
                <div className="mt-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-sky-100">
                  <div className="space-y-3 text-sm">
                    <InfoRow label="Classified issue" value="Drain Clog" />
                    <InfoRow label="Suggested priority" value="P2" />
                    <InfoRow label="Suggested assignee" value="James Okafor, currently has 1 active job" />
                    <InfoRow
                      label="Drafted guest message"
                      value="Hi! We received your message and have already dispatched our maintenance team to assist. Someone will be at your room shortly. Thank you for letting us know."
                    />
                  </div>
                  <p className="mt-4 text-sm font-medium text-slate-500">AI confidence: High.</p>
                  <div className="mt-4 flex items-center gap-3">
                    <button
                      className="h-12 flex-1 rounded-2xl bg-sky-600 px-4 text-sm font-semibold text-white shadow-sm transition active:scale-[0.98]"
                      onClick={onConfirmDispatch}
                    >
                      Confirm and Dispatch
                    </button>
                    <button className="h-12 rounded-2xl bg-white px-4 text-sm font-semibold text-sky-700 ring-1 ring-sky-200 transition active:scale-[0.98]">
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="rounded-[28px] bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Room history</p>
              <div className="mt-3 space-y-3">
                {job.history.map((item) => (
                  <div key={item.title} className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-slate-950">{item.title}</p>
                      <span className="rounded-full bg-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600">Prior</span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{item.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function BottomNav() {
  return null;
}

function ScreenHeader({ title, subtitle, onBack, hideBack = false }) {
  return (
    <div className="flex items-center gap-3 px-4 pb-2 pt-2">
      {!hideBack ? (
        <button
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-slate-200"
        >
          <BackIcon />
        </button>
      ) : (
        <div className="h-10 w-10" />
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-[17px] font-semibold text-slate-950">{title}</p>
        <p className="truncate text-sm text-slate-500">{subtitle}</p>
      </div>
    </div>
  );
}

function JobCard({ job, compact, showAssigned, isHighlighted, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full rounded-[26px] bg-white p-4 text-left shadow-sm ring-1 ring-slate-200 transition active:scale-[0.99] ${
        isHighlighted ? 'ring-2 ring-amber-300' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-[28px] font-semibold tracking-tight text-slate-950">{job.room}</p>
            {job.status === 'New' ? <PulseDot /> : null}
          </div>
          <p className="mt-1 text-sm font-medium text-slate-500">{job.summary}</p>
        </div>
        <PriorityBadge priority={job.priority} />
      </div>

      <div className={`mt-4 gap-3 text-sm ${showAssigned ? 'grid grid-cols-2' : 'grid grid-cols-1'}`}>
            <CardStat label="Status" value={job.status} />
      </div>

      <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
        <span>{compact ? job.reportedText : job.issueType}</span>
        <span className="font-semibold text-slate-700">View details</span>
      </div>
    </button>
  );
}

function CardStat({ label, value }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-900">{value}</p>
    </div>
  );
}

function DetailStat({ label, value }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-900">{value}</p>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className="mt-1 text-[15px] leading-6 text-slate-900">{value}</p>
    </div>
  );
}

function ChatBubble({ role, text, time }) {
  const isGuest = role === 'Guest' || role === 'Note' || role === 'Guest';
  const initials = (role && role[0]) || 'G';
  return (
    <div className={`w-full ${isGuest ? 'justify-start' : 'justify-end'} flex`}> 
      {isGuest ? (
        <div className="flex items-start gap-3">
          <div className="mt-1 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-700 ring-1 ring-slate-200">
            {initials}
          </div>
          <div className="inline-block max-w-[78%]">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-xs font-semibold tracking-[0.18em] text-slate-500">{role}</p>
              <p className="ml-2 text-[11px] text-slate-400">{time}</p>
            </div>
            <div className="mt-3 rounded-2xl rounded-tl-md bg-slate-50 px-4 py-3 text-[15px] leading-6 text-slate-700 ring-1 ring-slate-200">
              {text}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-3">
          <div className="inline-block max-w-[78%] text-right">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-xs font-semibold tracking-[0.18em] text-slate-200">{role}</p>
              <p className="ml-2 text-[11px] text-slate-300">{time}</p>
            </div>
            <div className="mt-3 rounded-2xl bg-slate-900 px-4 py-3 text-[15px] leading-6 text-white shadow-sm">
              {text}
            </div>
          </div>
          <div className="mt-1 flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-sm font-semibold text-white ring-1 ring-slate-700">
            {initials}
          </div>
        </div>
      )}
    </div>
  );
}

function PriorityBadge({ priority }) {
  const tone = {
    P1: 'bg-red-100 text-red-700 ring-red-200',
    P2: 'bg-orange-100 text-orange-700 ring-orange-200',
    P3: 'bg-yellow-100 text-yellow-800 ring-yellow-200',
    P4: 'bg-slate-100 text-slate-600 ring-slate-200',
  }[priority];

  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ring-1 ${tone}`}>
      {priority}
    </span>
  );
}

function Toast({ message }) {
  return (
    <div className="absolute left-1/2 top-4 z-20 -translate-x-1/2 rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white shadow-lg">
      {message}
    </div>
  );
}

function PulseDot() {
  return (
    <span className="relative inline-flex h-3 w-3">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
      <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
    </span>
  );
}

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 text-slate-900" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function PhotoIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 text-slate-500" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="10" r="2" />
      <path d="m21 15-5-5-5 5-2-2-4 4" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m20 6-11 11-5-5" />
    </svg>
  );
}

function SignalIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M4 17v3" />
      <path d="M8 14v6" />
      <path d="M12 11v9" />
      <path d="M16 8v12" />
    </svg>
  );
}

function WifiIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5.5 9.5a13 13 0 0 1 13 0" />
      <path d="M8.5 12.5a8.5 8.5 0 0 1 7 0" />
      <path d="M11.5 15.5a3.5 3.5 0 0 1 1 0" />
    </svg>
  );
}

function BatteryIcon() {
  return (
    <svg viewBox="0 0 28 14" className="h-4 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="1" width="22" height="12" rx="3" />
      <path d="M24 5v4" />
      <rect x="3.5" y="3.5" width="14" height="7" rx="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ScreenHeaderStub() {
  return null;
}

function MessageIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 text-slate-700"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

export default App;
