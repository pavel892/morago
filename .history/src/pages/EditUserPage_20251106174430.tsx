import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./translator.css";
import AddIcon from "../assets/Avatar.png";
import AdminIcon from "../assets/Admin.png";
import DefaultAvatar from "../assets/defaultAvatar.jpg"; // стандартная заглушка

type MenuKey = "lists" | "topics";

export default function EditUserPage() {
  const { state } = useLocation() as {
    state?: { username?: string; phone?: string; balance?: number; avatar?: string };
  };

  const [openMenu, setOpenMenu] = useState<{ lists: boolean; topics: boolean }>({
    lists: true,
    topics: true,
  });

  const toggleMenu = (menu: MenuKey) =>
    setOpenMenu((p) => ({ ...p, [menu]: !p[menu] }));

  // состояние для аватарки
  const [avatarPreview, setAvatarPreview] = useState<string>(
    state?.avatar && state.avatar.trim() !== "" ? state.avatar : DefaultAvatar
  );
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);

    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result) setAvatarPreview(String(reader.result));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="page2">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo-box">
          <div className="logo" aria-label="morago logo">
            <span>m</span><span>o</span><span>r</span>
            <span>a</span><span>g</span><span>o</span>
          </div>
        </div>
        <nav>
          <ul>
            <li>
              <span
                className="menu-title"
                onClick={() => toggleMenu("lists")}
                style={{ cursor: "pointer" }}
              >
                <span className={`arrow ${openMenu.lists ? "open" : ""}`} />
                Lists
              </span>
              {openMenu.lists && (
                <ul>
                  <li><Link to="/admin/users">User</Link></li>
                  <li><Link to="/admin/translatorList">Translator</Link></li>
                  <li
                    style={{
                      borderTop: "1px solid #ddd",
                      width: "200%",
                      marginLeft: "-50px",
                      marginTop: "20px",
                    }}
                  />
                </ul>
              )}
            </li>
            <li>
              <span
                className="menu-title"
                onClick={() => toggleMenu("topics")}
                style={{ cursor: "pointer" }}
              >
                <span className={`arrow ${openMenu.topics ? "open" : ""}`} />
                Translation topics
              </span>
              {openMenu.topics && (
                <ul>
                  <li>Themes</li>
                  <li>Categories</li>
                </ul>
              )}
            </li>
          </ul>
        </nav>

        <div className="sidebar-bottom">
          <button className="add-btn">
            <img src={AddIcon} alt="Add" className="icon" />
            Add
          </button>
          <button className="settings-btn">⚙</button>
        </div>
      </aside>

      {/* Content */}
      <main className="content">
        <header className="topbar">
          <div className="admin">
            <img src={AdminIcon} alt="Admin" className="icon" />
            Admin
          </div>
        </header>

        <div className="user-list">
          <div className="header-row8">
            <h1>Users list</h1>
          </div>

          <div className="breadcrumbs6">
            <span className="link">Home</span> / <span className="link"> Lists</span> /
            <span className="link"> Users</span> / <span className="current">Add User</span>
          </div>

          <div className="edit-user-box">
            {/* 🔹 Загрузка аватара */}
            <div className="upload-strip">
              <label htmlFor="avatarInput" className="upload-left">
                <img src={avatarPreview} alt="Avatar Preview" className="avatar-preview" />
              </label>
              <input
                id="avatarInput"
                type="file"
                accept="image/*"
                hidden
                onChange={handleAvatarChange}
              />
              <div className="upload-right" />
            </div>

            {/* Форма */}
            <form className="edit-form">
              <div className="form-row">
                <label>Full Name</label>
                <div className="form-inline">
                  <input
                    type="text"
                    defaultValue={(state?.username || "").split(" ")[0] || ""}
                    placeholder="First name"
                  />
                  <input
                    type="text"
                    defaultValue={(state?.username || "").split(" ")[1] || ""}
                    placeholder="Last name"
                  />
                </div>
              </div>

              <div className="form-row">
                <label>Phone</label>
                <input type="text" defaultValue={state?.phone || ""} />
              </div>

              <div className="form-row">
                <label>Coins</label>
                <select defaultValue="">
                  <option value="">Choose...</option>
                  <option value="100">100</option>
                  <option value="200">200</option>
                  <option value="300">300</option>
                  <option value="400">400</option>
                </select>
              </div>
            </form>
          </div>

          {/* Кнопки под формой */}
          <div className="form-buttons-bottom">
            <Link to="/admin/users" className="cancel-btn">Cancel</Link>
            <button type="submit" className="save-btn">Save</button>
          </div>
        </div>
      </main>
    </div>
  );
}