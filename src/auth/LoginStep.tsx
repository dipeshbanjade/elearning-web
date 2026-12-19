import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Globe,
  Landmark,
  Laptop,
  Library,
  Microscope,
  Music,
  Palette,
  Ruler,
  type LucideIcon,
} from "lucide-react";
import LoginApi from "../api/login";
import { getStoredUser, setStoredUser } from "../helper/helper";
import { useToast } from "../component/Toast";

const SUBCATEGORY_ICONS: Record<string, LucideIcon> = {
  Mathematics: Ruler,
  Science: Microscope,
  English: BookOpen,
  History: Landmark,
  "Computer Science": Laptop,
  Art: Palette,
  Music: Music,
  Geography: Globe,
};

type SubCategory = { id: string; name: string; categoryId: string };
type SubSubCategory = { id: string; name: string; subCategoryId: string };

export default function LoginStep() {
  const { showToast } = useToast();
  const [user] = useState(() => getStoredUser());
  const [wizardStep, setWizardStep] = useState<1 | 2>(1);
  const navigate = useNavigate();

  // Step 1 — grade
  const [subcategories, setSubcategories] = useState<SubCategory[]>([]);
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingGrade, setSavingGrade] = useState(false);

  // Step 2 — subjects within that grade
  const [subjects, setSubjects] = useState<SubSubCategory[]>([]);
  const [subjectsLoading, setSubjectsLoading] = useState(false);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>([]);
  const [savingSubjects, setSavingSubjects] = useState(false);

  useEffect(() => {
    if (!user?.token) {
      setLoading(false);
      return;
    }
    LoginApi.fetchSubCategories(user.token)
      .then((res) => {
        if (res?.subCategories) setSubcategories(res.subCategories);
      })
      .finally(() => setLoading(false));
  }, [user?.token]);

  const selectedSubcategory = subcategories.find(
    (s) => s.id === selectedSubcategoryId,
  );

  const goToSubjectStep = async () => {
    if (!selectedSubcategoryId || !user?.token) return;
    setSavingGrade(true);
    try {
      const saveSubcategories = await LoginApi.saveUserSubcategories(
        user.token,
        selectedSubcategoryId,
      );
      if (!saveSubcategories?.success) {
        showToast("Could not save your grade. Please try again.", "error");
        return;
      }

      setStoredUser({
        ...user,
        loginStep: 2,
        subCategoryId: selectedSubcategoryId,
      });

      setSubjectsLoading(true);
      const subjectRes = await LoginApi.fetchSubSubCategories(
        user.token,
        selectedSubcategoryId,
      );
      setSubjects(subjectRes?.data ?? []);
      setSelectedSubjectIds([]);
      setWizardStep(2);
    } catch (error) {
      console.error(error);
      showToast("Could not save your grade. Please try again.", "error");
    } finally {
      setSavingGrade(false);
      setSubjectsLoading(false);
    }
  };

  const toggleSubject = (subjectId: string) => {
    setSelectedSubjectIds((current) =>
      current.includes(subjectId)
        ? current.filter((id) => id !== subjectId)
        : [...current, subjectId],
    );
  };

  const finishOnboarding = async () => {
    if (!user?.token) return;
    if (selectedSubjectIds.length === 0) {
      navigate("/dashboard");
      return;
    }

    setSavingSubjects(true);
    try {
      const res = await LoginApi.saveUserSubjects(
        user.token,
        selectedSubjectIds,
      );
      if (!res?.success) {
        showToast("Could not save your subjects. Please try again.", "error");
        return;
      }
      navigate("/dashboard");
    } catch (error) {
      console.error(error);
      showToast("Could not save your subjects. Please try again.", "error");
    } finally {
      setSavingSubjects(false);
    }
  };

  if (!user)
    return (
      <div className="step-page">
        <div
          className="step-body"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <p style={{ color: "#64748B" }}>Please log in first.</p>
        </div>
      </div>
    );

  if (user.loginStep !== 1) {
    navigate("/dashboard");
    return null;
  }

  return (
    <div className="step-page">
      {/* Top nav */}
      <header className="step-nav">
        <span className="step-nav-logo">eLearning</span>
        <div className="step-nav-progress">
          <span className={`progress-dot ${wizardStep >= 1 ? "active" : ""}`} />
          <span className={`progress-dot ${wizardStep >= 2 ? "active" : ""}`} />
          <span className="progress-label">Step {wizardStep} of 2</span>
        </div>
      </header>

      {wizardStep === 1 ? (
        <>
          {/* Body — step 1: grade */}
          <main className="step-body">
            <div className="step-title">
              <span className="step-badge">Getting started</span>
              <h1>Choose your categories</h1>
              <p>
                Pick the categories you'd like to focus on — you can change
                this later.
              </p>
            </div>

            <div className="subject-grid">
              {subcategories.map((sub) => {
                const Icon = SUBCATEGORY_ICONS[sub.name] ?? Library;
                return (
                  <div
                    key={sub.id}
                    className={`subject-card ${selectedSubcategoryId === sub.id ? "selected" : ""}`}
                    onClick={() => setSelectedSubcategoryId(sub.id)}
                  >
                    <span className="subject-check">
                      <Check size={12} />
                    </span>
                    <div className="subject-icon">
                      <Icon size={28} />
                    </div>
                    <div className="subject-name">{sub.name}</div>
                  </div>
                );
              })}

              {loading && (
                <p
                  style={{
                    gridColumn: "1/-1",
                    color: "#94A3B8",
                    fontSize: ".9rem",
                  }}
                >
                  Loading subcategories…
                </p>
              )}

              {!loading && subcategories.length === 0 && (
                <p
                  style={{
                    gridColumn: "1/-1",
                    color: "#94A3B8",
                    fontSize: ".9rem",
                  }}
                >
                  No subcategories found. Please contact support.
                </p>
              )}
            </div>
          </main>

          <footer className="step-footer">
            <span className="step-footer-info">
              {selectedSubcategory ? (
                <>
                  Selected: <strong>{selectedSubcategory.name}</strong>
                </>
              ) : (
                "Select a grade to continue"
              )}
            </span>
            <button
              className="step-next-btn"
              onClick={goToSubjectStep}
              disabled={!selectedSubcategoryId || savingGrade}
            >
              {savingGrade ? "Saving…" : "Next"}{" "}
              <span className="btn-arrow">
                <ArrowRight size={14} />
              </span>
            </button>
          </footer>
        </>
      ) : (
        <>
          {/* Body — step 2: subjects within the chosen grade */}
          <main className="step-body">
            <div className="step-title">
              <span className="step-badge">Getting started</span>
              <h1>Choose your subjects</h1>
              <p>
                Pick the subjects you're studying in{" "}
                <strong>{selectedSubcategory?.name}</strong> — you can select
                more than one, and change this later.
              </p>
            </div>

            <div className="subject-grid">
              {subjects.map((subject) => {
                const Icon = SUBCATEGORY_ICONS[subject.name] ?? BookOpen;
                return (
                  <div
                    key={subject.id}
                    className={`subject-card ${selectedSubjectIds.includes(subject.id) ? "selected" : ""}`}
                    onClick={() => toggleSubject(subject.id)}
                  >
                    <span className="subject-check">
                      <Check size={12} />
                    </span>
                    <div className="subject-icon">
                      <Icon size={28} />
                    </div>
                    <div className="subject-name">{subject.name}</div>
                  </div>
                );
              })}

              {subjectsLoading && (
                <p
                  style={{
                    gridColumn: "1/-1",
                    color: "#94A3B8",
                    fontSize: ".9rem",
                  }}
                >
                  Loading subjects…
                </p>
              )}

              {!subjectsLoading && subjects.length === 0 && (
                <p
                  style={{
                    gridColumn: "1/-1",
                    color: "#94A3B8",
                    fontSize: ".9rem",
                  }}
                >
                  No subjects found for this grade yet. You can add these
                  later from your dashboard.
                </p>
              )}
            </div>
          </main>

          <footer className="step-footer">
            <button
              className="step-back-btn"
              onClick={() => setWizardStep(1)}
              disabled={savingSubjects}
            >
              <span className="btn-arrow">
                <ArrowLeft size={14} />
              </span>{" "}
              Back
            </button>
            <span className="step-footer-info">
              {selectedSubjectIds.length > 0
                ? `${selectedSubjectIds.length} subject${selectedSubjectIds.length > 1 ? "s" : ""} selected`
                : "Select at least one subject to continue"}
            </span>
            <button
              className="step-next-btn"
              onClick={finishOnboarding}
              disabled={
                savingSubjects ||
                subjectsLoading ||
                (subjects.length > 0 && selectedSubjectIds.length === 0)
              }
            >
              {savingSubjects
                ? "Saving…"
                : subjects.length === 0
                  ? "Skip for now"
                  : "Finish"}{" "}
              <span className="btn-arrow">
                <ArrowRight size={14} />
              </span>
            </button>
          </footer>
        </>
      )}
    </div>
  );
}
