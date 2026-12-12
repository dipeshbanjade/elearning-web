import { useCallback, useEffect, useState } from "react";
import Select from "react-select";
import {
  DataGrid,
  type GridColDef,
  type GridRenderCellParams,
} from "@mui/x-data-grid";
import RightPanel from "../../../component/rightPanel";
import superAdminApi from "../../../api/superAdminApi";
import superAdminRoute from "../superAdminRoute";
import Loading from "../../../helper/Loading";
import type { UserRecord } from "../../../propsInterface/Interface";
import { useToast } from "../../../component/Toast";
import { useCategoryScope } from "../../../component/CategoryScope";

interface Option {
  value: string;
  label: string;
}

interface Grade {
  id: number;
  name: string;
}

interface SubSubCategoryOption {
  id: number;
  name: string;
}

interface GradeWithSubjects {
  id: number;
  name: string;
  subSubCategories: SubSubCategoryOption[];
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

interface AssignmentRow {
  id: number;
  grade: Option | null;
  subjects: Option[];
}

const createAssignmentRow = (id: number): AssignmentRow => ({
  id,
  grade: null,
  subjects: [],
});

export default function ClassSubjectAssignment() {
  const { showToast } = useToast();
  const { categoryId: categoryFilter } = useCategoryScope();
  const [loading, setLoading] = useState(false);
  const [teacherList, setTeacherList] = useState<UserRecord[]>([]);
  const [selectedTeacher, setSelectedTeacher] = useState<UserRecord | null>(
    null,
  );
  const [search, setSearch] = useState("");
  const [grades, setGrades] = useState<Grade[]>([]);
  const [selectedGradeId, setSelectedGradeId] = useState("");
  const [assignmentRows, setAssignmentRows] = useState<AssignmentRow[]>([]);
  const [removedAssignmentRows, setRemovedAssignmentRows] = useState<
    { categoryId: string; subCatId: string }[]
  >([]);
  const [gradeOptions, setGradeOptions] = useState<GradeWithSubjects[]>([]);
  const [assignments, setAssignments] = useState<TeacherAssignDoc[]>([]);
  const [nextRowId, setNextRowId] = useState(1);
  const [assignmentError, setAssignmentError] = useState("");

  const fetchGradeSubject = async (catId: string) => {
    try {
      const res = await superAdminApi.fetchSubCatSubsubCat(catId);
      console.log("response", res);
      if (res?.success === true) {
        setGradeOptions(res?.data ?? []);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchTeacherData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await superAdminApi.fetchUsersByRole("teacher", {
        havePagination: false,
        catId: categoryFilter || undefined,
      });
      setTeacherList(res?.data ?? []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [categoryFilter]);

  const fetchAssignments = useCallback(async () => {
    try {
      const res = await superAdminApi.fetchAllTeacherAssign();
      setAssignments(res?.data ?? []);
    } catch (error) {
      console.error(error);
    }
  }, []);

  const fetchGrades = useCallback(async () => {
    try {
      const res = await superAdminRoute.getAllSubCategories(
        1,
        1000,
        undefined,
        categoryFilter || undefined,
      );
      setGrades(res?.data ?? []);
    } catch (error) {
      console.error(error);
    }
  }, [categoryFilter]);

  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!ignore) {
        await fetchTeacherData();
        await fetchAssignments();
        await fetchGrades();
      }
    })();
    return () => {
      ignore = true;
    };
  }, [fetchTeacherData, fetchAssignments, fetchGrades]);

  useEffect(() => {
    setSelectedGradeId("");
  }, [categoryFilter]);

  const getAssignedGrades = (userId: string): AssignedGrade[] =>
    assignments
      .find((doc) => String(doc.userId) === String(userId))
      ?.categories.flatMap((category) => category.grades) ?? [];

  const filteredTeachers = teacherList.filter((teacher) => {
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      teacher.fullname.toLowerCase().includes(term) ||
      teacher.username.toLowerCase().includes(term);
    const matchesGrade =
      !selectedGradeId ||
      getAssignedGrades(teacher._id).some(
        (grade) => String(grade.subCatId) === selectedGradeId,
      );
    return matchesSearch && matchesGrade;
  });

  const openAssign = (teacher: UserRecord) => {
    setAssignmentError("");
    setSelectedTeacher(teacher);
    setGradeOptions([]);
    setRemovedAssignmentRows([]);

    const existingAssignment = assignments.find(
      (assignment) => String(assignment.userId) === String(teacher._id),
    );
    const existingRows = existingAssignment?.categories.flatMap((category) =>
      category.grades.map((grade) => ({
        id: 0,
        grade: { value: String(grade.subCatId), label: grade.subCatName },
        subjects: grade.subjects.map((subject) => ({
          value: String(subject.subsubCatId),
          label: subject.subsubcatName,
        })),
      })),
    );
    const rows = existingRows?.length
      ? existingRows.map((row, index) => ({ ...row, id: index + 1 }))
      : [createAssignmentRow(1)];
    setAssignmentRows(rows);
    setNextRowId(rows.length + 1);

    const catId = teacher.Category?.[0]?._id;
    if (catId) fetchGradeSubject(catId);
  };

  const renderAssignmentSummary = (userId: string) => {
    const assignedGrades = getAssignedGrades(userId);
    if (assignedGrades.length === 0) {
      return <span className="assignment-none">Not assigned yet</span>;
    }

    return (
      <div className="assignment-cell">
        {assignedGrades.map((grade) => (
          <div key={grade.subCatId} className="assignment-cell-row">
            <span className="sa-grade-pill">{grade.subCatName}</span>
            {grade.subjects.length > 0 ? (
              <div className="sa-subject-pills">
                {grade.subjects.map((subject) => (
                  <span
                    key={subject.subsubCatId}
                    className="sa-subject-pill"
                  >
                    {subject.subsubcatName}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-muted small">No subjects</span>
            )}
          </div>
        ))}
      </div>
    );
  };

  const handleGradeChange = (rowId: number, grade: Option | null) => {
    setAssignmentRows((rows) =>
      rows.map((row) =>
        row.id === rowId ? { ...row, grade, subjects: [] } : row,
      ),
    );
  };

  const handleSubjectChange = (rowId: number, subjects: Option[]) => {
    setAssignmentRows((rows) =>
      rows.map((row) => (row.id === rowId ? { ...row, subjects } : row)),
    );
  };

  const addAssignmentRow = () => {
    if (
      assignmentRows.some((row) => !row.grade) ||
      assignmentRows.length >= gradeSelectOptions.length
    ) {
      return;
    }
    setAssignmentRows((rows) => [...rows, createAssignmentRow(nextRowId)]);
    setNextRowId((id) => id + 1);
  };

  const removeAssignmentRow = (rowId: number) => {
    const row = assignmentRows.find((item) => item.id === rowId);
    const grade = row?.grade;
    const categoryId = selectedTeacher?.Category?.[0]?._id;
    if (grade && categoryId) {
      setRemovedAssignmentRows((removedRows) => [
        ...removedRows,
        {
          categoryId,
          subCatId: grade.value,
        },
      ]);
    }
    setAssignmentRows((rows) =>
      rows.length === 1 ? rows : rows.filter((item) => item.id !== rowId),
    );
  };

  const gradeSelectOptions: Option[] = gradeOptions.map((grade) => ({
    value: String(grade.id),
    label: grade.name,
  }));

  const canAddAssignmentRow =
    assignmentRows.every((row) => row.grade) &&
    assignmentRows.length < gradeSelectOptions.length;

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!selectedTeacher || assignmentRows.length === 0) {
      showToast("Please add at least one class and subject.", "error");
      return;
    }

    const incompleteRow = assignmentRows.find(
      (row) => !row.grade || row.subjects.length === 0,
    );
    if (incompleteRow) {
      showToast(
        "Please pick a grade and at least one subject for every row.",
        "error",
      );
      return;
    }

    const selectedGradeIds = assignmentRows.map((row) => row.grade!.value);
    if (new Set(selectedGradeIds).size !== selectedGradeIds.length) {
      showToast("Each class can only be assigned once.", "error");
      return;
    }

    const category = selectedTeacher.Category?.[0];
    if (!category) {
      showToast("This teacher has no category to assign under.", "error");
      return;
    }

    try {
      setSubmitting(true);
      for (const row of assignmentRows) {
        await superAdminApi.assignTeacherGradeSubject({
          userId: selectedTeacher._id,
          categoryId: category._id,
          categoryName: category.name,
          subCatId: row.grade!.value,
          subCatName: row.grade!.label,
          subjects: row.subjects.map((subject) => ({
            subsubCatId: subject.value,
            subsubcatName: subject.label,
          })),
        });
      }
      const currentGradeIds = new Set(
        assignmentRows.map((row) => row.grade!.value),
      );
      const pendingRemovedRows = removedAssignmentRows.filter(
        (removedRow) => !currentGradeIds.has(removedRow.subCatId),
      );
      for (const removedRow of pendingRemovedRows) {
        await superAdminApi.removeTeacherAssignment({
          userId: selectedTeacher._id,
          ...removedRow,
        });
      }
      await fetchAssignments();
      showToast(
        pendingRemovedRows.length > 0
          ? "Teacher assignment removed successfully."
          : "Teacher assignments saved successfully.",
      );
      setSelectedTeacher(null);
    } catch (error) {
      console.error(error);
      const message =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : undefined;
      setAssignmentError(
        message ?? "Could not save the assignment. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const rows = filteredTeachers.map((teacher, index) => ({
    id: teacher._id,
    sn: index + 1,
    fullname: teacher.fullname,
    username: teacher.username,
    category: teacher.Category?.[0]?.name ?? "-",
  }));

  const findTeacher = (id: string) =>
    filteredTeachers.find((teacher) => teacher._id === id);

  const columns: GridColDef[] = [
    { field: "sn", headerName: "SN", width: 70, sortable: false },
    { field: "fullname", headerName: "Full Name", flex: 1, minWidth: 160 },
    { field: "username", headerName: "Email", flex: 1, minWidth: 200 },
    { field: "category", headerName: "Category", width: 150 },
    {
      field: "assignment",
      headerName: "Grades & Subjects",
      flex: 1.6,
      minWidth: 260,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams) =>
        renderAssignmentSummary(params.row.id),
    },
    {
      field: "action",
      headerName: "",
      width: 130,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams) => {
        const teacher = findTeacher(params.row.id);
        if (!teacher) return null;
        const hasAssignment = getAssignedGrades(teacher._id).length > 0;
        return (
          <button
            type="button"
            className="btn btn-sm btn-outline-primary"
            onClick={() => openAssign(teacher)}
            aria-label={
              hasAssignment
                ? `Manage assignments for ${teacher.fullname}`
                : `Assign class and subject to ${teacher.fullname}`
            }
          >
            {hasAssignment ? "Manage" : "+ Assign"}
          </button>
        );
      },
    },
  ];

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-1">
        <h1 className="page-title mb-0">Class &amp; Subject Assignment</h1>
      </div>
      <p className="text-muted mb-3">
        Assign each teacher the grades and subjects they'll teach.
      </p>

      <div className="d-flex align-items-center justify-content-between mb-3">
        <div style={{ maxWidth: 300, flex: 1 }}>
          <input
            type="text"
            placeholder="Search teachers..."
            className="form-control"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div style={{ maxWidth: 240, flex: 1 }} className="ms-3">
          <select
            className="form-select"
            value={selectedGradeId}
            onChange={(event) => setSelectedGradeId(event.target.value)}
          >
            <option value="">All grades</option>
            {grades.map((grade) => (
              <option key={grade.id} value={grade.id}>
                {grade.name}
              </option>
            ))}
          </select>
        </div>
        <span className="text-muted ms-3">
          Total: {filteredTeachers.length}
        </span>
      </div>

      {loading ? (
        <Loading />
      ) : (
        <div className="table-responsive">
          <div style={{ width: "100%" }}>
            <DataGrid
              rows={rows}
              columns={columns}
              getRowHeight={() => "auto" as const}
              hideFooter
              showToolbar
              className="assignment-grid"
            />
          </div>
        </div>
      )}

      <RightPanel
        isOpen={selectedTeacher !== null}
        onClose={() => {
          setAssignmentError("");
          setSelectedTeacher(null);
        }}
        title={selectedTeacher ? `Assign — ${selectedTeacher.fullname}` : ""}
      >
        {assignmentError && (
          <div className="alert alert-danger py-2" role="alert">
            {assignmentError}
          </div>
        )}
        <div className="mb-2">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            className="form-control"
            value={selectedTeacher?.username ?? ""}
            disabled
          />
        </div>

        {selectedTeacher?.Category?.[0]?.name && (
          <p className="assignment-category-line mb-3">
            Category: <strong>{selectedTeacher.Category[0].name}</strong>
          </p>
        )}

        <div className="assignment-rows mb-2">
          {assignmentRows.map((row, index) => {
            const selectedGradeIds = new Set(
              assignmentRows
                .filter((otherRow) => otherRow.id !== row.id)
                .map((otherRow) => otherRow.grade?.value)
                .filter((gradeId): gradeId is string => Boolean(gradeId)),
            );
            const rowGradeOptions = gradeSelectOptions.filter(
              (option) =>
                option.value === row.grade?.value ||
                !selectedGradeIds.has(option.value),
            );
            const subjectOptions = row.grade
              ? (
                  gradeOptions.find(
                    (grade) => String(grade.id) === row.grade?.value,
                  )?.subSubCategories ?? []
                ).map((subject) => ({
                  value: String(subject.id),
                  label: subject.name,
                }))
              : [];

            return (
              <div key={row.id} className="assignment-row-card">
                <div className="assignment-row-head">
                  <span className="assignment-row-label">
                    Class {index + 1}
                  </span>
                  {assignmentRows.length > 1 && (
                    <button
                      type="button"
                      className="assignment-row-remove"
                      onClick={() => removeAssignmentRow(row.id)}
                      aria-label={`Remove class ${index + 1}`}
                      title="Remove class"
                    >
                      &times;
                    </button>
                  )}
                </div>

                <label htmlFor={`grade-${row.id}`}>Grade</label>
                <Select<Option, false>
                  inputId={`grade-${row.id}`}
                  options={rowGradeOptions}
                  value={row.grade}
                  onChange={(option) => handleGradeChange(row.id, option)}
                  classNamePrefix="react-select"
                />

                <label htmlFor={`subject-${row.id}`} className="mt-2">
                  Subjects
                </label>
                <Select<Option, true>
                  inputId={`subject-${row.id}`}
                  isMulti
                  options={subjectOptions}
                  value={row.subjects}
                  onChange={(options) =>
                    handleSubjectChange(row.id, [...options])
                  }
                  classNamePrefix="react-select"
                />
              </div>
            );
          })}
        </div>

        <button
          type="button"
          className="btn btn-sm btn-outline-primary w-100 mb-3"
          onClick={addAssignmentRow}
          disabled={!canAddAssignmentRow}
        >
          + Add another class
        </button>

        <button
          type="button"
          className="btn btn-success w-100"
          onClick={handleSubmit}
          disabled={submitting}
        >
          {submitting ? "Saving…" : "Save Assignment"}
        </button>
      </RightPanel>
    </div>
  );
}
