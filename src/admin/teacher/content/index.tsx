import { useState, useEffect, useCallback, useRef } from "react";
import type { ChangeEvent, DragEvent, SubmitEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Folder, Pencil } from "lucide-react";
import { checkValidation } from "../../superadmin/validation";
import { getErrorMessage } from "../../../helper/helper";
import superAdminRoute from "../../superadmin/superAdminRoute";
import teacherRoute, { type Chapter } from "../teacherRoute";
import Loading from "../../../helper/Loading";
import RightPanel from "../../../component/rightPanel";
import { useToast } from "../../../component/Toast";

interface SubSubCategory {
  id: number;
  name: string;
  subCategoryId: number;
}

interface SubCategory {
  id: number;
  name: string;
}

const emptyChapterForm = {
  chapterTitle: "",
  chapterDesc: "",
  chapterThumbnail: "",
  orderColumn: "",
};

export default function TeacherContent() {
  const { id: subSubCategoryId } = useParams<{ id: string }>();
  if (!subSubCategoryId) return null;

  // Remount whenever the subsubcategory changes so all local state
  // (chapters, open form) resets on its own instead of needing an effect.
  return (
    <TeacherContentBody
      key={subSubCategoryId}
      subSubCategoryId={subSubCategoryId}
    />
  );
}

function TeacherContentBody({
  subSubCategoryId,
}: {
  subSubCategoryId: string;
}) {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [subSubCategory, setSubSubCategory] = useState<SubSubCategory | null>(
    null,
  );
  const [subCategory, setSubCategory] = useState<SubCategory | null>(null);
  const [loading, setLoading] = useState(true);

  const [chapters, setChapters] = useState<Chapter[]>([]);

  const [showChapterForm, setShowChapterForm] = useState(false);
  const [chapterForm, setChapterForm] = useState(emptyChapterForm);
  const [titleErrorMsg, setTitleErrorMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);
  const didDragRef = useRef(false);

  const loadPageData = useCallback(async () => {
    try {
      setLoading(true);
      const [subCatRes, subSubCatRes, chapterRes] = await Promise.all([
        superAdminRoute.getAllSubCategories(1, 1000),
        superAdminRoute.getAllSubSubCategories(1, 1000),
        teacherRoute.fetchChapters(subSubCategoryId),
      ]);

      const ssc = (subSubCatRes?.data ?? []).find(
        (c: SubSubCategory) => String(c.id) === subSubCategoryId,
      );
      setSubSubCategory(ssc ?? null);
      if (ssc) {
        const sc = (subCatRes?.data ?? []).find(
          (c: SubCategory) => c.id === ssc.subCategoryId,
        );
        setSubCategory(sc ?? null);
      }

      setChapters(chapterRes?.data ?? []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [subSubCategoryId]);

  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!ignore) await loadPageData();
    })();
    return () => {
      ignore = true;
    };
  }, [loadPageData]);

  const resetChapterForm = () => {
    setChapterForm(emptyChapterForm);
    setTitleErrorMsg("");
    setEditingId(null);
    setShowChapterForm(false);
  };

  const openAddForm = () => {
    setChapterForm(emptyChapterForm);
    setTitleErrorMsg("");
    setEditingId(null);
    setShowChapterForm(true);
  };

  const handleEdit = (chapter: Chapter) => {
    setEditingId(chapter.id);
    setChapterForm({
      chapterTitle: chapter.chapterTitle,
      chapterDesc: chapter.chapterDesc ?? "",
      chapterThumbnail: chapter.chapterThumbnail ?? "",
      orderColumn:
        chapter.orderColumn != null ? String(chapter.orderColumn) : "",
    });
    setTitleErrorMsg("");
    setShowChapterForm(true);
  };

  const handleChapterFieldChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setChapterForm((prev) => ({ ...prev, [name]: value }));
    if (name === "chapterTitle")
      setTitleErrorMsg(checkValidation("name", value));
  };

  const handleChapterSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const error = checkValidation("name", chapterForm.chapterTitle);
    if (error) {
      setTitleErrorMsg(error);
      return;
    }

    const payload = {
      subSubCategoryId,
      chapterTitle: chapterForm.chapterTitle,
      chapterDesc: chapterForm.chapterDesc,
      chapterThumbnail: chapterForm.chapterThumbnail,
      orderColumn: chapterForm.orderColumn
        ? Number(chapterForm.orderColumn)
        : undefined,
    };

    try {
      setSaving(true);
      if (editingId) {
        const res = await teacherRoute.updateChapter(editingId, payload);
        setChapters((prev) =>
          prev.map((c) => (c.id === editingId ? res.data : c)),
        );
        showToast("Chapter updated successfully.");
      } else {
        const res = await teacherRoute.createChapter(payload);
        setChapters((prev) => [...prev, res.data]);
        showToast("Chapter created successfully.");
      }
      resetChapterForm();
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not save chapter."), "error");
    } finally {
      setSaving(false);
    }
  };

  // Only PATCHes chapters whose position actually changed, then stamps the
  // new order onto local state so the check stays accurate for the next drag.
  const persistOrder = async (orderedChapters: Chapter[]) => {
    const moved = orderedChapters
      .map((chapter, index) => ({ chapter, index }))
      .filter(({ chapter, index }) => chapter.orderColumn !== index);

    if (moved.length === 0) return;

    setReordering(true);
    try {
      await Promise.all(
        moved.map(({ chapter, index }) =>
          teacherRoute.updateChapter(chapter.id, {
            subSubCategoryId,
            chapterTitle: chapter.chapterTitle,
            chapterDesc: chapter.chapterDesc,
            chapterThumbnail: chapter.chapterThumbnail,
            orderColumn: index,
          }),
        ),
      );
      setChapters(
        orderedChapters.map((chapter, index) => ({
          ...chapter,
          orderColumn: index,
        })),
      );
      showToast("Chapter order updated.");
    } catch (error) {
      console.error(error);
      showToast(
        getErrorMessage(error, "Could not save the new chapter order."),
        "error",
      );
      await loadPageData();
    } finally {
      setReordering(false);
    }
  };

  const handleCardDragStart = (chapterId: string) => {
    if (reordering) return;
    didDragRef.current = false;
    setDraggedId(chapterId);
  };

  const handleCardDragEnter = (
    e: DragEvent<HTMLDivElement>,
    chapterId: string,
  ) => {
    e.preventDefault();
    if (draggedId && draggedId !== chapterId) setDragOverId(chapterId);
  };

  const handleCardDragEnd = () => {
    setDraggedId(null);
    setDragOverId(null);
  };

  const handleCardDrop = (
    e: DragEvent<HTMLDivElement>,
    targetId: string,
  ) => {
    e.preventDefault();
    setDragOverId(null);
    if (!draggedId || draggedId === targetId) return;

    const sourceIndex = chapters.findIndex((c) => c.id === draggedId);
    const targetIndex = chapters.findIndex((c) => c.id === targetId);
    if (sourceIndex === -1 || targetIndex === -1) return;

    const reordered = [...chapters];
    const [moved] = reordered.splice(sourceIndex, 1);
    reordered.splice(targetIndex, 0, moved);
    setChapters(reordered);
    setDraggedId(null);
    void persistOrder(reordered);
  };

  if (loading) return <Loading />;

  if (!subSubCategory) {
    return (
      <div>
        <h1 className="page-title">Content</h1>
        <p className="text-muted">
          This subsubcategory could not be found. Pick one from the
          Subcategories menu on the left.
        </p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-muted mb-1">
        {subCategory?.name ?? "Subcategory"} / {subSubCategory.name}
      </p>
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h1 className="page-title mb-0">{subSubCategory.name}</h1>
        <button type="button" className="btn btn-primary" onClick={openAddForm}>
          + Add Chapter
        </button>
      </div>

      <RightPanel
        isOpen={showChapterForm}
        onClose={resetChapterForm}
        title={editingId ? "Edit chapter" : "Add chapter"}
      >
        <form onSubmit={handleChapterSubmit}>
          <div className="mb-3">
            <label className="form-label">Chapter title</label>
            <input
              type="text"
              name="chapterTitle"
              value={chapterForm.chapterTitle}
              onChange={handleChapterFieldChange}
              className="form-control"
            />
            {titleErrorMsg && (
              <div className="text-danger mt-1">{titleErrorMsg}</div>
            )}
          </div>

          <div className="mb-3">
            <label className="form-label">Description</label>
            <input
              type="text"
              name="chapterDesc"
              value={chapterForm.chapterDesc}
              onChange={handleChapterFieldChange}
              className="form-control"
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Order column</label>
            <input
              type="number"
              name="orderColumn"
              value={chapterForm.orderColumn}
              onChange={handleChapterFieldChange}
              className="form-control"
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Thumbnail URL (optional)</label>
            <input
              type="text"
              name="chapterThumbnail"
              value={chapterForm.chapterThumbnail}
              onChange={handleChapterFieldChange}
              className="form-control"
            />
          </div>

          <button
            type="submit"
            className="btn btn-success w-100"
            disabled={saving}
          >
            {saving ? "Saving..." : editingId ? "Update" : "Save"}
          </button>
        </form>
      </RightPanel>

      {chapters.length > 1 && (
        <p className="text-muted small mb-2">
          Drag a chapter card to reorder it.
        </p>
      )}

      <div className="tag-folder-grid">
        {chapters.map((chapter) => (
          <div
            key={chapter.id}
            className={[
              "tag-folder-card",
              draggedId === chapter.id ? "dragging" : "",
              dragOverId === chapter.id ? "drag-over" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            draggable={!reordering}
            onDragStart={() => handleCardDragStart(chapter.id)}
            onDrag={() => {
              didDragRef.current = true;
            }}
            onDragEnter={(e) => handleCardDragEnter(e, chapter.id)}
            onDragOver={(e) => e.preventDefault()}
            onDragEnd={handleCardDragEnd}
            onDrop={(e) => handleCardDrop(e, chapter.id)}
            onClick={() => {
              if (didDragRef.current) {
                didDragRef.current = false;
                return;
              }
              navigate(
                `/teacher/content/${subSubCategoryId}/chapter/${chapter.id}`,
              );
            }}
          >
            <button
              type="button"
              className="tag-folder-edit-btn"
              title="Edit chapter"
              onClick={(e) => {
                e.stopPropagation();
                handleEdit(chapter);
              }}
            >
              <Pencil size={13} />
            </button>
            <span className="tag-folder-icon">
              <Folder size={14} />
            </span>
            <span>{chapter.chapterTitle}</span>
            {chapter.chapterDesc && (
              <span className="tag-folder-unit">{chapter.chapterDesc}</span>
            )}
          </div>
        ))}

        {chapters.length === 0 && (
          <p className="text-muted">
            No chapters yet — add one to get started.
          </p>
        )}
      </div>
    </div>
  );
}
