import { useState, useEffect, useCallback } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import { useNavigate } from "react-router-dom";
import Select from "react-select";
import { checkValidation } from "../validation";
import {
  checkEmail,
  checkPassword,
  getErrorMessage,
} from "../../../helper/helper";
import { loginAsUser } from "../../../helper/impersonation";
import superAdminApi from "../../../api/superAdminApi";
import superAdminRoute from "../superAdminRoute";
import Loading from "../../../helper/Loading";
import RightPanel from "../../../component/rightPanel";
import LearnerList from "./lists";
import UserProfileView from "../../../component/UserProfileView";
import type { UserRecord } from "../../../propsInterface/Interface";
import { useToast } from "../../../component/Toast";
import { useConfirm } from "../../../component/Confirm";
import { useCategoryScope } from "../../../component/CategoryScope";

const USER_ROLE = "user";

interface Category {
  id: number;
  name: string;
}

interface SubCategory {
  id: number;
  name: string;
  categoryId: number;
}

interface SubSubCategory {
  id: number;
  name: string;
  categoryId: number;
  subCategoryId: number;
}

interface Option {
  value: string;
  label: string;
}

const emptyCreateForm = {
  fullname: "",
  username: "",
  password: "",
  catId: "",
  subcatId: "",
  subsubCatIds: [] as string[],
};

const emptyEditForm = {
  fullname: "",
  phoneNo: "",
  catId: "",
  subcatId: "",
  subsubCatIds: [] as string[],
};

const emptyErrors = {
  fullnameErr: "",
  usernameErr: "",
  passwordErr: "",
  catIdErr: "",
  subcatIdErr: "",
};

export default function ManageLearner() {
  const { showToast } = useToast();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const { categoryId: categoryFilter } = useCategoryScope();
  const [learners, setLearners] = useState<UserRecord[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [subSubCategories, setSubSubCategories] = useState<SubSubCategory[]>(
    [],
  );

  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [viewingUser, setViewingUser] = useState<UserRecord | null>(null);
  const [createForm, setCreateForm] = useState(emptyCreateForm);
  const [editForm, setEditForm] = useState(emptyEditForm);
  const [errors, setErrors] = useState(emptyErrors);
  const [panelOpen, setPanelOpen] = useState(false);
  const [passwordLearner, setPasswordLearner] = useState<UserRecord | null>(
    null,
  );
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [bulkApproving, setBulkApproving] = useState(false);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [selectedGradeId, setSelectedGradeId] = useState("");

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

  const fetchCategoryOptions = useCallback(async () => {
    try {
      const [catRes, subCatRes, subSubCatRes] = await Promise.all([
        superAdminRoute.getAllCategories(1, 1000),
        superAdminRoute.getAllSubCategories(1, 1000),
        superAdminRoute.getAllSubSubCategories(1, 1000),
      ]);
      setCategories(catRes?.data ?? []);
      setSubCategories(subCatRes?.data ?? []);
      setSubSubCategories(subSubCatRes?.data ?? []);
    } catch (error) {
      console.error(error);
    }
  }, []);

  const fetchLearners = useCallback(async () => {
    try {
      setLoading(true);
      const res = await superAdminApi.fetchUsersByRole(USER_ROLE, {
        page,
        limit,
        search,
        subCatId: selectedGradeId || undefined,
        catId: categoryFilter || undefined,
      });
      if (res) {
        const pagination = res?.pagination ?? {};
        setLearners(res?.data ?? []);
        setTotalPage(parseInt(pagination.totalPages) || 1);
        setTotalCount(parseInt(pagination.total) || 0);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, selectedGradeId, categoryFilter]);

  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!ignore) await fetchCategoryOptions();
    })();
    return () => {
      ignore = true;
    };
  }, [fetchCategoryOptions]);

  useEffect(() => {
    setSelectedGradeId("");
    setPage(1);
  }, [categoryFilter]);

  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!ignore) await fetchLearners();
    })();
    return () => {
      ignore = true;
    };
  }, [fetchLearners]);

  const resetForm = () => {
    setEditingUser(null);
    setCreateForm(emptyCreateForm);
    setEditForm(emptyEditForm);
    setErrors(emptyErrors);
    setPanelOpen(false);
  };

  const openCreatePanel = () => {
    setEditingUser(null);
    setCreateForm(emptyCreateForm);
    setErrors(emptyErrors);
    setPanelOpen(true);
  };

  const handleCreateChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setCreateForm((prev) => {
      if (name === "catId")
        return { ...prev, catId: value, subcatId: "", subsubCatIds: [] };
      if (name === "subcatId")
        return { ...prev, subcatId: value, subsubCatIds: [] };
      return { ...prev, [name]: value };
    });
  };

  const handleEditChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setEditForm((prev) => {
      if (name === "catId")
        return { ...prev, catId: value, subcatId: "", subsubCatIds: [] };
      if (name === "subcatId")
        return { ...prev, subcatId: value, subsubCatIds: [] };
      return { ...prev, [name]: value };
    });
  };

  const handleCreateSubjectsChange = (options: readonly Option[]) => {
    setCreateForm((prev) => ({
      ...prev,
      subsubCatIds: options.map((option) => option.value),
    }));
  };

  const handleEditSubjectsChange = (options: readonly Option[]) => {
    setEditForm((prev) => ({
      ...prev,
      subsubCatIds: options.map((option) => option.value),
    }));
  };

  const validateCreate = () => {
    const next = { ...emptyErrors };
    let ok = true;

    const fullnameErr = checkValidation("name", createForm.fullname);
    if (fullnameErr) {
      next.fullnameErr = fullnameErr;
      ok = false;
    }
    if (!checkEmail(createForm.username)) {
      next.usernameErr = "Enter a valid email address";
      ok = false;
    }
    if (!checkPassword(createForm.password)) {
      next.passwordErr = "Password must be 6–16 characters";
      ok = false;
    }
    if (!createForm.catId) {
      next.catIdErr = "Please select a category";
      ok = false;
    }
    if (!createForm.subcatId) {
      next.subcatIdErr = "Please select a subcategory";
      ok = false;
    }

    setErrors(next);
    return ok;
  };

  const validateEdit = () => {
    const next = { ...emptyErrors };
    let ok = true;

    const fullnameErr = checkValidation("name", editForm.fullname);
    if (fullnameErr) {
      next.fullnameErr = fullnameErr;
      ok = false;
    }
    if (!editForm.catId) {
      next.catIdErr = "Please select a category";
      ok = false;
    }
    if (!editForm.subcatId) {
      next.subcatIdErr = "Please select a subcategory";
      ok = false;
    }

    setErrors(next);
    return ok;
  };

  const handleCreateSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validateCreate()) return;

    try {
      await superAdminApi.createUser({
        fullname: createForm.fullname,
        username: createForm.username,
        password: createForm.password,
        confirmPassword: createForm.password,
        catId: createForm.catId,
        subcatId: createForm.subcatId,
        subsubCatId: createForm.subsubCatIds,
        userRole: USER_ROLE,
      });
      await fetchLearners();
      showToast("Learner created successfully.");
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not create learner."), "error");
    }
    resetForm();
  };

  const handleEditSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingUser || !validateEdit()) return;

    try {
      await superAdminApi.updateUser(editingUser._id, {
        fullname: editForm.fullname,
        phoneNo: editForm.phoneNo,
        catId: editForm.catId,
        subcatId: editForm.subcatId,
        subsubCatId: editForm.subsubCatIds,
      });
      await fetchLearners();
      showToast("Learner updated successfully.");
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not update learner."), "error");
    }
    resetForm();
  };

  const handleEdit = (learner: UserRecord) => {
    setEditingUser(learner);
    setEditForm({
      fullname: learner.fullname,
      phoneNo: learner.phoneNo,
      catId: learner.Category?.[0]?._id ?? "",
      subcatId: learner.SubCategory?.[0]?._id ?? "",
      subsubCatIds: learner.SubSubCategory?.map((s) => s._id) ?? [],
    });
    setErrors(emptyErrors);
    setPanelOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await superAdminApi.deleteUser(id);
      await fetchLearners();
      showToast("Learner deleted successfully.");
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not delete learner."), "error");
    }
  };

  const handleChangePassword = async (id: string) => {
    const learner = learners.find((item) => item._id === id);
    if (!learner) return;
    setPasswordLearner(learner);
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError("");
  };

  const closePasswordModal = () => {
    if (passwordSaving) return;
    setPasswordLearner(null);
    setPasswordError("");
  };

  const handlePasswordSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!passwordLearner) return;
    if (newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    try {
      setPasswordSaving(true);
      await superAdminApi.changeLearnerPassword(
        passwordLearner._id,
        newPassword,
      );
      setPasswordSaving(false);
      closePasswordModal();
      showToast("Learner password changed successfully.");
    } catch (error) {
      console.error(error);
      const message = getErrorMessage(
        error,
        "Could not change the learner password.",
      );
      setPasswordError(message);
      showToast(message, "error");
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleDeactivate = async (id: string) => {
    const ok = await confirm("Deactivate this learner?", { variant: "danger" });
    if (!ok) return;
    try {
      await superAdminApi.deactivateLearner(id);
      await fetchLearners();
      showToast("Learner deactivated successfully.");
    } catch (error) {
      console.error(error);
      showToast(
        getErrorMessage(error, "Could not deactivate learner."),
        "error",
      );
    }
  };

  const handleApprove = async (id: string, isApproved: boolean) => {
    try {
      setApprovingId(id);
      const res = await superAdminApi.approveUser(id, isApproved);
      if (res?.success === false) {
        showToast(
          res?.message ??
            `Could not ${isApproved ? "approve" : "unapprove"} learner.`,
          "error",
        );
        return;
      }
      await fetchLearners();
      showToast(
        `Learner ${isApproved ? "approved" : "unapproved"} successfully.`,
      );
    } catch (error) {
      console.error(error);
      showToast(
        getErrorMessage(
          error,
          `Could not ${isApproved ? "approve" : "unapprove"} learner.`,
        ),
        "error",
      );
    } finally {
      setApprovingId(null);
    }
  };

  const handleBulkApprove = async (ids: string[], isApproved: boolean) => {
    try {
      setBulkApproving(true);
      const res = await superAdminApi.bulkApproveUsers(ids, isApproved);
      if (res?.success === false) {
        showToast(res?.message ?? "Could not update learners.", "error");
        return;
      }
      await fetchLearners();
      showToast(res?.message ?? "Learners updated successfully.");
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not update learners."), "error");
    } finally {
      setBulkApproving(false);
    }
  };

  const handleLoginAs = async (learner: UserRecord) => {
    const ok = await confirm(
      `You'll be switched into ${learner.fullname}'s account. Use "Return to Superadmin" in the banner to come back.`,
      { title: "Log in as this learner?", confirmLabel: "Log in as" },
    );
    if (!ok) return;
    await loginAsUser(learner._id, "/dashboard", navigate, showToast);
  };

  const createSubCategories = subCategories.filter(
    (sc) => String(sc.categoryId) === createForm.catId,
  );
  const editSubCategories = subCategories.filter(
    (sc) => String(sc.categoryId) === editForm.catId,
  );
  const createSubSubCategories = subSubCategories.filter(
    (ssc) => String(ssc.subCategoryId) === createForm.subcatId,
  );
  const editSubSubCategories = subSubCategories.filter(
    (ssc) => String(ssc.subCategoryId) === editForm.subcatId,
  );

  const createSubjectOptions: Option[] = createSubSubCategories.map(
    (ssc) => ({ value: String(ssc.id), label: ssc.name }),
  );
  const editSubjectOptions: Option[] = editSubSubCategories.map((ssc) => ({
    value: String(ssc.id),
    label: ssc.name,
  }));
  const selectedCreateSubjects = createSubjectOptions.filter((option) =>
    createForm.subsubCatIds.includes(option.value),
  );
  const selectedEditSubjects = editSubjectOptions.filter((option) =>
    editForm.subsubCatIds.includes(option.value),
  );

  return (
    <div>
      {loading ? (
        <Loading />
      ) : (
        <>
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h1 className="page-title mb-0">Learner</h1>
            <button
              type="button"
              className="btn btn-primary"
              onClick={openCreatePanel}
            >
              + Add Learner
            </button>
          </div>

          <div className="d-flex align-items-center justify-content-between mb-3">
            <div style={{ maxWidth: 300, flex: 1 }}>
              <input
                type="text"
                placeholder="Search learners..."
                className="form-control"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
            <div style={{ maxWidth: 240, flex: 1 }} className="ms-3">
              <select
                className="form-select"
                value={selectedGradeId}
                onChange={(event) => {
                  setSelectedGradeId(event.target.value);
                  setPage(1);
                }}
              >
                <option value="">All grades</option>
                {subCategories
                  .filter(
                    (subcategory) =>
                      !categoryFilter ||
                      String(subcategory.categoryId) === categoryFilter,
                  )
                  .map((subcategory) => (
                    <option key={subcategory.id} value={subcategory.id}>
                      {subcategory.name}
                    </option>
                  ))}
              </select>
            </div>
            <span className="text-muted ms-3">Total: {totalCount}</span>
          </div>

          <div className="table-responsive">
            {learners.length > 0 ? (
              <LearnerList
                data={learners}
                currentPage={page}
                pageSize={limit}
                totalPage={totalPage}
                onPageChange={setPage}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onChangePassword={handleChangePassword}
                onDeactivate={handleDeactivate}
                onView={setViewingUser}
                onLoginAs={handleLoginAs}
                onApprove={handleApprove}
                approvingId={approvingId}
                onBulkApprove={handleBulkApprove}
                bulkApproving={bulkApproving}
              />
            ) : (
              <h1>No Learner Data found</h1>
            )}
          </div>
        </>
      )}

      <RightPanel
        isOpen={panelOpen}
        onClose={resetForm}
        title={editingUser ? "Edit Learner" : "Add Learner"}
      >
        {editingUser ? (
          <form onSubmit={handleEditSubmit}>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input
                type="email"
                value={editingUser.username}
                className="form-control"
                disabled
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                name="fullname"
                value={editForm.fullname}
                onChange={handleEditChange}
                className="form-control"
              />
              {errors.fullnameErr && (
                <div className="text-danger mt-1">{errors.fullnameErr}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label">Phone</label>
              <input
                type="text"
                name="phoneNo"
                value={editForm.phoneNo}
                onChange={handleEditChange}
                className="form-control"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Category</label>
              <select
                name="catId"
                value={editForm.catId}
                onChange={handleEditChange}
                className="form-select"
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {errors.catIdErr && (
                <div className="text-danger mt-1">{errors.catIdErr}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label">Subcategory</label>
              <select
                name="subcatId"
                value={editForm.subcatId}
                onChange={handleEditChange}
                className="form-select"
                disabled={!editForm.catId}
              >
                <option value="">Select subcategory</option>
                {editSubCategories.map((sc) => (
                  <option key={sc.id} value={sc.id}>
                    {sc.name}
                  </option>
                ))}
              </select>
              {errors.subcatIdErr && (
                <div className="text-danger mt-1">{errors.subcatIdErr}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label">Subjects (optional)</label>
              <Select<Option, true>
                isMulti
                value={selectedEditSubjects}
                options={editSubjectOptions}
                onChange={(options) =>
                  handleEditSubjectsChange([...options])
                }
                isDisabled={!editForm.subcatId}
                placeholder="Select subjects..."
                classNamePrefix="react-select"
              />
            </div>

            <button type="submit" className="btn btn-success w-100">
              Update
            </button>
          </form>
        ) : (
          <form onSubmit={handleCreateSubmit}>
            <div className="mb-3">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                name="fullname"
                value={createForm.fullname}
                onChange={handleCreateChange}
                className="form-control"
              />
              {errors.fullnameErr && (
                <div className="text-danger mt-1">{errors.fullnameErr}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label">Email</label>
              <input
                type="email"
                name="username"
                value={createForm.username}
                onChange={handleCreateChange}
                className="form-control"
              />
              {errors.usernameErr && (
                <div className="text-danger mt-1">{errors.usernameErr}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label">Password</label>
              <input
                type="password"
                name="password"
                value={createForm.password}
                onChange={handleCreateChange}
                className="form-control"
              />
              {errors.passwordErr && (
                <div className="text-danger mt-1">{errors.passwordErr}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label">Category</label>
              <select
                name="catId"
                value={createForm.catId}
                onChange={handleCreateChange}
                className="form-select"
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {errors.catIdErr && (
                <div className="text-danger mt-1">{errors.catIdErr}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label">Subcategory</label>
              <select
                name="subcatId"
                value={createForm.subcatId}
                onChange={handleCreateChange}
                className="form-select"
                disabled={!createForm.catId}
              >
                <option value="">Select subcategory</option>
                {createSubCategories.map((sc) => (
                  <option key={sc.id} value={sc.id}>
                    {sc.name}
                  </option>
                ))}
              </select>
              {errors.subcatIdErr && (
                <div className="text-danger mt-1">{errors.subcatIdErr}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label">Subjects (optional)</label>
              <Select<Option, true>
                isMulti
                value={selectedCreateSubjects}
                options={createSubjectOptions}
                onChange={(options) =>
                  handleCreateSubjectsChange([...options])
                }
                isDisabled={!createForm.subcatId}
                placeholder="Select subjects..."
                classNamePrefix="react-select"
              />
            </div>

            <button type="submit" className="btn btn-success w-100">
              Save
            </button>
          </form>
        )}
      </RightPanel>

      <RightPanel
        isOpen={viewingUser !== null}
        onClose={() => setViewingUser(null)}
        title="Learner Profile"
      >
        {viewingUser && <UserProfileView user={viewingUser} />}
      </RightPanel>

      {passwordLearner && (
        <div
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closePasswordModal();
          }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1100,
            display: "grid",
            placeItems: "center",
            padding: "1rem",
            background: "rgba(15, 23, 42, 0.55)",
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="change-learner-password-title"
            style={{
              width: "min(100%, 430px)",
              borderRadius: "12px",
              background: "#fff",
              boxShadow: "0 20px 60px rgba(15, 23, 42, 0.28)",
              padding: "1.5rem",
            }}
          >
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <h2 id="change-learner-password-title" className="h5 mb-1">
                  Change learner password
                </h2>
                <p className="text-muted mb-0">{passwordLearner.fullname}</p>
              </div>
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={closePasswordModal}
                disabled={passwordSaving}
              />
            </div>

            <form onSubmit={handlePasswordSubmit}>
              <div className="mb-3">
                <label htmlFor="learner-new-password" className="form-label">
                  New password
                </label>
                <input
                  id="learner-new-password"
                  type="password"
                  className="form-control"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  autoFocus
                  minLength={6}
                  required
                />
              </div>
              <div className="mb-3">
                <label
                  htmlFor="learner-confirm-password"
                  className="form-label"
                >
                  Confirm password
                </label>
                <input
                  id="learner-confirm-password"
                  type="password"
                  className="form-control"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  minLength={6}
                  required
                />
              </div>
              {passwordError && (
                <div className="alert alert-danger py-2">{passwordError}</div>
              )}
              <div className="d-flex justify-content-end gap-2">
                <button
                  type="button"
                  className="btn btn-light"
                  onClick={closePasswordModal}
                  disabled={passwordSaving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={passwordSaving}
                >
                  {passwordSaving ? "Saving..." : "Change password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
