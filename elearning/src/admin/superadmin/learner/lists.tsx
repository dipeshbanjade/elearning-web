import { useState } from "react";
import {
  DataGrid,
  type GridColDef,
  type GridRenderCellParams,
  type GridRowSelectionModel,
} from "@mui/x-data-grid";
import Pagination from "../../../component/Pagination";
import type {
  UserRecord,
  UserListProps,
} from "../../../propsInterface/Interface";

export default function LearnerList({
  data,
  currentPage,
  pageSize,
  totalPage,
  onPageChange,
  onEdit,
  onDelete,
  onChangePassword,
  onDeactivate,
  onView,
  onLoginAs,
  onApprove,
  approvingId,
  onBulkApprove,
  bulkApproving,
}: UserListProps) {
  const [selectionModel, setSelectionModel] = useState<GridRowSelectionModel>({
    type: "include",
    ids: new Set(),
  });
  const selectedIds = Array.from(selectionModel.ids) as string[];
  const rows = data.map((learner, index) => ({
    id: learner._id,
    sn: (currentPage - 1) * pageSize + index + 1,
    fullname: learner.fullname,
    username: learner.username,
    phoneNo: learner.phoneNo,
    category: learner.Category?.[0]?.name ?? "-",
    grade: learner.grade?.name ?? learner.SubCategory?.[0]?.name ?? "-",
    isApproved: learner.isApproved,
  }));

  const findLearner = (id: string) => data.find((l) => l._id === id);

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
              const learner = findLearner(params.row.id);
              if (learner) onView(learner);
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
      field: "grade",
      headerName: "Grade",
      width: 180,
    },
    {
      field: "isApproved",
      headerName: "Approval",
      width: 140,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams) => (
        <span
          className={
            params.row.isApproved ? "sa-approved-badge" : "sa-pending-badge"
          }
        >
          {params.row.isApproved ? "Approved" : "Pending approval"}
        </span>
      ),
    },
    {
      field: "action",
      headerName: "Action",
      width: 660,
      sortable: false,
      renderCell: (params: GridRenderCellParams) => {
        const learner: UserRecord | undefined = findLearner(params.row.id);
        return (
          <>
            {onApprove && (
              <button
                className={
                  params.row.isApproved
                    ? "btn btn-outline-warning btn-sm me-2"
                    : "btn btn-success btn-sm me-2"
                }
                onClick={() => onApprove(params.row.id, !params.row.isApproved)}
                disabled={approvingId === params.row.id}
              >
                {approvingId === params.row.id
                  ? "Saving…"
                  : params.row.isApproved
                    ? "Unapprove"
                    : "Approve"}
              </button>
            )}
            <button
              className="btn btn-warning btn-sm me-2"
              onClick={() => {
                if (learner) onEdit(learner);
              }}
            >
              Edit
            </button>
            <button
              className="btn btn-danger btn-sm"
              onClick={() => onDelete(params.row.id)}
            >
              Delete
            </button>
            {onChangePassword && (
              <button
                className="btn btn-secondary btn-sm ms-2"
                onClick={() => onChangePassword(params.row.id)}
              >
                Password
              </button>
            )}
            {onDeactivate && (
              <button
                className="btn btn-outline-danger btn-sm ms-2"
                onClick={() => onDeactivate(params.row.id)}
              >
                Deactivate
              </button>
            )}
            {onLoginAs && (
              <button
                className="btn btn-outline-primary btn-sm ms-2"
                onClick={() => {
                  if (learner) onLoginAs(learner);
                }}
              >
                Login as
              </button>
            )}
          </>
        );
      },
    },
  ];

  return (
    <div className="table-responsive">
      {onBulkApprove && selectedIds.length > 0 && (
        <div className="d-flex align-items-center gap-2 mb-2">
          <span className="text-muted">{selectedIds.length} selected</span>
          <button
            type="button"
            className="btn btn-success btn-sm"
            onClick={() => onBulkApprove(selectedIds, true)}
            disabled={bulkApproving}
          >
            {bulkApproving ? "Approving…" : "Approve selected"}
          </button>
          <button
            type="button"
            className="btn btn-outline-warning btn-sm"
            onClick={() => onBulkApprove(selectedIds, false)}
            disabled={bulkApproving}
          >
            {bulkApproving ? "Saving…" : "Unapprove selected"}
          </button>
        </div>
      )}
      <div style={{ height: 500, width: "100%" }}>
        <DataGrid
          rows={rows}
          columns={columns}
          hideFooter
          checkboxSelection
          showToolbar
          rowSelectionModel={selectionModel}
          onRowSelectionModelChange={setSelectionModel}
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
