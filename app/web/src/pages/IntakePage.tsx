import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  api,
  clientFileUrl,
  errorMessage,
  startBrandExtractChat,
} from '../api';
import { useClientWorkspace } from '../components/ClientWorkspaceShell';
import { buildUploadPath, fileBasename, isImagePath } from '../format';
import type { IntakeField, IntakeSchema, IntakeValue } from '../types';

function isHex6(val: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(val.trim());
}

function toStringArray(val: IntakeValue | undefined): string[] {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string' && val.trim()) return [val];
  return [];
}

function listToLines(val: IntakeValue | undefined): string {
  if (Array.isArray(val)) return val.join('\n');
  if (typeof val === 'string') return val;
  return '';
}

function linesToArray(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

export function IntakePage() {
  const { clientId, detail, setDetail, refreshClient } = useClientWorkspace();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [schema, setSchema] = useState<IntakeSchema | null>(null);
  const [answers, setAnswers] = useState<Record<string, IntakeValue>>({});
  const [listDrafts, setListDrafts] = useState<Record<string, string>>({});
  const [activeStep, setActiveStep] = useState(0);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [launchingExtract, setLaunchingExtract] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const loadSchemaAndAnswers = useCallback(async () => {
    if (!clientId) return;
    setLoading(true);
    try {
      const [schemaRes, clientRes] = await Promise.all([
        api.getIntakeSchema(),
        api.getClient(clientId),
      ]);
      setSchema(schemaRes);
      setDetail(clientRes);
      const initialAnswers = clientRes.intake?.answers ?? {};
      setAnswers(initialAnswers);

      const drafts: Record<string, string> = {};
      for (const section of schemaRes.sections) {
        for (const field of section.fields) {
          if (field.type === 'list') {
            const val = initialAnswers[field.id] ?? field.default;
            drafts[field.id] = listToLines(val);
          }
        }
      }
      setListDrafts(drafts);

      // Jump to requested ?section= and ?field= if present
      const targetSec = searchParams.get('section');
      const targetField = searchParams.get('field');
      if (targetSec || targetField) {
        const idx = schemaRes.sections.findIndex(
          (s) =>
            s.id === targetSec ||
            s.title === targetSec ||
            (targetField
              ? s.fields.some((f) => f.id === targetField)
              : false),
        );
        if (idx >= 0) {
          setActiveStep(idx);
          if (targetField) {
            window.setTimeout(() => {
              document
                .getElementById(`field-${targetField}`)
                ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 60);
          }
        }
      }

      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [clientId, searchParams, setDetail]);

  useEffect(() => {
    void loadSchemaAndAnswers();
  }, [loadSchemaAndAnswers]);

  const sections = schema?.sections ?? [];
  const currentSection = sections[activeStep] ?? null;

  function effectiveValue(field: IntakeField): IntakeValue | undefined {
    const raw = answers[field.id];
    if (raw !== undefined) return raw;
    if ((field.source ?? 'ask') === 'studio' && field.default !== undefined) {
      return field.default;
    }
    return undefined;
  }

  function setFieldValue(fieldId: string, value: IntakeValue) {
    setSaveNotice(null);
    setAnswers((prev) => ({ ...prev, [fieldId]: value }));
  }

  function buildStepPayload(fields: IntakeField[]): Record<string, IntakeValue> {
    const partial: Record<string, IntakeValue> = {};
    for (const field of fields) {
      const val = effectiveValue(field);
      if (field.type === 'list') {
        partial[field.id] = linesToArray(
          listDrafts[field.id] ?? listToLines(val),
        );
      } else if (field.type === 'multiselect') {
        partial[field.id] = toStringArray(val);
      } else if (field.type === 'file') {
        if (field.multiple) {
          partial[field.id] = toStringArray(val);
        } else {
          partial[field.id] = typeof val === 'string' ? val : '';
        }
      } else {
        partial[field.id] = typeof val === 'string' ? val : '';
      }
    }
    return partial;
  }

  async function saveCurrentStep(advance = false) {
    if (!clientId || !currentSection) return;
    setSaving(true);
    setError(null);
    setSaveNotice(null);
    try {
      const partial = buildStepPayload(currentSection.fields);
      const updated = await api.putIntake(clientId, partial);
      setDetail(updated);
      const savedKeys = new Set(currentSection.fields.map((f) => f.id));
      setAnswers((prev) => {
        const serverAnswers = updated.intake?.answers ?? {};
        const next = { ...serverAnswers, ...prev };
        for (const key of savedKeys) {
          if (key in serverAnswers) {
            next[key] = serverAnswers[key];
          } else if (key in partial) {
            next[key] = partial[key];
          }
        }
        return next;
      });
      await refreshClient();
      setSaveNotice(`Saved ${currentSection.title}.`);
      if (advance && activeStep < sections.length - 1) {
        setActiveStep((s) => s + 1);
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleLetClaudeFind() {
    if (!clientId || launchingExtract) return;
    setLaunchingExtract(true);
    setError(null);
    try {
      if (currentSection) {
        const partial = buildStepPayload(currentSection.fields);
        await api.putIntake(clientId, partial);
      }
      const chat = await startBrandExtractChat(clientId);
      navigate(`/chats/${encodeURIComponent(chat.id)}`);
    } catch (err) {
      setError(errorMessage(err));
      setLaunchingExtract(false);
    }
  }

  async function handleFileUpload(
    field: IntakeField,
    fileList: FileList | null,
  ) {
    if (!clientId || !fileList || fileList.length === 0) return;
    const files = field.multiple ? Array.from(fileList) : [fileList[0]];
    setUploadingField(field.id);
    setError(null);
    setSaveNotice(null);

    try {
      const uploadedPaths: string[] = [];
      for (const file of files) {
        const targetPath = buildUploadPath(field.id, field.to, file.name);
        const res = await api.uploadFile(clientId, targetPath, file);
        uploadedPaths.push(res.path);
      }

      const nextValue: IntakeValue = field.multiple
        ? Array.from(
            new Set([...toStringArray(answers[field.id]), ...uploadedPaths]),
          )
        : uploadedPaths[0];

      setAnswers((prev) => ({ ...prev, [field.id]: nextValue }));
      const updated = await api.putIntake(clientId, { [field.id]: nextValue });
      setDetail(updated);
      await refreshClient();
      setSaveNotice(
        `Uploaded ${uploadedPaths.length} file${uploadedPaths.length > 1 ? 's' : ''}.`,
      );
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setUploadingField(null);
    }
  }

  async function removeFilePath(field: IntakeField, pathToRemove: string) {
    if (!clientId) return;
    const nextValue: IntakeValue = field.multiple
      ? toStringArray(answers[field.id]).filter((p) => p !== pathToRemove)
      : '';
    setAnswers((prev) => ({ ...prev, [field.id]: nextValue }));
    try {
      const updated = await api.putIntake(clientId, { [field.id]: nextValue });
      setDetail(updated);
      await refreshClient();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  function jumpToMissing(sectionKey: string, fieldId: string) {
    const idx = sections.findIndex(
      (s) =>
        s.id === sectionKey ||
        s.title === sectionKey ||
        s.fields.some((f) => f.id === fieldId),
    );
    if (idx >= 0) {
      setActiveStep(idx);
      window.setTimeout(() => {
        document
          .getElementById(`field-${fieldId}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 50);
    }
  }

  function renderFieldInput(field: IntakeField) {
    const val = effectiveValue(field);

    if (field.type === 'text') {
      return (
        <input
          id={`input-${field.id}`}
          type="text"
          className="input"
          value={typeof val === 'string' ? val : ''}
          onChange={(e) => setFieldValue(field.id, e.target.value)}
        />
      );
    }

    if (field.type === 'url') {
      return (
        <input
          id={`input-${field.id}`}
          type="url"
          className="input"
          placeholder="https://…"
          value={typeof val === 'string' ? val : ''}
          onChange={(e) => setFieldValue(field.id, e.target.value)}
        />
      );
    }

    if (field.type === 'textarea') {
      return (
        <textarea
          id={`input-${field.id}`}
          rows={3}
          className="textarea"
          value={typeof val === 'string' ? val : ''}
          onChange={(e) => setFieldValue(field.id, e.target.value)}
        />
      );
    }

    if (field.type === 'list') {
      return (
        <textarea
          id={`input-${field.id}`}
          rows={4}
          className="textarea"
          placeholder="One item per line"
          value={listDrafts[field.id] ?? listToLines(val)}
          onChange={(e) => {
            setSaveNotice(null);
            const raw = e.target.value;
            setListDrafts((prev) => ({ ...prev, [field.id]: raw }));
            setAnswers((prev) => ({
              ...prev,
              [field.id]: linesToArray(raw),
            }));
          }}
        />
      );
    }

    if (field.type === 'select') {
      const strVal = typeof val === 'string' ? val : '';
      return (
        <select
          id={`input-${field.id}`}
          className="select"
          value={strVal}
          onChange={(e) => setFieldValue(field.id, e.target.value)}
        >
          <option value="">Select…</option>
          {(field.options ?? []).map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
          {strVal !== '' && !(field.options ?? []).includes(strVal) && (
            <option value={strVal}>{strVal}</option>
          )}
        </select>
      );
    }

    if (field.type === 'multiselect') {
      const selected = toStringArray(val);
      return (
        <div className="checkbox-grid">
          {(field.options ?? []).map((opt) => {
            const checked = selected.includes(opt);
            return (
              <label key={opt} className="checkbox-option">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => {
                    const next = e.target.checked
                      ? [...selected, opt]
                      : selected.filter((item) => item !== opt);
                    setFieldValue(field.id, next);
                  }}
                />
                <span>{opt}</span>
              </label>
            );
          })}
        </div>
      );
    }

    if (field.type === 'color') {
      const hex = typeof val === 'string' ? val : '';
      return (
        <div className="color-input-row">
          <input
            type="color"
            className="color-picker"
            aria-label={`${field.label} color picker`}
            value={isHex6(hex) ? hex : '#2357D9'}
            onChange={(e) =>
              setFieldValue(field.id, e.target.value.toUpperCase())
            }
          />
          <input
            id={`input-${field.id}`}
            type="text"
            className="input tabular"
            placeholder="#2357D9"
            value={hex}
            onChange={(e) => setFieldValue(field.id, e.target.value)}
          />
          {hex !== '' && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setFieldValue(field.id, '')}
            >
              Clear
            </button>
          )}
        </div>
      );
    }

    if (field.type === 'file') {
      const paths = toStringArray(val);
      return (
        <div className="stack-sm">
          <div className="row">
            <input
              id={`input-${field.id}`}
              type="file"
              accept={field.accept}
              multiple={Boolean(field.multiple)}
              disabled={uploadingField === field.id}
              onChange={(e) => {
                void handleFileUpload(field, e.target.files);
                e.target.value = '';
              }}
            />
            {uploadingField === field.id && (
              <span className="small muted">Uploading…</span>
            )}
          </div>

          {paths.length > 0 && (
            <div className="file-preview-list">
              {paths.map((filePath) => {
                const url = clientFileUrl(clientId, filePath);
                const isImg = isImagePath(filePath);
                return (
                  <div
                    key={filePath}
                    className={`file-preview-item${
                      field.id === 'logo_dark' ? ' dark-bg' : ''
                    }`}
                  >
                    {isImg ? (
                      <img
                        src={url}
                        alt={filePath}
                        className="file-preview-img"
                      />
                    ) : (
                      <span className="small">{fileBasename(filePath)}</span>
                    )}
                    <div className="row-between small">
                      <a href={url} target="_blank" rel="noreferrer">
                        {fileBasename(filePath)}
                      </a>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => void removeFilePath(field, filePath)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    return null;
  }

  function renderFieldRow(field: IntakeField, mode: 'ask' | 'find' | 'studio') {
    const showAskBig = mode === 'ask' && Boolean(field.ask);
    const hasCustomAnswer = answers[field.id] !== undefined;
    return (
      <div key={field.id} id={`field-${field.id}`} className="field-group">
        <label className="field-heading-label" htmlFor={`input-${field.id}`}>
          {showAskBig ? (
            <>
              <span className="field-ask-big">
                {field.ask}
                {field.required && <span className="required-mark">*</span>}
              </span>
              <span className="field-internal-label">{field.label}</span>
            </>
          ) : (
            <span className="label" style={{ marginBottom: 0 }}>
              {field.label}
              {field.required && <span className="required-mark">*</span>}
            </span>
          )}
        </label>

        {mode === 'studio' && field.default !== undefined && !hasCustomAnswer && (
          <div className="small muted" style={{ marginBottom: '6px' }}>
            Studio default:{' '}
            {Array.isArray(field.default)
              ? field.default.join(', ')
              : String(field.default)}
          </div>
        )}

        {renderFieldInput(field)}
      </div>
    );
  }

  if (loading || !schema || !detail) {
    return <div className="panel muted">Loading intake…</div>;
  }

  const missing = (detail.completeness?.missing ?? []).filter(
    (m) => m.source !== 'studio',
  );
  const missingIds = new Set(missing.map((m) => m.id));
  const idEnc = encodeURIComponent(clientId);

  const hasAnyFindFields = sections.some((s) =>
    s.fields.some((f) => f.source === 'find'),
  );

  const askFields =
    currentSection?.fields.filter(
      (f) => !f.source || f.source === 'ask',
    ) ?? [];
  const findFields =
    currentSection?.fields.filter((f) => f.source === 'find') ?? [];
  const studioFields =
    currentSection?.fields.filter((f) => f.source === 'studio') ?? [];

  return (
    <div className="stack-lg">
      <div className="row-between">
        <div>
          <h2 className="section-heading">Brand and video intake</h2>
          <p className="small muted">
            Organized in conversation order. Required answers regenerate brand
            guides and tokens.
          </p>
        </div>

        <div className="row">
          {hasAnyFindFields && (
            <button
              type="button"
              className="btn"
              disabled={launchingExtract}
              onClick={() => void handleLetClaudeFind()}
            >
              {launchingExtract
                ? 'Starting Claude…'
                : 'Let Claude find these'}
            </button>
          )}
          <Link
            to={`/clients/${idEnc}/intake/print`}
            className="btn"
          >
            Print conversation guide
          </Link>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {saveNotice && <div className="success-banner">{saveNotice}</div>}

      <div className="intake-layout">
        <aside className="panel stack-md">
          <div className="step-nav">
            {sections.map((sec, idx) => {
              const secMissingCount = sec.fields.filter((f) =>
                missingIds.has(f.id),
              ).length;
              return (
                <button
                  key={sec.id}
                  type="button"
                  className={`step-btn${idx === activeStep ? ' active' : ''}`}
                  onClick={() => {
                    setSaveNotice(null);
                    setActiveStep(idx);
                  }}
                >
                  <span className="tabular">
                    {idx + 1}. {sec.title}
                  </span>
                  {secMissingCount > 0 ? (
                    <span className="tag tag-warn tabular">
                      {secMissingCount}
                    </span>
                  ) : (
                    <span className="tag tag-green">Done</span>
                  )}
                </button>
              );
            })}
          </div>

          {missing.length > 0 && (
            <div className="missing-sidebar-list">
              <div className="small" style={{ fontWeight: 600 }}>
                Missing required ({missing.length})
              </div>
              <div className="stack-xs">
                {missing.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className="missing-jump-btn"
                    onClick={() => jumpToMissing(m.section, m.id)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>

        {currentSection && (
          <section className="panel stack-md">
            <div>
              <div className="small muted tabular">
                Section {activeStep + 1} of {sections.length}
              </div>
              <h3 className="intake-section-title">{currentSection.title}</h3>
              <p className="muted measure">{currentSection.why}</p>
            </div>

            {askFields.length > 0 && (
              <div>{askFields.map((f) => renderFieldRow(f, 'ask'))}</div>
            )}

            {findFields.length > 0 && (
              <div className="intake-find-group stack-sm">
                <div className="row-between">
                  <div>
                    <h4 className="subsection-heading">Claude finds these</h4>
                    <p className="small muted">
                      Drafted from the client website and social links.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={launchingExtract}
                    onClick={() => void handleLetClaudeFind()}
                  >
                    {launchingExtract
                      ? 'Opening chat…'
                      : 'Let Claude find these'}
                  </button>
                </div>
                <div>{findFields.map((f) => renderFieldRow(f, 'find'))}</div>
              </div>
            )}

            {studioFields.length > 0 && (
              <details className="studio-defaults-group">
                <summary className="studio-defaults-summary">
                  Studio defaults ({studioFields.length})
                </summary>
                <div className="studio-defaults-body">
                  {studioFields.map((f) => renderFieldRow(f, 'studio'))}
                </div>
              </details>
            )}

            <div className="row-between" style={{ paddingTop: '8px' }}>
              <button
                type="button"
                className="btn"
                disabled={activeStep === 0 || saving}
                onClick={() => {
                  setSaveNotice(null);
                  setActiveStep((s) => Math.max(0, s - 1));
                }}
              >
                Previous section
              </button>

              <div className="row">
                <button
                  type="button"
                  className="btn"
                  disabled={saving}
                  onClick={() => void saveCurrentStep(false)}
                >
                  {saving ? 'Saving…' : 'Save section'}
                </button>
                {activeStep < sections.length - 1 ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={saving}
                    onClick={() => void saveCurrentStep(true)}
                  >
                    {saving ? 'Saving…' : 'Save and continue'}
                  </button>
                ) : (
                  <Link
                    to={`/clients/${idEnc}`}
                    className="btn btn-primary"
                  >
                    Back to overview
                  </Link>
                )}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
