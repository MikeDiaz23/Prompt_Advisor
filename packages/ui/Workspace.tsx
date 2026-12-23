import { useEffect, useId, useState, type KeyboardEvent } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  CheckCheck,
  ChevronDown,
  Clipboard,
  CornerDownLeft,
  FileText,
  HelpCircle,
  History,
  LoaderCircle,
  Plus,
  Settings2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Undo2,
  UserRound,
  X,
} from 'lucide-react';
import { Brand, Spark } from './Brand';
import { samples, sites, type ReviewResponse } from '../core/review';

type SavedPrompt = { id: string; text: string; date: string };
type Preferences = { voice: 'original' | 'concise' | 'detailed'; context: string };
type Storage = {
  load: () => Promise<{ saved?: SavedPrompt[]; preferences?: Preferences }>;
  save: (data: { saved?: SavedPrompt[]; preferences?: Preferences }) => Promise<void>;
};
export type WorkspaceProps = {
  extension?: boolean;
  apiBase?: string;
  initialPrompt?: string;
  initialSite?: (typeof sites)[number];
  onApply?: (text: string) => Promise<void>;
  onUndo?: () => Promise<void>;
  onCapture?: () => Promise<void>;
  onAccount?: () => void;
  storage?: Storage;
  getToken?: () => Promise<string | null>;
  homeUrl?: string;
};

export function Workspace({
  extension = false,
  apiBase = '',
  initialPrompt = '',
  initialSite = 'ChatGPT',
  onApply,
  onUndo,
  onCapture,
  onAccount,
  storage,
  getToken,
  homeUrl = '/',
}: WorkspaceProps) {
  const workspaceId = useId();
  const [tab, setTab] = useState<'review' | 'saved' | 'preferences'>('review');
  const [prompt, setPrompt] = useState(initialPrompt || (extension ? '' : samples[0].prompt));
  const [site, setSite] = useState<(typeof sites)[number]>(initialSite);
  const [result, setResult] = useState<ReviewResponse | null>(null);
  const [saved, setSaved] = useState<SavedPrompt[]>([]);
  const [preferences, setPreferences] = useState<Preferences>({ voice: 'original', context: '' });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [sampleMode, setSampleMode] = useState(!initialPrompt);
  const [reviewedPrompt, setReviewedPrompt] = useState('');
  const [applied, setApplied] = useState(false);
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    if (initialPrompt) {
      setPrompt(initialPrompt);
      setSampleMode(false);
      setResult(null);
      setReviewedPrompt('');
      setApplied(false);
    }
  }, [initialPrompt]);
  useEffect(() => {
    setSite(initialSite);
  }, [initialSite]);
  useEffect(() => {
    let active = true;
    storage
      ?.load()
      .then((data) => {
        if (!active) return;
        setSaved(data.saved || []);
        if (data.preferences) setPreferences(data.preferences);
      })
      .catch(() => setNotice('Local storage is unavailable. You can still review prompts.'))
      .finally(() => {
        if (active) setStorageReady(true);
      });
    if (!storage) setStorageReady(true);
    return () => {
      active = false;
    };
  }, [storage]);

  async function persist(data: { saved?: SavedPrompt[]; preferences?: Preferences }) {
    try {
      await storage?.save(data);
      setError('');
      return true;
    } catch {
      setNotice('');
      setError('Could not save on this device.');
      return false;
    }
  }
  function loadSample(index: number) {
    setPrompt(samples[index].prompt);
    setSampleMode(true);
    setResult(null);
    setReviewedPrompt('');
    setApplied(false);
    setError('');
    setNotice('');
    setTab('review');
  }
  async function review() {
    setBusy(true);
    setError('');
    setResult(null);
    setNotice('');
    setApplied(false);
    try {
      const token = sampleMode ? null : await getToken?.();
      const response = await fetch(`${apiBase}/api/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          prompt,
          site,
          voice: preferences.voice,
          context: preferences.context,
          demo: sampleMode,
        }),
        signal: AbortSignal.timeout(45000),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || 'The review could not be completed. Try again.');
      setReviewedPrompt(prompt);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The review service is unavailable.');
    } finally {
      setBusy(false);
    }
  }
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setNotice('Copied to clipboard.');
    } catch {
      setError('Clipboard access is unavailable. Select the text to copy it.');
    }
  }
  async function savePrompt(text: string) {
    if (saved.some((item) => item.text === text)) {
      setNotice('Already in your saved prompts.');
      return;
    }
    const next = [
      { id: crypto.randomUUID(), text, date: new Date().toLocaleDateString() },
      ...saved,
    ].slice(0, 30);
    if (await persist({ saved: next })) {
      setSaved(next);
      setNotice('Saved on this device.');
    }
  }
  async function apply() {
    if (!result || !onApply || result.source === 'sample') return;
    try {
      await onApply(result.revisedPrompt || reviewedPrompt);
      setApplied(true);
      setNotice('Placed in your chat box. You choose when to send.');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not update the chat box. Copy the revision instead.',
      );
    }
  }
  const stale = !!result && prompt !== reviewedPrompt;
  const label =
    result?.status === 'ready'
      ? 'Good to go'
      : result?.status === 'clarify'
        ? 'A quick question'
        : 'Your idea, with a little brio';

  function moveTab(event: KeyboardEvent<HTMLElement>) {
    const names = ['review', 'saved', 'preferences'] as const;
    const current = names.indexOf(tab);
    const index =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? 2
          : event.key === 'ArrowRight'
            ? (current + 1) % 3
            : event.key === 'ArrowLeft'
              ? (current + 2) % 3
              : undefined;
    if (index === undefined) return;
    event.preventDefault();
    setTab(names[index]);
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[index]?.focus();
  }

  return (
    <div className={`workspace ${extension ? 'extension-workspace' : ''}`}>
      <header className="workspace-header">
        <Brand small href={homeUrl} />
        <span className="version-chip">EARLY PREVIEW</span>
      </header>
      <nav className="workspace-tabs" role="tablist" aria-label="Workspace" onKeyDown={moveTab}>
        <button
          id={`${workspaceId}-tab-review`}
          role="tab"
          aria-selected={tab === 'review'}
          aria-controls={`${workspaceId}-panel-review`}
          tabIndex={tab === 'review' ? 0 : -1}
          className={tab === 'review' ? 'active' : ''}
          onClick={() => setTab('review')}
        >
          <Sparkles size={15} />
          Review
        </button>
        <button
          id={`${workspaceId}-tab-saved`}
          role="tab"
          aria-selected={tab === 'saved'}
          aria-controls={`${workspaceId}-panel-saved`}
          tabIndex={tab === 'saved' ? 0 : -1}
          className={tab === 'saved' ? 'active' : ''}
          onClick={() => setTab('saved')}
        >
          <Bookmark size={15} />
          Saved{saved.length > 0 && <span className="count">{saved.length}</span>}
        </button>
        <button
          id={`${workspaceId}-tab-preferences`}
          role="tab"
          aria-selected={tab === 'preferences'}
          aria-controls={`${workspaceId}-panel-preferences`}
          tabIndex={tab === 'preferences' ? 0 : -1}
          className={tab === 'preferences' ? 'active' : ''}
          onClick={() => setTab('preferences')}
        >
          <Settings2 size={15} />
          Preferences
        </button>
      </nav>

      <div
        hidden={tab !== 'review'}
        className="workspace-body"
        role="tabpanel"
        id={`${workspaceId}-panel-review`}
        aria-labelledby={`${workspaceId}-tab-review`}
        tabIndex={0}
      >
        <div className="workspace-heading">
          <div>
            <span className="eyebrow">A CLEARER ASK STARTS HERE</span>
            <h1>
              A little clarity.
              <br />A lot more possibility.
            </h1>
          </div>
          <Spark className="workspace-spark" />
        </div>
        <div className="mode-strip">
          <span className={`status-dot ${sampleMode ? '' : 'live-dot'}`} />
          <span>
            {sampleMode ? 'Sample review · no AI call' : 'Live review · account required'}
          </span>
          <button
            onClick={() => {
              setSampleMode(!sampleMode);
              setResult(null);
              setError('');
            }}
          >
            {sampleMode ? 'Use my own prompt' : 'Try samples'}
            <ArrowUpRight size={13} />
          </button>
        </div>
        <div className="destination">
          <label htmlFor="destination">I’m working in</label>
          <span className="select-wrap">
            <select
              id="destination"
              value={site}
              onChange={(event) => setSite(event.target.value as typeof site)}
            >
              {sites.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
            <ChevronDown size={13} />
          </span>
          {onCapture && (
            <button
              className="capture-button"
              onClick={() => onCapture().catch((err) => setError(err.message))}
            >
              <ArrowDown size={13} /> Get draft
            </button>
          )}
        </div>
        <div className={`prompt-editor ${busy ? 'editor-busy' : ''}`}>
          <div className="editor-label">
            <label htmlFor="draft">Your draft</label>
            <span id={`${workspaceId}-draft-help`}>Think out loud. We’ll help with the shape.</span>
          </div>
          <textarea
            id="draft"
            aria-describedby={`${workspaceId}-draft-help ${workspaceId}-draft-limit`}
            value={prompt}
            maxLength={12000}
            placeholder="What would you like AI to help you with?"
            onChange={(event) => {
              setPrompt(event.target.value);
              setNotice('');
            }}
          />
          <div className="editor-footer">
            <span id={`${workspaceId}-draft-limit`}>
              {prompt.length.toLocaleString()} / 12,000 characters
            </span>
            <span>
              <ShieldCheck size={12} /> You’re in control
            </span>
          </div>
        </div>
        {sampleMode && (
          <div className="sample-chips" role="group" aria-label="Sample prompts">
            <span>TRY AN IDEA</span>
            {samples.map((sample, index) => (
              <button
                aria-pressed={prompt === sample.prompt}
                key={sample.id}
                className={prompt === sample.prompt ? 'selected' : ''}
                onClick={() => loadSample(index)}
              >
                {sample.label}
                <ArrowUpRight size={11} />
              </button>
            ))}
          </div>
        )}
        <button
          className="button button-dark review-button"
          aria-busy={busy}
          disabled={busy || !prompt.trim()}
          onClick={review}
        >
          {busy ? <LoaderCircle size={17} className="spin" /> : <Sparkles size={17} />}{' '}
          {busy ? 'Finding the right shape…' : 'Give it a little brio'}
          {!busy && <ArrowRight size={17} />}
        </button>
        <p className="review-caption">A thoughtful review. Never an automatic send.</p>

        {error && (
          <div role="alert" className="message error-message">
            <HelpCircle size={16} />
            <span>{error}</span>
          </div>
        )}
        {result && (
          <section
            className={`review-result result-${result.status}`}
            aria-label="Review result"
            aria-live="polite"
          >
            <div className="result-header">
              <span className="result-icon">
                {result.status === 'ready' ? (
                  <CheckCheck size={19} />
                ) : result.status === 'clarify' ? (
                  <HelpCircle size={19} />
                ) : (
                  <Sparkles size={19} />
                )}
              </span>
              <div>
                <span className="eyebrow">
                  {result.source === 'sample' ? 'ILLUSTRATIVE SAMPLE' : 'PROMPT REVIEW'}
                </span>
                <h2>{label}</h2>
              </div>
            </div>
            <p className="result-summary">{result.summary}</p>
            {result.questions.length > 0 && (
              <ol className="questions">
                {result.questions.map((question) => (
                  <li key={question}>{question}</li>
                ))}
              </ol>
            )}
            {result.revisedPrompt && <div className="revised-prompt">{result.revisedPrompt}</div>}
            {result.changes.length > 0 && (
              <div className="change-list">
                {result.changes.map((change) => (
                  <span key={change}>
                    <Check size={13} />
                    {change}
                  </span>
                ))}
              </div>
            )}
            {stale && (
              <p className="stale-message">
                Your draft changed. Review it again before applying this version.
              </p>
            )}
            <div className="result-actions">
              {onApply && result.status !== 'clarify' && result.source !== 'sample' && (
                <button className="button button-dark" disabled={stale} onClick={apply}>
                  Use in {site}
                  <CornerDownLeft size={15} />
                </button>
              )}
              {result.status !== 'clarify' && (
                <>
                  <button
                    className="button button-outline"
                    onClick={() => copy(result.revisedPrompt || reviewedPrompt)}
                  >
                    <Clipboard size={14} />
                    Copy
                  </button>
                  <button
                    className="icon-button"
                    aria-label="Save prompt on this device"
                    disabled={!storageReady}
                    onClick={() => savePrompt(result.revisedPrompt || reviewedPrompt)}
                  >
                    <Bookmark size={16} />
                  </button>
                </>
              )}
              {applied && onUndo && (
                <button
                  className="text-button"
                  onClick={() =>
                    onUndo()
                      .then(() => {
                        setApplied(false);
                        setNotice('Original draft restored.');
                      })
                      .catch((err) => setError(err.message))
                  }
                >
                  <Undo2 size={14} />
                  Undo
                </button>
              )}
            </div>
          </section>
        )}
        {notice && (
          <div className="message success-message" role="status">
            <Check size={15} />
            {notice}
          </div>
        )}
        {!result && !busy && (
          <div className="quiet-note">
            <div className="tiny-spark">✳</div>
            <p>
              Good prompts don’t have to be longer.
              <br />
              <strong>Just a little more you.</strong>
            </p>
          </div>
        )}
      </div>

      <div
        hidden={tab !== 'saved'}
        className="workspace-body secondary-pane"
        role="tabpanel"
        id={`${workspaceId}-panel-saved`}
        aria-labelledby={`${workspaceId}-tab-saved`}
        tabIndex={0}
      >
        <span className="eyebrow">KEEP THE GOOD ONES</span>
        <h1>Your little library.</h1>
        <p className="muted">Only prompts you choose to save. Stored on this device.</p>
        {saved.length === 0 ? (
          <div className="empty-library">
            <Bookmark size={34} strokeWidth={1.2} />
            <h2>A good idea deserves a second outing.</h2>
            <p>Save a prompt after a review and find it here.</p>
            <button className="button button-dark" onClick={() => setTab('review')}>
              Review a prompt
              <ArrowRight size={15} />
            </button>
          </div>
        ) : (
          <div className="saved-list">
            {saved.map((item) => (
              <article key={item.id}>
                <span className="eyebrow">SAVED {item.date}</span>
                <p>{item.text}</p>
                <div>
                  <button
                    className="text-button"
                    onClick={() => {
                      setPrompt(item.text);
                      setSampleMode(!!samples.find((sample) => sample.prompt === item.text));
                      setResult(null);
                      setTab('review');
                    }}
                  >
                    Open in reviewer
                    <ArrowUpRight size={14} />
                  </button>
                  <button
                    className="icon-button"
                    aria-label="Delete saved prompt"
                    onClick={async () => {
                      const next = saved.filter((savedItem) => savedItem.id !== item.id);
                      if (await persist({ saved: next })) setSaved(next);
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <div
        hidden={tab !== 'preferences'}
        className="workspace-body secondary-pane"
        role="tabpanel"
        id={`${workspaceId}-panel-preferences`}
        aria-labelledby={`${workspaceId}-tab-preferences`}
        tabIndex={0}
      >
        <span className="eyebrow">MAKE ROOM FOR YOUR VOICE</span>
        <h1>Sound like yourself.</h1>
        <p className="muted">Small preferences, better context. Saved only when you choose.</p>
        <fieldset className="voice-fieldset">
          <legend className="field-label">How should your prompts feel?</legend>
          <div className="voice-options">
            {(
              [
                ['original', 'Keep my voice', 'Your words, with a little structure.'],
                ['concise', 'A little leaner', 'Trim repetition. Keep the meaning.'],
                ['detailed', 'Room for detail', 'Keep useful context and nuance.'],
              ] as const
            ).map(([value, title, description]) => (
              <label key={value} className={preferences.voice === value ? 'chosen' : ''}>
                <input
                  type="radio"
                  name={`${workspaceId}-voice`}
                  value={value}
                  checked={preferences.voice === value}
                  onChange={() => setPreferences({ ...preferences, voice: value })}
                />
                <span>
                  <strong>{title}</strong>
                  <small>{description}</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="field-label" htmlFor="context">
          Context you want to share <span>Optional</span>
        </label>
        <textarea
          className="context-input"
          id="context"
          aria-describedby={`${workspaceId}-context-help`}
          maxLength={3000}
          value={preferences.context}
          onChange={(event) => setPreferences({ ...preferences, context: event.target.value })}
          placeholder="For example: Keep technical acronyms. Ask before making big assumptions."
        />
        <p className="field-hint" id={`${workspaceId}-context-help`}>
          Included with live reviews. Leave out private or sensitive details.
        </p>
        <button
          className="button button-dark"
          disabled={!storageReady}
          onClick={async () => {
            if (await persist({ preferences })) setNotice('Preferences saved on this device.');
          }}
        >
          Save preferences
          <Check size={15} />
        </button>
        <button
          className="text-button reset-preferences"
          onClick={async () => {
            const cleared: Preferences = { voice: 'original', context: '' };
            setPreferences(cleared);
            if (await persist({ preferences: cleared }))
              setNotice('Preferences cleared on this device.');
          }}
        >
          Reset preferences
        </button>
        {notice && (
          <div className="message success-message" role="status">
            <Check size={15} />
            {notice}
          </div>
        )}
      </div>
      {tab !== 'review' && error && (
        <div role="alert" className="message error-message">
          <HelpCircle size={16} />
          <span>{error}</span>
        </div>
      )}
      <footer className="workspace-footer">
        <span>
          <span className="status-dot" />
          Development preview
        </span>
        <button onClick={onAccount}>
          <UserRound size={14} />
          Connect account
          <ArrowUpRight size={12} />
        </button>
      </footer>
    </div>
  );
}
