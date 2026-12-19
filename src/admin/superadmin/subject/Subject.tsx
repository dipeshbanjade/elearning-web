import { useState, useEffect, useCallback } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import { Pencil, Trash2 } from "lucide-react";
import axios from "axios";
import { checkValidation } from "../validation";
import superAdminApi from "../../../api/superAdminApi";
import Loading from "../../../helper/Loading";
import Pagination from "../../../component/Pagination";
import RightPanel from "../../../component/rightPanel";
import { useToast } from "../../../component/Toast";

interface SubjectField {
  id: number;
  subjectName: string;
}

export default function SubjectName() {
  const { showToast } = useToast();
  const [subjectName, setSubjectName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [subjectData, setSubjectData] = useState<SubjectField[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const limit = 20;

  const fetchSubjectData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await superAdminApi.fetchSubject(page, limit);
      if (res) {
        setSubjectData(res?.data ?? []);
        setTotalPage(parseInt(res?.pagination?.totalPages) || 1);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!ignore) {
        await fetchSubjectData();
      }
    })();
    return () => {
      ignore = true;
    };
  }, [fetchSubjectData]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setSubjectName(value);
    setErrorMsg(checkValidation("name", value));
  };

  const handleSaveSubject = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const error = checkValidation("name", subjectName);
    if (error) {
      setErrorMsg(error);
      return false;
    }

    try {
      const saveSubject = editingId
        ? await superAdminApi.editSubject(editingId, { subjectName })
        : await superAdminApi.saveSubject({ subjectName });
      if (saveSubject?.success === false) {
        setErrorMsg(saveSubject?.message);
        showToast(saveSubject?.message ?? "Could not save subject.", "error");
        return;
      }
      setSubjectName("");
      setEditingId(null);
      setErrorMsg("");
      setPanelOpen(false);
      showToast(
        editingId
          ? "Subject updated successfully."
          : "Subject created successfully.",
      );
      await fetchSubjectData();
    } catch (error) {
      console.error(error);
      const serverMessage = axios.isAxiosError(error)
        ? error.response?.data?.message
        : undefined;
      const message = serverMessage ?? "Something went wrong. Please try again.";
      setErrorMsg(message);
      showToast(message, "error");
    }
  };

  const resetForm = () => {
    setSubjectName("");
    setEditingId(null);
    setErrorMsg("");
    setPanelOpen(false);
  };

  const openAddForm = () => {
    setEditingId(null);
    setSubjectName("");
    setErrorMsg("");
    setPanelOpen(true);
  };

  const handleEdit = (subject: SubjectField) => {
    setEditingId(subject.id);
    setSubjectName(subject.subjectName);
    setErrorMsg("");
    setPanelOpen(true);
  };

  return (
    <div>
      {loading ? (
        <Loading />
      ) : (
        <>
          <h1 className="page-title mb-3">Subject</h1>

          <div className="d-flex justify-content-end mb-3">
            <button
              type="button"
              className="btn btn-primary"
              onClick={openAddForm}
            >
              + Add Subject
            </button>
          </div>

          <RightPanel
            isOpen={panelOpen}
            onClose={resetForm}
            title={editingId ? "Edit subject" : "Add subject"}
          >
            <form onSubmit={handleSaveSubject}>
              <div className="mb-3">
                <label className="form-label">Subject Name</label>
                <input
                  type="text"
                  name="subjectName"
                  value={subjectName}
                  onChange={handleChange}
                  className="form-control"
                />
              </div>
              <button
                type="submit"
                className="btn btn-success w-100"
                disabled={subjectName.length < 3}
              >
                {editingId ? "Update" : "Save"}
              </button>
            </form>
            {errorMsg && (
              <small className="text-danger mt-1 text-center">{errorMsg}</small>
            )}
          </RightPanel>

          <div className="table-responsive">
            {subjectData.length > 0 ? (
              <table className="table">
                <thead>
                  <tr>
                    <th>SN</th>
                    <th>Subject Name</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {subjectData.map((subject, index) => (
                    <tr key={subject.id}>
                      <td>{(page - 1) * limit + index + 1}</td>
                      <td>{subject.subjectName}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm btn-info"
                          onClick={() => handleEdit(subject)}
                        >
                          <Pencil size={13} /> Edit
                        </button>
                        <button className="btn btn-sm btn-danger">
                          <Trash2 size={13} /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <h1>No Subject Data found</h1>
            )}
          </div>

          <Pagination
            currentPage={page}
            totalPages={totalPage}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
