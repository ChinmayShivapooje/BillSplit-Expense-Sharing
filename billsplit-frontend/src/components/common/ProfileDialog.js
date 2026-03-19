function ProfileDialog({ user, onClose }) {
  if (!user) return null;
  return (
    <div className="profile-modal-overlay">
      <div className="profile-modal">
        <button className="close-btn" onClick={onClose}>×</button>
        <h2>Profile</h2>
        <ul>
          <li><b>User ID:</b> {user.userId}</li>
          <li><b>Name:</b> {user.fullName}</li>
          <li><b>Username:</b> {user.username}</li>
          <li><b>Email:</b> {user.email}</li>
          {user.phone && <li><b>Phone:</b> {user.phone}</li>}
        </ul>
      </div>
    </div>
  );
}
export default ProfileDialog;
