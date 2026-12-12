import { useState, useEffect, useCallback } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import { useNavigate } from "react-router-dom";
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
import TeacherList from "./lists";
import UserProfileView, {
  type ProfileAssignedGrade,
} from "../../../component/UserProfileView";
import type { UserRecord } from "../../../propsInterface/Interface";
import { useToast } from "../../../component/Toast";
import { useConfirm } from "../../../component/Confirm";
import { useCategoryScope } from "../../../component/CategoryScope";

const USER_ROLE = "teacher";

interface Category {
  id: number;
  name: string;
}

interface AssignedSubject {
  subsubCatId: number;
  subsubcatName: string;
}

interface AssignedGrade {
  subCatId: number;
  subCatName: string;
  subjects: AssignedSubject[];
}

interface AssignedCategory {
  categoryId: number;
  categoryName: string;
  grades: AssignedGrade[];
}

interface TeacherAssignDoc {
  userId: number;
  categories: AssignedCategory[];
}

const emptyCreateForm = {
  fullname: "",
  username: "",
  password: "",
  catId: "",
};

const emptyEditForm = {
  fullname: "",
  phoneNo: "",
  catId: "",
};

const emptyErrors = {
  fullnameErr: "",
  usernameErr: "",
  passwordErr: "",
  catIdErr: "",
};

export default function ManageTeacher() {
  const { showToast } = useToast();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const { categoryId: categoryFilter } = useCategoryScope();
  const [teachers, setTeachers] = useState<UserRecord[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [viewingUser, setViewingUser] = useState<UserRecord | null>(null);
  const [assignments, setAssignments] = useState<TeacherAssignDoc[]>([]);
  const [createForm, setCreateForm] = useState(emptyCreateForm);
  const [editForm, setEditForm] = useState(emptyEditForm);
  const [errors, setErrors] = useState(emptyErrors);
  const [panelOpen, setPanelOpen] = useState(false);

  const [passwordTeacher, setPasswordTeacher] = useState<UserRecord | null>(
    null,
  );
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);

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

  const fetchCategoryOptions = useCallback(async () => {
    try {
      const res = await superAdminRoute.getAllCategories(1, 1000);
      setCategories(res?.data ?? []);
    } catch (error) {
      console.error(error);
    }
  }, []);

  const fetchAssignments = useCallback(async () => {
    try {
      const res = await superAdminApi.fetchAllTeacherAssign();
      setAssignments(res?.data ?? []);
    } catch (error) {
      console.error(error);
    }
  }, []);

  const fetchTeachers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await superAdminApi.fetchUsersByRole(USER_ROLE, {
        page,
        limit,
        search,
        catId: categoryFilter || undefined,
      });
      if (res) {
        const pagination = res?.pagination ?? {};
        setTeachers(res?.data ?? []);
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
    setPage(1);
  }, [categoryFilter]);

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
    let ignore = false;
    (async () => {
      if (!ignore) await fetchAssignments();
    })();
    return () => {
      ignore = true;
    };
  }, [fetchAssignments]);

  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!ignore) await fetchTeachers();
    })();
    return () => {
      ignore = true;
    };
  }, [fetchTeachers]);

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
    setCreateForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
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
        userRole: USER_ROLE,
      });
      await fetchTeachers();
      showToast("Teacher created successfully.");
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not create teacher."), "error");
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
      });
      await fetchTeachers();
      showToast("Teacher updated successfully.");
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not update teacher."), "error");
    }
    resetForm();
  };

  const handleEdit = (teacher: UserRecord) => {
    setEditingUser(teacher);
    setEditForm({
      fullname: teacher.fullname,
      phoneNo: teacher.phoneNo,
      catId: teacher.Category?.[0]?._id ?? "",
    });
    setErrors(emptyErrors);
    setPanelOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await superAdminApi.deleteUser(id);
      await fetchTeachers();
      showToast("Teacher deleted successfully.");
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not delete teacher."), "error");
    }
  };

  const handleChangePassword = (id: string) => {
    const teacher = teachers.find((item) => item._id === id);
    if (!teacher) return;
    setPasswordTeacher(teacher);
    setNewPassword("");
    setConfirmNewPassword("");
    setPasswordError("");
  };

  const closePasswordModal = () => {
    if (passwordSaving) return;
    setPasswordTeacher(null);
    setPasswordError("");
  };

  const handlePasswordSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!passwordTeacher) return;
    if (newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    try {
      setPasswordSaving(true);
      await superAdminApi.changeLearnerPassword(passwordTeacher._id, newPassword);
      closePasswordModal();
      showToast("Teacher password changed successfully.");
    } catch (error) {
      console.error(error);
      const message = getErrorMessage(
        error,
        "Could not change the teacher password.",
      );
      setPasswordError(message);
      showToast(message, "error");
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleToggleActive = async (teacher: UserRecord) => {
    const nextActive = teacher.isActive === false;
    const ok = await confirm(
      nextActive
        ? `Activate ${teacher.fullname}?`
        : `Deactivate ${teacher.fullname}? They won't be able to log in until reactivated.`,
      { variant: nextActive ? "primary" : "danger" },
    );
    if (!ok) return;
    try {
      await superAdminApi.setUserActiveStatus(teacher._id, nextActive);
      await fetchTeachers();
      showToast(
        nextActive
          ? "Teacher activated successfully."
          : "Teacher deactivated successfully.",
      );
    } catch (error) {
      console.error(error);
      showToast(
        getErrorMessage(error, "Could not update teacher status."),
        "error",
      );
    }
  };

  const handleLoginAs = async (teacher: UserRecord) => {
    const ok = await confirm(
      `You'll be switched into ${teacher.fullname}'s account. Use "Return to Superadmin" in the banner to come back.`,
      { title: "Log in as this teacher?", confirmLabel: "Log in as" },
    );
    if (!ok) return;
    await loginAsUser(teacher._id, "/teacher", navigate, showToast);
  };

  const getAssignedGrades = (userId: string): ProfileAssignedGrade[] => {
    const doc = assignments.find(
      (assignment) => String(assignment.userId) === String(userId),
    );
    if (!doc) return [];
    return doc.categories
      .flatMap((category) => category.grades)
      .map((grade) => ({
        subCatId: String(grade.subCatId),
        subCatName: grade.subCatName,
        subjects: grade.subjects.map((subject) => subject.subsubcatName),
      }));
  };

  return (
    <div>
      {loading ? (
        <Loading />
      ) : (
        <>
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h1 className="page-title mb-0">Teacher</h1>
            <button
              type="button"
              className="btn btn-primary"
              onClick={openCreatePanel}
            >
              + Add Teacher
            </button>
          </div>

          <div className="d-flex align-items-center justify-content-between mb-3">
            <div style={{ maxWidth: 300, flex: 1 }}>
              <input
                type="text"
                placeholder="Search teachers..."
                className="form-control"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
            <span className="text-muted ms-3">Total: {totalCount}</span>
          </div>

          <div className="table-responsive">
            {teachers.length > 0 ? (
              <TeacherList
                data={teachers}
                currentPage={page}
                pageSize={limit}
                totalPage={totalPage}
                onPageChange={setPage}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onView={setViewingUser}
                onChangePassword={handleChangePassword}
                onToggleActive={handleToggleActive}
                onLoginAs={handleLoginAs}
              />
            ) : (
              <h1>No Teacher Data found</h1>
            )}
          </div>
        </>
      )}

      <RightPanel
        isOpen={panelOpen}
        onClose={resetForm}
        title={editingUser ? "Edit Teacher" : "Add Teacher"}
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

            <button type="submit" className="btn btn-success w-100">
              Save
            </button>
          </form>
        )}
      </RightPanel>

      <RightPanel
        isOpen={viewingUser !== null}
        onClose={() => setViewingUser(null)}
        title="Teacher Profile"
      >
        {viewingUser && (
          <UserProfileView
            user={viewingUser}
            assignedGrades={getAssignedGrades(viewingUser._id)}
          />
        )}
      </RightPanel>

      {passwordTeacher && (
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
            aria-labelledby="change-teacher-password-title"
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
                <h2 id="change-teacher-password-title" className="h5 mb-1">
                  Change teacher password
                </h2>
                <p className="text-muted mb-0">{passwordTeacher.fullname}</p>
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
                <label htmlFor="teacher-new-password" className="form-label">
                  New password
                </label>
                <input
                  id="teacher-new-password"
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
                  htmlFor="teacher-confirm-password"
                  className="form-label"
                >
                  Confirm password
                </label>
                <input
                  id="teacher-confirm-password"
                  type="password"
                  className="form-control"
                  value={confirmNewPassword}
                  onChange={(event) =>
                    setConfirmNewPassword(event.target.value)
                  }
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
