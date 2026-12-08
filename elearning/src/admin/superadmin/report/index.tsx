import { useState, useEffect, useCallback } from "react";
import superAdminRoute from "../superAdminRoute";
import Loading from "../../../helper/Loading";
import Pagination from "../../../component/Pagination";

interface SubjectReportRow {
  id: number;
  courseName: string;
  categoryName: string;
  subCategoryName: string;
  subjectName: string;
  enrolledCount: number;
  browseCount: number;
}

type SortBy = "popular" | "enrolled" | "browsed";

export default function SubjectReport() {
  const [rows, setRows] = useState<SubjectReportRow[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>("popular");
  const [page, setPage] = useState(1);
  const limit = 20;
  const [totalPage, setTotalPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handle = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 400);
    return () => clearTimeout(handle);
  }, [searchInput]);

  const fetchReport = useCallback(async () => {
    try {
      setLoading(true);
      const res = await superAdminRoute.getSubjectReport(
        page,
        limit,
        search,
        sortBy,
      );
      if (res) {
        const pagination = res?.pagination ?? {};
        setRows(res?.data ?? []);
        setTotalPage(parseInt(pagination.totalPages) || 1);
        setTotalCount(parseInt(pagination.total) || 0);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, sortBy]);

  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!ignore) await fetchReport();
    })();
    return () => {
      ignore = true;
    };
  }, [fetchReport]);

  return (
    <div>
      <h1 className="page-title mb-3">Subject Report</h1>

      <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
        <div style={{ maxWidth: 320, flex: 1 }}>
          <input
            type="text"
            placeholder="Search by course name..."
            className="form-control"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
        <div style={{ maxWidth: 220 }}>
          <select
            className="form-select"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as SortBy);
              setPage(1);
            }}
          >
            <option value="popular">Most popular</option>
            <option value="enrolled">Most enrolled</option>
            <option value="browsed">Most browsed</option>
          </select>
        </div>
      </div>

      {loading ? (
        <Loading />
      ) : (
        <div className="table-responsive">
          {rows.length > 0 ? (
            <table className="table">
              <thead>
                <tr>
                  <th>SN</th>
                  <th>Course</th>
                  <th>Category</th>
                  <th>Subcategory</th>
                  <th>Subject</th>
                  <th>Enrolled</th>
                  <th>Browsed</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={row.id}>
                    <td>{(page - 1) * limit + index + 1}</td>
                    <td>{row.courseName}</td>
                    <td>{row.categoryName}</td>
                    <td>{row.subCategoryName}</td>
                    <td>{row.subjectName}</td>
                    <td>
                      <span className="badge bg-primary">
                        {row.enrolledCount}
                      </span>
                    </td>
                    <td>
                      <span className="badge bg-success">
                        {row.browseCount}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <h1>No subjects found</h1>
          )}
        </div>
      )}

      <div className="d-flex align-items-center justify-content-between">
        <small className="text-muted">{totalCount} subjects</small>
        <Pagination
          currentPage={page}
          totalPages={totalPage}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
