import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "./translator.css";
import AddIcon from "../assets/Avatar.png";
import AdminIcon from "../assets/Admin.png";
import DefaultAvatar from "../assets/defaultAvatar.jpg";
import GearIcon from "../assets/Icon-GearSix.png";
import api from "../services/api";

type MenuKey = "lists" | "topics";

export default function EditUserPage() {
  const navigate = useNavigate();
  const { state } = useLocation() as {
    state?: { username?: string; phone?: string; balance?: number; avatar?: string };
  };

  const [openMenu, setOpenMenu] = useState({ lists: true, topics: true });
  const toggleMenu = (menu: MenuKey) => setOpenMenu((p) => ({ ...p, [menu]: !p[menu] }));

  const [avatarPreview, setAvatarPreview] = useState<string>(
    state?.avatar && state.avatar.trim() !== "" ? state.avatar : DefaultAvatar
  );
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const [firstName, setFirstName] = useState<string>((state?.username || "").split(" ")[0] || "");
  const [lastName, setLastName] = useState<string>((state?.username || "").split(" ")[1] || "");
  const [phone, setPhone] = useState<string>(state?.phone || "");
  const [coins, setCoins] = useState<string>("");

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);

    const reader = new FileReader();
    reader.onload = () => reader.result && setAvatarPreview(String(reader.result));
    reader.readAsDataURL(file);
  };

const handleSave = async () => {
  if (!firstName || !lastName || !phone || !coins) {
    alert("Заполните все поля");
    return;
  }

  try {
    const res = await api.post("/auth/register", {
      phone: phone,
      password: "admin1234!",
      confirmPassword: "admin1234!",
      role: "ROLE_USER",

      firstName: firstName,
      lastName: lastName,
      coins: Number(coins), 
    });

    alert("User created successfully");
    navigate("/admin/users", { replace: true });
  } catch (err: any) {
    console.log("Create user failed:", err?.response?.data);
    alert("SERVER: " + JSON.stringify(err?.response?.data));
  }
};

  return (
    <div className="page2">
      <aside className="sidebar">
        <div className="logo-box">
          <div className="logo" aria-label="morago logo">
            <span>m</span><span>o</span><span>r</span><span>a</span><span>g</span><span>o</span>
          </div>
        </div>
        <nav>
          <ul>
            <li>
              <span className="menu-title" onClick={() => toggleMenu("lists")}>
                <span className={`arrow ${openMenu.lists ? "open" : ""}`} /> Lists
              </span>
              {openMenu.lists && (
                <ul>
                  <li><Link to="/admin/users">User</Link></li>
                  <li><Link to="/admin/translatorList">Translator</Link></li>
                </ul>
              )}
              <div className="menu-divider"></div>
            </li>
            <li>
              <span className="menu-title" onClick={() => toggleMenu("topics")}>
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
          <button className="add-btn"><img src={AddIcon} alt="Add" className="icon" /> Add</button>
          <button className="settings-btn"><img src={GearIcon} alt="settings" /></button>
        </div>
      </aside>

      <main className="content">
        <header className="topbar">
          <div className="admin"><img src={AdminIcon} alt="Admin" className="icon" /> Admin</div>
        </header>

        <div className="user-list">
          <div className="header-row8"><h1>Users list</h1></div>

          <div className="breadcrumbs6">
            <span className="link">Home</span> / <span className="link"> Lists</span> /
            <span className="link"> Users</span> / <span className="current">Add User</span>
          </div>

          <div className="edit-user-box">
            <div className="upload-strip">
              <label htmlFor="avatarInput" className="upload-left">
                <img src={avatarPreview} alt="Avatar Preview" className="avatar-preview" />
              </label>
              <input id="avatarInput" type="file" accept="image/*" hidden onChange={handleAvatarChange} />
              <div className="upload-right" />
            </div>

            <form className="edit-form" onSubmit={(e) => e.preventDefault()}>
              <div className="form-row">
                <label>Full Name</label>
                <div className="form-inline">
                  <input type="text" placeholder="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                  <input type="text" placeholder="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} />
                </div>
              </div>

              <div className="form-row">
                <label>Phone</label>
                <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>

              <div className="form-row">
                <label>Coins</label>
                <select value={coins} onChange={(e) => setCoins(e.target.value)}>
                  <option value="">Choose...</option>
                  <option value="100">100</option>
                  <option value="200">200</option>
                  <option value="300">300</option>
                  <option value="400">400</option>
                </select>
              </div>
            </form>
          </div>

          <div className="form-buttons-bottom">
            <Link to="/admin/users" className="cancel-btn">Cancel</Link>
            <button className="save-btn" onClick={handleSave}>
  Save
</button>
          </div>
        </div>
      </main>
    </div>
  );
}