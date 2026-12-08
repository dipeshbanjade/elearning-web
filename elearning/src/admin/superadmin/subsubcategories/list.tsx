import {
  DataGrid,
  type GridColDef,
  type GridRenderCellParams,
} from "@mui/x-data-grid";
import Pagination from "../../../component/Pagination";

interface Category {
  id: number;
  name: string;
}

interface SubCategory {
  id: number;
  name: string;
}

interface SubSubCategory {
  id: number;
  name: string;
  description: string;
  categoryId: number;
  subCategoryId: number;
  isActive?: boolean;
  googleMeetEnabled?: boolean;
}

interface SubSubCategoriesListProps {
  data: SubSubCategory[];
  categories: Category[];
  subCategories: SubCategory[];
  currentPage: number;
  pageSize: number;
  totalPage: number;
  onPageChange: (page: number) => void;
  onEdit: (subSubCategory: SubSubCategory) => void;
  onDelete: (id: number) => void;
  onToggleGoogleMeet?: (id: number, enabled: boolean) => void;
}

export default function SubSubCategoriesList({
  data,
  categories,
  subCategories,
  currentPage,
  pageSize,
  totalPage,
  onPageChange,
  onEdit,
  onDelete,
  onToggleGoogleMeet,
}: SubSubCategoriesListProps) {
  const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));
  const subCategoryNameById = new Map(subCategories.map((c) => [c.id, c.name]));
  const findSubSubCategory = (id: number) => data.find((c) => c.id === id);

  const rows = data.map((subSub, index) => ({
    id: subSub.id,
    sn: (currentPage - 1) * pageSize + index + 1,
    name: subSub.name,
    category: categoryNameById.get(subSub.categoryId) ?? "-",
    subCategory: subCategoryNameById.get(subSub.subCategoryId) ?? "-",
    status: subSub.isActive,
    googleMeetEnabled: subSub.googleMeetEnabled,
  }));

  const columns: GridColDef[] = [
    {
      field: "sn",
      headerName: "SN",
      width: 80,
      sortable: false,
      filterable: false,
    },
    {
      field: "category",
      headerName: "Category",
      width: 150,
    },
    {
      field: "subCategory",
      headerName: "Subcategory",
      width: 180,
    },
    {
      field: "name",
      headerName: "Subsubcategory",
      flex: 1,
    },
    {
      field: "status",
      headerName: "Status",
      width: 150,
      renderCell: (params: GridRenderCellParams) =>
        params.value ? "Active" : "Inactive",
    },
    {
      field: "googleMeetEnabled",
      headerName: "Google Meet",
      width: 140,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams) => (
        <div className="form-check form-switch mb-0">
          <input
            className="form-check-input"
            type="checkbox"
            role="switch"
            checked={!!params.value}
            onChange={(e) =>
              onToggleGoogleMeet?.(params.row.id, e.target.checked)
            }
            disabled={!onToggleGoogleMeet}
          />
        </div>
      ),
    },
    {
      field: "action",
      headerName: "Action",
      width: 200,
      sortable: false,
      renderCell: (params: GridRenderCellParams) => (
        <>
          <button
            className="btn btn-warning btn-sm me-2"
            onClick={() => {
              const subSubCategory = findSubSubCategory(params.row.id);
              if (subSubCategory) onEdit(subSubCategory);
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
        </>
      ),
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
