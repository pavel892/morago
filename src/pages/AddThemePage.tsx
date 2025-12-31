import { useRef, useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "./AddTheme.css";
import AdminIcon from "../assets/Admin.png";
import AddIcon from "../assets/Avatar.png";
import api from "../services/api";
import GearIcon from "../assets/Icon-GearSix.png";

interface Category {
  id: number;
  name: string;
}

export default function AddThemePage() {
  const navigate = useNavigate();
  const location = useLocation();

  const editingTheme = location.state?.theme || null;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatar, setAvatar] = useState<string | null>(null);

  const [themeName, setThemeName] = useState(editingTheme?.name ?? "");
  const [categoryId, setCategoryId] = useState<number | "">(
    editingTheme?.categoryId ?? ""
  );

  const [categories, setCategories] = useState<Category[]>([]);

  const openPicker = () => fileInputRef.current?.click();

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result as string);
    reader.readAsDataURL(f);
  };

  // ✅ Загружаем категории из API
  const loadCategories = async () => {
    const res = await api.get("/admin/categories?page=0&size=999");
    setCategories(res.data.content ?? []);
  };

  useEffect(() => {
    loadCategories();
  }, []);

  // ✅ Сохранение
  const saveTheme = async () => {
  if (!themeName.trim() || !categoryId) {
    alert("⚠ Заполни название и выбери категорию");
    return;
  }

  const body = {
    name: themeName,
    title: themeName,
    description: "",
    price: 0,
    nightPrice: 0,
    isPopular: false,
    isActive: true,
    categoryId: Number(categoryId),
  };

  try {
    // 1️⃣ Создаём тему
    let response;
    if (editingTheme) {
      response = await api.put(`/admin/themes/${editingTheme.id}`, body);
    } else {
      response = await api.post(`/admin/themes`, body);
    }

    const themeId = editingTheme?.id ?? response.data.id;

    // 2️⃣ Если выбрана картинка — загружаем её на тему
    if (fileInputRef.current?.files?.[0]) {
      const form = new FormData();
      form.append("icon", fileInputRef.current.files[0]);

      await api.post(`/admin/themes/${themeId}/icon`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    }

    alert("✅ Сохранено");
    navigate("/admin/themes");
  } catch (err) {
    console.log(err);
    alert("❌ Ошибка сохранения");
  }
};

  type MenuKey = "lists" | "topics";

const [openMenu, setOpenMenu] = useState<{ lists: boolean; topics: boolean }>({
  lists: true,
  topics: true,
});

const toggleMenu = (menu: MenuKey) =>
  setOpenMenu((prev) => ({ ...prev, [menu]: !prev[menu] }));

  return (
    <div className="page">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo-box">
          <div className="logo">
            <span>m</span><span>o</span><span>r</span><span>a</span><span>g</span><span>o</span>
          </div>
        </div>

        <nav>
          <ul>
            <li>
              <span className="menu-title" onClick={() => toggleMenu("lists")}>
                <span className={`arrow ${openMenu.lists ? "open" : ""}`} />
                Lists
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
                  <li><Link to="/admin/themes">Themes</Link></li>
                  <li className="active"><Link to="/admin/categories">Categories</Link></li>
                </ul>
              )}
            </li>
          </ul>
        </nav>

        <div className="sidebar-bottom">
          <Link to="/admin/addTheme" className="add-btn">
            <img src={AddIcon} alt="Add" className="icon" /> Add
          </Link>
          <button className="settings-btn">
            <img src={GearIcon} alt="settings" />
            </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="content">
        <header className="topbar">
          <div className="admin">
            <img src={AdminIcon} alt="Admin" className="icon" /> Admin
          </div>
        </header>

        <div className="themes-list">
          <h1>Themes</h1>

          <div className="breadcrumbs8">
            <span className="link">Home</span> /
            <span className="link"> Translation topics</span> /
            <span className="link"> Themes</span> /
            <span className="current">
              {editingTheme ? " Edit Theme" : " Add Theme"}
            </span>
          </div>

          <div className="theme-card">
            <div className="upload-row" onClick={openPicker}>
              <div className="upload-left">
                {avatar || editingTheme?.iconFileName ? (
                  <img
                    className="upload-preview"
                    src={
                      avatar ??
                      `${api.defaults.baseURL}/admin/files/${editingTheme.iconFileName}`
                    }
                    alt="icon"
                  />
                ) : (
                  <span className="upload-arrow">↑</span>
                )}
              </div>
              <div className="upload-right" />
              <input ref={fileInputRef} type="file" accept="image/*" onChange={onPick} hidden />
            </div>

            <div className="form-block">
              <label className="label">Themes name</label>
              <input
                className="input"
                type="text"
                placeholder="Themes name"
                value={themeName}
                onChange={(e) => setThemeName(e.target.value)}
              />

              <label className="label">Categories</label>
              <select
                className="input"
                value={categoryId}
                onChange={(e) => setCategoryId(Number(e.target.value))}
              >
                <option value="">Choose...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="actions2">
            <button className="cancel-btn2" onClick={() => navigate(-1)}>Cancel</button>
            <button className="save-btn2" onClick={saveTheme}>
              {editingTheme ? "Save" : "Save"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}