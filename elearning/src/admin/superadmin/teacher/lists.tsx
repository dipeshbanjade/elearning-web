import {
  DataGrid,
  type GridColDef,
  type GridRenderCellParams,
} from "@mui/x-data-grid";
import Pagination from "../../../component/Pagination";
import type {
  UserRecord,
  UserListProps,
} from "../../../propsInterface/Interface";

export default function TeacherList({
  data,
  currentPage,
  pageSize,
  totalPage,
  onPageChange,
  onEdit,
  onDelete,
  onView,
  onChangePassword,
  onToggleActive,
  onLoginAs,
}: UserListProps) {
  const rows = data.map((teacher, index) => ({
    id: teacher._id,
    sn: (currentPage - 1) * pageSize + index + 1,
    fullname: teacher.fullname,
    username: teacher.username,
    phoneNo: teacher.phoneNo,
    category: teacher.Category?.[0]?.name ?? "-",
    isActive: teacher.isActive !== false,
  }));

  const findTeacher = (id: string) => data.find((t) => t._id === id);

  const columns: GridColDef[] = [
    {
      field: "sn",
      headerName: "SN",
      width: 80,
      sortable: false,
      filterable: false,
    },
    {
      field: "fullname",
      headerName: "Full Name",
      flex: 1,
    },
    {
      field: "username",
      headerName: "Username",
      flex: 1,
      renderCell: (params: GridRenderCellParams) =>
        onView ? (
          <button
            type="button"
            className="grid-link-btn"
            onClick={() => {
              const teacher = findTeacher(params.row.id);
              if (teacher) onView(teacher);
            }}
          >
            {params.row.username}
          </button>
        ) : (
          params.row.username
        ),
    },
    {
      field: "phoneNo",
      headerName: "Phone",
      width: 150,
    },
    {
      field: "category",
      headerName: "Category",
      width: 180,
    },
    {
      field: "isActive",
      headerName: "Status",
      width: 100,
      sortable: false,
      renderCell: (params: GridRenderCellParams) => (
        <span
          className={
            params.row.isActive ? "sa-approved-badge" : "sa-pending-badge"
          }
        >
          {params.row.isActive ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      field: "action",
      headerName: "Action",
      width: 460,
      sortable: false,
      renderCell: (params: GridRenderCellParams) => {
        const teacher: UserRecord | undefined = findTeacher(params.row.id);
        return (
          <>
            <button
              className="btn btn-warning btn-sm me-2"
              onClick={() => {
                if (teacher) onEdit(teacher);
              }}
            >
              Edit
            </button>
            {onChangePassword && (
              <button
                className="btn btn-secondary btn-sm me-2"
                onClick={() => onChangePassword(params.row.id)}
              >
                Password
              </button>
            )}
            {onToggleActive && (
              <button
                className={`btn btn-sm me-2 ${params.row.isActive ? "btn-outline-danger" : "btn-outline-success"}`}
                onClick={() => {
                  if (teacher) onToggleActive(teacher);
                }}
              >
                {params.row.isActive ? "Deactivate" : "Activate"}
              </button>
            )}
            {onLoginAs && (
              <button
                className="btn btn-outline-primary btn-sm me-2"
                disabled={!params.row.isActive}
                title={
                  params.row.isActive
                    ? "Log in as this teacher"
                    : "Account is deactivated"
                }
                onClick={() => {
                  if (teacher) onLoginAs(teacher);
                }}
              >
                Login as
              </button>
            )}
            <button
              className="btn btn-danger btn-sm"
              onClick={() => onDelete(params.row.id)}
            >
              Delete
            </button>
          </>
        );
      },
    },
  ];

  return (
    <div className="table-responsive">
      <div style={{ height: 500, width: "100%" }}>
        <DataGrid
          rows={rows}
          columns={columns}
          hideFooter
          checkboxSelection
          showToolbar
        />
      </div>
      <Pagination
        currentPage={currentPage}
        totalPages={totalPage}
        onPageChange={onPageChange}
      />
    </div>
  );
}
