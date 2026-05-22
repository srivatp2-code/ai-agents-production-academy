import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Brain,
  Check,
  ChevronRight,
  ClipboardCheck,
  Database,
  ExternalLink,
  FileText,
  Gauge,
  GitBranch,
  GraduationCap,
  Landmark,
  Layers,
  LockKeyhole,
  Network,
  PlayCircle,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  TerminalSquare,
  Workflow,
  Wrench,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  architectureChoices,
  checklist,
  modules,
  productionBlueprint,
  references,
  scenarioCards,
  type ArchitectureChoice,
  type ChecklistItem,
  type Module,
} from "./data/curriculum";

type QuizAnswers = Record<string, Record<string, number>>;
type DecisionState = {
  path: "fixed" | "mixed" | "dynamic";
  impact: "low" | "medium" | "high";
  action: "read" | "draft" | "write";
  trust: "trusted" | "mixed" | "untrusted";
};

const moduleIcons = [
  Brain,
  Gauge,
  FileText,
  Database,
  Wrench,
  Workflow,
  GitBranch,
  Network,
  ClipboardCheck,
  ShieldCheck,
  Landmark,
  Sparkles,
];

const defaultBuilder = architectureChoices.reduce<Record<string, string>>((acc, choice) => {
  acc[choice.id] = choice.options[0].id;
  return acc;
}, {});

function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = window.localStorage.getItem(key);
      return stored ? (JSON.parse(stored) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const updateValue = (nextValue: T | ((current: T) => T)) => {
    setValue((current) => {
      const resolved =
        typeof nextValue === "function" ? (nextValue as (current: T) => T)(current) : nextValue;
      window.localStorage.setItem(key, JSON.stringify(resolved));
      return resolved;
    });
  };

  return [value, updateValue] as const;
}

function App() {
  const [activeModuleId, setActiveModuleId] = useLocalStorage("academy.activeModule", modules[0].id);
  const [completedModules, setCompletedModules] = useLocalStorage<string[]>(
    "academy.completedModules",
    [],
  );
  const [quizAnswers, setQuizAnswers] = useLocalStorage<QuizAnswers>("academy.quizAnswers", {});
  const [checkedItems, setCheckedItems] = useLocalStorage<string[]>("academy.checklist", []);
  const [builder, setBuilder] = useLocalStorage<Record<string, string>>(
    "academy.architectureBuilder",
    defaultBuilder,
  );
  const [decision, setDecision] = useState<DecisionState>({
    path: "mixed",
    impact: "medium",
    action: "draft",
    trust: "mixed",
  });
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});

  const activeModule = modules.find((module) => module.id === activeModuleId) ?? modules[0];
  const activeIndex = modules.findIndex((module) => module.id === activeModule.id);
  const completionPercent = Math.round((completedModules.length / modules.length) * 100);
  const activeQuizAnswers = quizAnswers[activeModule.id] ?? {};
  const activeScore = activeModule.quiz.reduce((score, question) => {
    return activeQuizAnswers[question.id] === question.answerIndex ? score + 1 : score;
  }, 0);

  const selectedArchitecture = useMemo(() => {
    return architectureChoices.map((choice) => {
      const optionId = builder[choice.id] ?? choice.options[0].id;
      return {
        choice,
        option: choice.options.find((option) => option.id === optionId) ?? choice.options[0],
      };
    });
  }, [builder]);

  const completeModule = () => {
    setCompletedModules((current) =>
      current.includes(activeModule.id)
        ? current.filter((id) => id !== activeModule.id)
        : [...current, activeModule.id],
    );
  };

  const answerQuestion = (questionId: string, choiceIndex: number) => {
    setQuizAnswers((current) => ({
      ...current,
      [activeModule.id]: {
        ...(current[activeModule.id] ?? {}),
        [questionId]: choiceIndex,
      },
    }));
  };

  const toggleChecklistItem = (itemId: string) => {
    setCheckedItems((current) =>
      current.includes(itemId) ? current.filter((id) => id !== itemId) : [...current, itemId],
    );
  };

  const resetProgress = () => {
    setCompletedModules([]);
    setQuizAnswers({});
    setCheckedItems([]);
    setBuilder(defaultBuilder);
    setFlippedCards({});
    window.localStorage.removeItem("academy.activeModule");
    setActiveModuleId(modules[0].id);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            <GraduationCap size={22} />
          </div>
          <div>
            <p className="eyebrow">Fintech PM Track</p>
            <h1>AI Agents Production Academy</h1>
          </div>
        </div>
        <div className="topbar-actions">
          <a className="icon-link" href="#references" title="Open source references">
            <ExternalLink size={18} />
          </a>
          <button className="icon-button" type="button" onClick={resetProgress} title="Reset progress">
            <RotateCcw size={18} />
          </button>
        </div>
      </header>

      <div className="app-layout">
        <aside className="sidebar" aria-label="Learning modules">
          <div className="progress-block">
            <div>
              <p className="eyebrow">Course Progress</p>
              <strong>{completionPercent}% complete</strong>
            </div>
            <span>{completedModules.length}/{modules.length}</span>
          </div>
          <div className="progress-track" aria-hidden="true">
            <div className="progress-fill" style={{ width: `${completionPercent}%` }} />
          </div>
          <nav className="module-nav">
            {modules.map((module, index) => {
              const Icon = moduleIcons[index] ?? BookOpen;
              const isActive = activeModule.id === module.id;
              const isDone = completedModules.includes(module.id);
              return (
                <button
                  className={`module-button ${isActive ? "active" : ""}`}
                  key={module.id}
                  type="button"
                  onClick={() => setActiveModuleId(module.id)}
                >
                  <span className="module-icon" aria-hidden="true">
                    {isDone ? <Check size={18} /> : <Icon size={18} />}
                  </span>
                  <span>
                    <span className="module-meta">
                      {String(index + 1).padStart(2, "0")} / {module.level} / {module.duration}
                    </span>
                    <span className="module-title">{module.title}</span>
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="main-content">
          <DashboardHeader
            activeIndex={activeIndex}
            activeModule={activeModule}
            completedModules={completedModules}
            completionPercent={completionPercent}
          />

          <section className="scenario-strip" aria-label="Fintech scenarios">
            {scenarioCards.map((card) => (
              <article className="scenario-card" key={card.title}>
                <Landmark size={18} />
                <div>
                  <h3>{card.title}</h3>
                  <p>{card.value}</p>
                </div>
              </article>
            ))}
          </section>

          <section className="section-grid" id="course">
            <div className="learning-section">
              <ModuleDetail
                activeModule={activeModule}
                activeIndex={activeIndex}
                activeScore={activeScore}
                activeQuizAnswers={activeQuizAnswers}
                completed={completedModules.includes(activeModule.id)}
                flippedCards={flippedCards}
                onAnswerQuestion={answerQuestion}
                onCompleteModule={completeModule}
                onToggleFlashcard={(cardId) =>
                  setFlippedCards((current) => ({ ...current, [cardId]: !current[cardId] }))
                }
              />
            </div>
            <aside className="support-column">
              <DecisionHelper decision={decision} onDecisionChange={setDecision} />
              <ChecklistPanel checkedItems={checkedItems} onToggle={toggleChecklistItem} />
            </aside>
          </section>

          <section className="wide-section" id="architecture">
            <ArchitectureBuilder
              builder={builder}
              onBuilderChange={(choiceId, optionId) =>
                setBuilder((current) => ({ ...current, [choiceId]: optionId }))
              }
              selectedArchitecture={selectedArchitecture}
            />
          </section>

          <section className="wide-section" id="blueprint">
            <ProductionBlueprint />
          </section>

          <section className="wide-section" id="references">
            <References />
          </section>
        </main>
      </div>
    </div>
  );
}

type DashboardHeaderProps = {
  activeModule: Module;
  activeIndex: number;
  completedModules: string[];
  completionPercent: number;
};

function DashboardHeader({
  activeModule,
  activeIndex,
  completedModules,
  completionPercent,
}: DashboardHeaderProps) {
  return (
    <section className="dashboard-band">
      <div className="dashboard-copy">
        <p className="eyebrow">Active Module {String(activeIndex + 1).padStart(2, "0")}</p>
        <h2>{activeModule.title}</h2>
        <p>{activeModule.subtitle}</p>
        <div className="metric-row" aria-label="Course metrics">
          <div>
            <strong>{modules.length}</strong>
            <span>modules</span>
          </div>
          <div>
            <strong>{completedModules.length}</strong>
            <span>completed</span>
          </div>
          <div>
            <strong>{completionPercent}%</strong>
            <span>progress</span>
          </div>
        </div>
      </div>
      <div className="agent-map" aria-label="Agent production architecture diagram">
        <div className="map-column">
          <MapNode icon={<Target size={17} />} title="PM Goal" text="Scope, metric, risk" />
          <MapNode icon={<Search size={17} />} title="Evidence" text="Policy, case, data" />
        </div>
        <div className="map-spine" aria-hidden="true">
          <ArrowRight size={20} />
        </div>
        <div className="map-core">
          <span className="map-ring" />
          <Brain size={34} />
          <strong>Agent Loop</strong>
          <p>Plan, call tools, inspect, stop</p>
        </div>
        <div className="map-spine" aria-hidden="true">
          <ArrowRight size={20} />
        </div>
        <div className="map-column">
          <MapNode icon={<LockKeyhole size={17} />} title="Controls" text="Guardrails, approvals" />
          <MapNode icon={<BadgeCheck size={17} />} title="Audit" text="Trace, eval, monitor" />
        </div>
      </div>
    </section>
  );
}

function MapNode({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="map-node">
      <span>{icon}</span>
      <div>
        <strong>{title}</strong>
        <small>{text}</small>
      </div>
    </div>
  );
}

type ModuleDetailProps = {
  activeModule: Module;
  activeIndex: number;
  activeScore: number;
  activeQuizAnswers: Record<string, number>;
  completed: boolean;
  flippedCards: Record<string, boolean>;
  onAnswerQuestion: (questionId: string, choiceIndex: number) => void;
  onCompleteModule: () => void;
  onToggleFlashcard: (cardId: string) => void;
};

function ModuleDetail({
  activeModule,
  activeIndex,
  activeScore,
  activeQuizAnswers,
  completed,
  flippedCards,
  onAnswerQuestion,
  onCompleteModule,
  onToggleFlashcard,
}: ModuleDetailProps) {
  return (
    <article className="module-detail">
      <div className="module-heading">
        <div>
          <p className="eyebrow">
            {activeModule.level} / Module {String(activeIndex + 1).padStart(2, "0")}
          </p>
          <h2>{activeModule.title}</h2>
          <p>{activeModule.subtitle}</p>
        </div>
        <button
          className={`complete-button ${completed ? "completed" : ""}`}
          type="button"
          onClick={onCompleteModule}
        >
          {completed ? <Check size={18} /> : <PlayCircle size={18} />}
          {completed ? "Completed" : "Mark complete"}
        </button>
      </div>

      <div className="outcome-grid">
        {activeModule.outcomes.map((outcome) => (
          <div className="outcome" key={outcome}>
            <ChevronRight size={16} />
            <span>{outcome}</span>
          </div>
        ))}
      </div>

      <div className="lesson-list">
        {activeModule.lessons.map((lesson) => (
          <section className="lesson-panel" key={lesson.title}>
            <h3>{lesson.title}</h3>
            <p>{lesson.deepDive}</p>
            <div className="takeaway-list">
              {lesson.takeaways.map((takeaway) => (
                <div className="takeaway" key={takeaway}>
                  <Check size={15} />
                  <span>{takeaway}</span>
                </div>
              ))}
            </div>
            <div className="fintech-example">
              <Landmark size={17} />
              <p>{lesson.fintechExample}</p>
            </div>
            <div className="production-moves">
              <h4>Production moves</h4>
              {lesson.productionMoves.map((move) => (
                <span key={move}>{move}</span>
              ))}
            </div>
            {lesson.snippet ? (
              <pre className="snippet">
                <code>{lesson.snippet}</code>
              </pre>
            ) : null}
          </section>
        ))}
      </div>

      <section className="flashcard-row" aria-label="Concept flashcards">
        {activeModule.flashcards.map((card) => {
          const cardId = `${activeModule.id}-${card.term}`;
          const flipped = flippedCards[cardId];
          return (
            <button
              className={`flashcard ${flipped ? "flipped" : ""}`}
              key={card.term}
              type="button"
              onClick={() => onToggleFlashcard(cardId)}
            >
              <span>{flipped ? card.definition : card.term}</span>
            </button>
          );
        })}
      </section>

      <section className="quiz-panel">
        <div className="quiz-header">
          <div>
            <p className="eyebrow">Knowledge Check</p>
            <h3>{activeScore}/{activeModule.quiz.length} correct</h3>
          </div>
          <ClipboardCheck size={22} />
        </div>
        {activeModule.quiz.map((question) => {
          const selected = activeQuizAnswers[question.id];
          return (
            <div className="quiz-question" key={question.id}>
              <h4>{question.prompt}</h4>
              <div className="choice-list">
                {question.choices.map((choice, index) => {
                  const isSelected = selected === index;
                  const isCorrect = question.answerIndex === index;
                  const className =
                    selected === undefined
                      ? "choice"
                      : isCorrect
                        ? "choice correct"
                        : isSelected
                          ? "choice wrong"
                          : "choice";
                  return (
                    <button
                      className={className}
                      key={choice}
                      type="button"
                      onClick={() => onAnswerQuestion(question.id, index)}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>
              {selected !== undefined ? <p className="answer-note">{question.explanation}</p> : null}
            </div>
          );
        })}
        <div className="checkpoint">
          <Target size={18} />
          <p>{activeModule.checkpoint}</p>
        </div>
      </section>
    </article>
  );
}

function DecisionHelper({
  decision,
  onDecisionChange,
}: {
  decision: DecisionState;
  onDecisionChange: (decision: DecisionState) => void;
}) {
  const result = getDecisionResult(decision);
  return (
    <section className="tool-panel">
      <div className="panel-heading">
        <Workflow size={20} />
        <div>
          <p className="eyebrow">Decision Helper</p>
          <h2>Workflow or agent?</h2>
        </div>
      </div>
      <SegmentedControl
        label="Path"
        value={decision.path}
        options={[
          ["fixed", "Fixed"],
          ["mixed", "Mixed"],
          ["dynamic", "Dynamic"],
        ]}
        onChange={(value) => onDecisionChange({ ...decision, path: value as DecisionState["path"] })}
      />
      <SegmentedControl
        label="Impact"
        value={decision.impact}
        options={[
          ["low", "Low"],
          ["medium", "Medium"],
          ["high", "High"],
        ]}
        onChange={(value) =>
          onDecisionChange({ ...decision, impact: value as DecisionState["impact"] })
        }
      />
      <SegmentedControl
        label="Action"
        value={decision.action}
        options={[
          ["read", "Read"],
          ["draft", "Draft"],
          ["write", "Write"],
        ]}
        onChange={(value) =>
          onDecisionChange({ ...decision, action: value as DecisionState["action"] })
        }
      />
      <SegmentedControl
        label="Data"
        value={decision.trust}
        options={[
          ["trusted", "Trusted"],
          ["mixed", "Mixed"],
          ["untrusted", "Untrusted"],
        ]}
        onChange={(value) =>
          onDecisionChange({ ...decision, trust: value as DecisionState["trust"] })
        }
      />
      <div className={`decision-result ${result.tone}`}>
        <strong>{result.title}</strong>
        <p>{result.detail}</p>
      </div>
    </section>
  );
}

function SegmentedControl({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: [string, string][];
  onChange: (value: string) => void;
}) {
  return (
    <div className="segmented-field">
      <span>{label}</span>
      <div className="segmented-control">
        {options.map(([optionValue, optionLabel]) => (
          <button
            className={value === optionValue ? "selected" : ""}
            key={optionValue}
            type="button"
            onClick={() => onChange(optionValue)}
          >
            {optionLabel}
          </button>
        ))}
      </div>
    </div>
  );
}

function getDecisionResult(decision: DecisionState) {
  if (decision.impact === "high" || decision.action === "write" || decision.trust === "untrusted") {
    return {
      tone: "caution",
      title: "Human-reviewed agent",
      detail:
        "Use a bounded agent only behind approval gates, permission filters, traces, and deterministic policy checks.",
    };
  }
  if (decision.path === "dynamic") {
    return {
      tone: "agent",
      title: "Bounded agent",
      detail:
        "Agency is justified because the path changes by evidence. Limit tools, steps, memory, and completion criteria.",
    };
  }
  if (decision.path === "fixed") {
    return {
      tone: "workflow",
      title: "Workflow with AI assistance",
      detail:
        "Keep the path deterministic and use AI for classification, drafting, summarization, or evidence extraction.",
    };
  }
  return {
    tone: "hybrid",
    title: "Hybrid workflow",
    detail:
      "Use deterministic gates for known stages and a small agent loop only where investigation is genuinely variable.",
  };
}

function ChecklistPanel({
  checkedItems,
  onToggle,
}: {
  checkedItems: string[];
  onToggle: (itemId: string) => void;
}) {
  const grouped = groupChecklist(checklist);
  const percent = Math.round((checkedItems.length / checklist.length) * 100);
  return (
    <section className="tool-panel">
      <div className="panel-heading">
        <ShieldCheck size={20} />
        <div>
          <p className="eyebrow">Readiness</p>
          <h2>{percent}% production ready</h2>
        </div>
      </div>
      <div className="progress-track" aria-hidden="true">
        <div className="progress-fill safe" style={{ width: `${percent}%` }} />
      </div>
      {Object.entries(grouped).map(([group, items]) => (
        <div className="check-group" key={group}>
          <h3>{group}</h3>
          {items.map((item) => {
            const checked = checkedItems.includes(item.id);
            return (
              <label className="check-item" key={item.id}>
                <input
                  checked={checked}
                  type="checkbox"
                  onChange={() => onToggle(item.id)}
                />
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.detail}</small>
                </span>
              </label>
            );
          })}
        </div>
      ))}
    </section>
  );
}

function groupChecklist(items: ChecklistItem[]) {
  return items.reduce<Record<string, ChecklistItem[]>>((groups, item) => {
    groups[item.group] = [...(groups[item.group] ?? []), item];
    return groups;
  }, {});
}

function ArchitectureBuilder({
  builder,
  onBuilderChange,
  selectedArchitecture,
}: {
  builder: Record<string, string>;
  onBuilderChange: (choiceId: string, optionId: string) => void;
  selectedArchitecture: {
    choice: ArchitectureChoice;
    option: ArchitectureChoice["options"][number];
  }[];
}) {
  const highRiskCount = selectedArchitecture.filter(({ option }) => option.risk === "High").length;
  const riskTone = highRiskCount > 1 ? "high" : highRiskCount === 1 ? "medium" : "low";

  return (
    <section className="architecture-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Architecture Builder</p>
          <h2>Assemble a production agent blueprint</h2>
        </div>
        <span className={`risk-summary ${riskTone}`}>{riskTone} risk design</span>
      </div>
      <div className="builder-layout">
        <div className="builder-controls">
          {architectureChoices.map((choice) => (
            <div className="choice-block" key={choice.id}>
              <h3>{choice.label}</h3>
              <div className="option-grid">
                {choice.options.map((option) => (
                  <button
                    className={builder[choice.id] === option.id ? "builder-option selected" : "builder-option"}
                    key={option.id}
                    type="button"
                    onClick={() => onBuilderChange(choice.id, option.id)}
                  >
                    <span>
                      <strong>{option.title}</strong>
                      <small>{option.detail}</small>
                    </span>
                    <em className={`risk-badge ${option.risk.toLowerCase()}`}>{option.risk}</em>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="architecture-map">
          {selectedArchitecture.map(({ choice, option }, index) => (
            <div className="architecture-step" key={choice.id}>
              <span>{index + 1}</span>
              <div>
                <small>{choice.label}</small>
                <strong>{option.title}</strong>
                <p>{option.detail}</p>
              </div>
            </div>
          ))}
          <div className="control-stack">
            <h3>Required control stack</h3>
            <p>
              Identity, permission filters, tool gateway, policy engine, human approvals, traces,
              regression evals, monitoring, and incident runbooks.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProductionBlueprint() {
  return (
    <section className="blueprint-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Production Blueprint</p>
          <h2>Fintech support and compliance agent</h2>
        </div>
        <TerminalSquare size={24} />
      </div>
      <div className="blueprint-flow">
        {productionBlueprint.map((step) => (
          <article className="blueprint-step" key={step.title}>
            <span />
            <div>
              <h3>{step.title}</h3>
              <p>{step.detail}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function References() {
  return (
    <section className="reference-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Primary References</p>
          <h2>Sources behind the curriculum</h2>
        </div>
        <BookOpen size={24} />
      </div>
      <div className="reference-grid">
        {references.map((reference) => (
          <a className="reference-card" href={reference.url} key={reference.url} target="_blank" rel="noreferrer">
            <span>{reference.publisher}</span>
            <h3>{reference.title}</h3>
            <p>{reference.note}</p>
            <ExternalLink size={16} />
          </a>
        ))}
      </div>
    </section>
  );
}

export default App;
