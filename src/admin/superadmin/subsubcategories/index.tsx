import { useState, useEffect, useCallback } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import superAdminRoute from "../superAdminRoute";
import { getErrorMessage } from "../../../helper/helper";
import Loading from "../../../helper/Loading";
import RightPanel from "../../../component/rightPanel";
import SubSubCategoriesList from "./list";
import superAdminApi from "../../../api/superAdminApi";
import { useToast } from "../../../component/Toast";
import { useCategoryScope } from "../../../component/CategoryScope";

interface SubCategory {
  id: number;
  name: string;
  categoryId: number;
}

interface SubSubCategory {
  id: number;
  name: string;
  description: string;
  categoryId: number;
  subCategoryId: number;
  isActive?: boolean;
  subjectId?: number;
  googleMeetEnabled?: boolean;
}

interface Subject {
  id: number;
  subjectName: string;
}

export default function Subsubcategories() {
  const { showToast } = useToast();
  const { categories, categoryId: categoryFilter } = useCategoryScope();
  const [subSubCategories, setSubSubCategories] = useState<SubSubCategory[]>(
    [],
  );
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [subCategoryFilter, setSubCategoryFilter] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [subCategoryId, setSubCategoryId] = useState("");
  const [categoryName, setCategoryName] = useState("");
  const [description, setDescription] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [subCategoryErrorMsg, setSubCategoryErrorMsg] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectId, setSubjectId] = useState("");

  const [page, setPage] = useState<number>(1);
  const limit = 20;
  const [totalPage, setTotalPage] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    setSubCategoryFilter("");
    setPage(1);
  }, [categoryFilter]);

  const fetchSubCategories = useCallback(async () => {
    try {
      const res = await superAdminRoute.getAllSubCategories(1, 1000);
      if (res) {
        setSubCategories(res?.data ?? []);
      }
    } catch (error) {
      console.error(error);
    }
  }, []);

  const fetchSubSubCategories = useCallback(async () => {
    try {
      setLoading(true);
      const res = await superAdminRoute.getAllSubSubCategories(
        page,
        limit,
        undefined,
        categoryFilter,
        subCategoryFilter,
      );
      if (res) {
        const pagination = res?.pagination ?? {};
        setSubSubCategories(res?.data ?? []);
        setTotalPage(parseInt(pagination.totalPages) || 1);
        setTotalCount(parseInt(pagination.total) || 0);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [page, limit, categoryFilter, subCategoryFilter]);

  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!ignore) {
        await fetchSubCategories();
      }
    })();
    return () => {
      ignore = true;
    };
  }, [fetchSubCategories]);

  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!ignore) {
        await fetchSubSubCategories();
      }
    })();
    return () => {
      ignore = true;
    };
  }, [fetchSubSubCategories]);

  const fetchSubjects = useCallback(async () => {
    try {
      const res = await superAdminApi.fetchSubject(1, 1000, undefined, true);
      if (res) {
        setSubjects(res?.data ?? []);
      }
    } catch (error) {
      console.error(error);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!ignore) {
        await fetchSubjects();
      }
    })();
    return () => {
      ignore = true;
    };
  }, [fetchSubjects]);

  const resetForm = () => {
    setEditingId(null);
    setSubCategoryId("");
    setSubjectId("");
    setCategoryName("");
    setDescription("");
    setErrorMsg("");
    setSubCategoryErrorMsg("");
    setShowForm(false);
  };

  const handleSubCategorySelect = (e: ChangeEvent<HTMLSelectElement>) => {
    setSubCategoryId(e.target.value);
    setSubCategoryErrorMsg(e.target.value ? "" : "Please select a subcategory");
  };

  const handleSubCategoryFilterChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setSubCategoryFilter(e.target.value);
    setPage(1);
  };

  const filteredSubCategoryOptions = categoryFilter
    ? subCategories.filter((sc) => String(sc.categoryId) === categoryFilter)
    : subCategories;

  const handleSubjectSelect = (e: ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setSubjectId(value);
    const subject = subjects.find((s) => String(s.id) === value);
    setCategoryName(subject?.subjectName ?? "");
    setErrorMsg(value ? "" : "Please select a subject");
  };

  const handleFormSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!subjectId || !subCategoryId) {
      setErrorMsg(subjectId ? "" : "Please select a subject");
      setSubCategoryErrorMsg(
        subCategoryId ? "" : "Please select a subcategory",
      );
      return;
    }

    const parentSubCategory = subCategories.find(
      (sc) => String(sc.id) === subCategoryId,
    );
    if (!parentSubCategory) {
      setSubCategoryErrorMsg("Selected subcategory could not be found");
      return;
    }

    try {
      const payload = {
        name: categoryName,
        description,
        subCategoryId,
        categoryId: String(parentSubCategory.categoryId),
        subjectId,
      };
      if (editingId) {
        await superAdminRoute.editSubSubCategory(editingId, payload);
      } else {
        await superAdminRoute.saveSubSubCategories(payload);
      }
      await fetchSubSubCategories();
      showToast(
        editingId
          ? "Subsubcategory updated successfully."
          : "Subsubcategory created successfully.",
      );
    } catch (error) {
      console.error(error);
      showToast(
        getErrorMessage(error, "Could not save subsubcategory."),
        "error",
      );
    }
    resetForm();
  };

  const handleEdit = (subSubCategory: SubSubCategory) => {
    setEditingId(subSubCategory.id);
    setSubCategoryId(String(subSubCategory.subCategoryId));
    setSubjectId(
      subSubCategory.subjectId !== undefined
        ? String(subSubCategory.subjectId)
        : "",
    );
    setCategoryName(subSubCategory.name);
    setDescription(subSubCategory.description ?? "");
    setErrorMsg("");
    setSubCategoryErrorMsg("");
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await superAdminRoute.deleteSubSubCategory(id);
      await fetchSubSubCategories();
      showToast("Subsubcategory deleted successfully.");
    } catch (error) {
      console.error(error);
      showToast(
        getErrorMessage(error, "Could not delete subsubcategory."),
        "error",
      );
    }
  };

  const handleToggleGoogleMeet = async (id: number, enabled: boolean) => {
    try {
      await superAdminRoute.editSubSubCategory(id, {
        googleMeetEnabled: enabled,
      });
      await fetchSubSubCategories();
      showToast(
        enabled
          ? "Google Meet enabled for subject."
          : "Google Meet disabled for subject.",
      );
    } catch (error) {
      console.error(error);
      showToast(
        getErrorMessage(error, "Could not update subsubcategory."),
        "error",
      );
    }
  };

  return (
    <div>
      {loading ? (
        <Loading />
      ) : (
        <>
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h1 className="page-title mb-0">Subsubcategories</h1>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => (showForm ? resetForm() : setShowForm(true))}
            >
              {showForm ? "Close" : "+ Add Subsubcategory"}
            </button>
          </div>

          <RightPanel
            isOpen={showForm}
            onClose={resetForm}
            title={editingId ? "Edit subsubcategory" : "Add subsubcategory"}
          >
            <form onSubmit={handleFormSubmit}>
              <div className="mb-3">
                <label className="form-label">Subcategory</label>
                <select
                  className="form-select"
                  value={subCategoryId}
                  onChange={handleSubCategorySelect}
                >
                  <option value="">Select subcategory</option>
                  {subCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                {subCategoryErrorMsg && (
                  <div className="text-danger mt-1">{subCategoryErrorMsg}</div>
                )}
              </div>
              <div className="mb-3">
                <label className="form-label">Subject</label>
                <select
                  className="form-select"
                  value={subjectId}
                  onChange={handleSubjectSelect}
                >
                  <option value="">Select subject</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.subjectName}
                    </option>
                  ))}
                </select>
                {errorMsg && <div className="text-danger mt-1">{errorMsg}</div>}
              </div>
              <div className="mb-3">
                <label className="form-label">Description</label>
                <textarea
                  name="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="form-control"
                  rows={2}
                />
              </div>
              <button type="submit" className="btn btn-success w-100">
                {editingId ? "Update" : "Save"}
              </button>
            </form>
          </RightPanel>

          <div className="d-flex align-items-center justify-content-between mb-3">
            <div style={{ maxWidth: 220 }}>
              <select
                className="form-select"
                value={subCategoryFilter}
                onChange={handleSubCategoryFilterChange}
              >
                <option value="">All subcategories</option>
                {filteredSubCategoryOptions.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <span className="text-muted">Total: {totalCount}</span>
          </div>

          <div className="table-responsive">
            {subSubCategories.length > 0 ? (
              <SubSubCategoriesList
                data={subSubCategories}
                categories={categories}
                subCategories={subCategories}
                currentPage={page}
                pageSize={limit}
                totalPage={totalPage}
                onPageChange={setPage}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onToggleGoogleMeet={handleToggleGoogleMeet}
              />
            ) : (
              <h1>No Subsubcategories Data found</h1>
            )}
          </div>
        </>
      )}
    </div>
  );
}
