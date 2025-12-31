import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import "./EditCategory.css";
import AddIcon from "../assets/Avatar.png";
import AdminIcon from "../assets/Admin.png";
import GearIcon from "../assets/Icon-GearSix.png";
import api from "../services/api";

type MenuKey = "lists" | "topics";

const EditCategoryPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const isNew = !id || id === "new";
  const [categoryName, setCategoryName] = useState("");

  const [openMenu, setOpenMenu] = useState<{ lists: boolean; topics: boolean }>({
    lists: true,
    topics: true,
  });

  const toggleMenu = (menu: MenuKey) =>
    setOpenMenu((p) => ({ ...p, [menu]: !p[menu] }));

  // ✅ Загрузка категории при редактировании
  useEffect(() => {
    const fetchCategory = async () => {
      if (isNew) return;
      try {
        const res = await api.get(`/admin/categories/${id}`);
        setCategoryName(res.data.name);
      } catch (err) {
        console.log("Ошибка загрузки категории:", err);
      }
    };

    fetchCategory();
  }, [id, isNew]);

  // ✅ Сохранение
 const handleSave = async () => {
  if (!categoryName.trim()) {
    alert("⚠ Поле не может быть пустым");
    return;
  }

  try {
    if (isNew) {
      // ✅ Создать новую категорию
      await api.post(`/admin/categories`, {
        name: categoryName,
        isActive: true, // <-- ВАЖНО, сервер требует это поле
      });
    } else {
      // ✅ Обновить категорию
      await api.put(`/admin/categories/${id}`, {
        name: categoryName,
        isActive: true, // можно оставить как есть или отправлять текущее
      });
    }

    alert("✅ Успешно сохранено");
    navigate("/admin/categories");
  } catch (err: any) {
  console.log("❌ SERVER ERROR:", err.response?.data ?? err);
  alert("❌ Сервер вернул ошибку — смотрим в консоль");
}
};

  const handleCancel = () => navigate("/admin/categories");

  return (
    <div className="page">
      {/* Sidebar */}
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
          <button className="add-btn" onClick={() => navigate("/admin/categories/new")}>
            <img src={AddIcon} alt="Add" className="icon" /> Add
          </button>
          <button className="settings-btn">
            <img src={GearIcon} alt="settings" className="icon" />
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="content">
        <header className="topbar">
          <div className="admin">
            <img src={AdminIcon} alt="Admin" className="icon" />
            Admin
          </div>
        </header>

        <div className="translator-list">
          <div className="header-row2">
            <h1>Categories</h1>
            <div className="breadcrumbs9">
              <span className="link">Home</span> /
              <span className="link"> Translation topics </span> /
              <span className="link"> Categories </span> /
              <span className="current">{isNew ? " Add Category" : "Edit Category"}</span>
            </div>
          </div>

          <div className="form-card">
            <div className="image-row">
              <div className="image-placeholder-left"></div>
              <div className="image-placeholder-right"></div>
            </div>

            <label>Category name</label>
            <input
              type="text"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              placeholder="Category name"
            />
          </div>

          <div className="form-actions">
            <button className="cancel" onClick={handleCancel}>Cancel</button>
            <button className="save" onClick={handleSave}>Save</button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default EditCategoryPage;