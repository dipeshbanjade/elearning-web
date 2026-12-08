import { useState, useEffect, useCallback } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import { checkValidation } from "../validation";
import { getErrorMessage } from "../../../helper/helper";
import superAdminRoute from "../superAdminRoute";
import Loading from "../../../helper/Loading";
import RightPanel from "../../../component/rightPanel";
import SubCategoriesList from "./list";
import { useToast } from "../../../component/Toast";
import { useCategoryScope } from "../../../component/CategoryScope";

interface SubCategory {
  id: number;
  name: string;
  description: string;
  categoryId: number;
  isActive?: boolean;
}

export default function Subcategories() {
  const { showToast } = useToast();
  const { categories, categoryId: categoryFilter } = useCategoryScope();
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [categoryId, setCategoryId] = useState("");
  const [subCategoryName, setSubCategoryName] = useState("");
  const [description, setDescription] = useState("");
  const [nameErrorMsg, setNameErrorMsg] = useState("");
  const [categoryErrorMsg, setCategoryErrorMsg] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [page, setPage] = useState<number>(1);
  const limit = 20;
  const [totalPage, setTotalPage] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    const handle = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 400);
    return () => clearTimeout(handle);
  }, [searchInput]);

  useEffect(() => {
    setPage(1);
  }, [categoryFilter]);

  const fetchSubCategories = useCallback(async () => {
    try {
      setLoading(true);
      const res = await superAdminRoute.getAllSubCategories(
        page,
        limit,
        search,
        categoryFilter,
      );
      if (res) {
        const pagination = res?.pagination ?? {};
        setSubCategories(res?.data ?? []);
        setTotalPage(parseInt(pagination.totalPages) || 1);
        setTotalCount(parseInt(pagination.total) || 0);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, categoryFilter]);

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

  const resetForm = () => {
    setEditingId(null);
    setCategoryId("");
    setSubCategoryName("");
    setDescription("");
    setNameErrorMsg("");
    setCategoryErrorMsg("");
    setShowForm(false);
  };

  const handleNameChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSubCategoryName(value);
    setNameErrorMsg(checkValidation(name, value));
  };

  const handleCategorySelect = (e: ChangeEvent<HTMLSelectElement>) => {
    setCategoryId(e.target.value);
    setCategoryErrorMsg(e.target.value ? "" : "Please select a category");
  };

  const handleFormSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const error = checkValidation("name", subCategoryName);
    if (error || !categoryId) {
      setNameErrorMsg(error);
      setCategoryErrorMsg(categoryId ? "" : "Please select a category");
      return;
    }

    try {
      const payload = { name: subCategoryName, description, categoryId };
      if (editingId) {
        await superAdminRoute.editSubCategory(editingId, payload);
      } else {
        await superAdminRoute.saveSubCategories(payload);
      }
      await fetchSubCategories();
      showToast(
        editingId
          ? "Subcategory updated successfully."
          : "Subcategory created successfully.",
      );
    } catch (error) {
      console.error(error);
      showToast(
        getErrorMessage(error, "Could not save subcategory."),
        "error",
      );
    }
    resetForm();
  };

  const handleEdit = (subCategory: SubCategory) => {
    setEditingId(subCategory.id);
    setCategoryId(String(subCategory.categoryId));
    setSubCategoryName(subCategory.name);
    setDescription(subCategory.description ?? "");
    setNameErrorMsg("");
    setCategoryErrorMsg("");
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await superAdminRoute.deleteSubCategory(id);
      await fetchSubCategories();
      showToast("Subcategory deleted successfully.");
    } catch (error) {
      console.error(error);
      showToast(
        getErrorMessage(error, "Could not delete subcategory."),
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
            <h1 className="page-title mb-0">Subcategories</h1>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => (showForm ? resetForm() : setShowForm(true))}
            >
              {showForm ? "Close" : "+ Add Subcategory"}
            </button>
          </div>

          <RightPanel
            isOpen={showForm}
            onClose={resetForm}
            title={editingId ? "Edit subcategory" : "Add subcategory"}
          >
            <form onSubmit={handleFormSubmit}>
              <div className="mb-3">
                <label className="form-label">Category</label>
                <select
                  className="form-select"
                  value={categoryId}
                  onChange={handleCategorySelect}
                >
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                {categoryErrorMsg && (
                  <div className="text-danger mt-1">{categoryErrorMsg}</div>
                )}
              </div>
              <div className="mb-3">
                <label className="form-label">Subcategory Name</label>
                <input
                  type="text"
                  name="name"
                  value={subCategoryName}
                  onChange={handleNameChange}
                  className="form-control"
                />
                {nameErrorMsg && (
                  <div className="text-danger mt-1">{nameErrorMsg}</div>
                )}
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
            <div style={{ maxWidth: 300, flex: 1 }}>
              <input
                type="text"
                placeholder="Search subcategories..."
                className="form-control"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
            <span className="text-muted ms-3">Total: {totalCount}</span>
          </div>

          <div className="table-responsive">
            {subCategories.length > 0 ? (
              <SubCategoriesList
                data={subCategories}
                categories={categories}
                currentPage={page}
                pageSize={limit}
                totalPage={totalPage}
                onPageChange={setPage}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ) : (
              <h1>No Subcategories Data found</h1>
            )}
          </div>
        </>
      )}
    </div>
  );
}
