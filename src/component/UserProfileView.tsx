import type { UserRecord } from "../propsInterface/Interface";

export interface ProfileAssignedGrade {
  subCatId: string;
  subCatName: string;
  subjects: string[];
}

interface Props {
  user: UserRecord;
  assignedGrades?: ProfileAssignedGrade[];
}

export default function UserProfileView({ user, assignedGrades }: Props) {
  const subjects = user.SubSubCategory ?? [];

  return (
    <div className="user-profile-view">
      <div className="user-profile-header">
        <div className="user-profile-avatar">
          {user.fullname?.charAt(0).toUpperCase() ?? "?"}
        </div>
        <div className="user-profile-heading">
          <div className="user-profile-name">{user.fullname}</div>
          <div className="user-profile-email">{user.username}</div>
        </div>
        {user.isApproved !== undefined && (
          <span
            className={`user-profile-status ${user.isApproved ? "approved" : "pending"}`}
          >
            {user.isApproved ? "Approved" : "Pending approval"}
          </span>
        )}
      </div>

      <div className="user-profile-fields">
        <div className="user-profile-field">
          <span className="user-profile-label">Phone</span>
          <span className="user-profile-value">{user.phoneNo || "-"}</span>
        </div>
        <div className="user-profile-field">
          <span className="user-profile-label">Category</span>
          <span className="user-profile-value">
            {user.Category?.[0]?.name ?? "-"}
          </span>
        </div>
        <div className="user-profile-field">
          <span className="user-profile-label">Grade</span>
          <span className="user-profile-value">
            {user.grade?.name ?? user.SubCategory?.[0]?.name ?? "-"}
          </span>
        </div>
        {user.createdAt && (
          <div className="user-profile-field">
            <span className="user-profile-label">Registered</span>
            <span className="user-profile-value">
              {new Date(user.createdAt).toLocaleDateString()}
            </span>
          </div>
        )}
      </div>

      {subjects.length > 0 && (
        <>
          <h3 className="user-profile-subheading">Subjects</h3>
          <div className="sa-subject-pills">
            {subjects.map((subject) => (
              <span key={subject._id} className="sa-subject-pill">
                {subject.name}
              </span>
            ))}
          </div>
        </>
      )}

      {assignedGrades && (
        <>
          <h3 className="user-profile-subheading">
            Assigned Grades &amp; Subjects
          </h3>
          {assignedGrades.length === 0 ? (
            <p className="text-muted small">No grades assigned yet.</p>
          ) : (
            <div className="sa-teacher-grades">
              {assignedGrades.map((grade) => (
                <div key={grade.subCatId} className="sa-teacher-grade">
                  <span className="sa-grade-pill">{grade.subCatName}</span>
                  {grade.subjects.length > 0 && (
                    <div className="sa-subject-pills">
                      {grade.subjects.map((subject) => (
                        <span key={subject} className="sa-subject-pill">
                          {subject}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
