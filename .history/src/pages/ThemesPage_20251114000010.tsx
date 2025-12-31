import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./translator.css";
import AdminIcon from "../assets/Admin.png";
import AddIcon from "../assets/Avatar.png";
import RealEstateIcon from "../assets/Icon_RealEstate.png";
import GearIcon from "../assets/Icon-GearSix.png";
import api from "../services/api";

interface Theme {
  id: number;
  name: string;
  categoryId: number;
  categoryName: string;
  isActive: boolean;
  iconFileName: string | null;
}

interface Category {
  id: number;
  name: string;
}

type MenuKey = "lists" | "topics";

export default function ThemesPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [modalTheme, setModalTheme] = useState<Theme | null>(null);

  // ✅ Server Pagination
  const [themes, setThemes] = useState<Theme[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [totalPages, setTotalPages] = useState(1);

  // ✅ Categories for dropdown
  const [categories, setCategories] = useState<Category[]>([]);

  const [openMenu, setOpenMenu] = useState<{ lists: boolean; topics: boolean }>({
    lists: true,
    topics: true,
  });

  const toggleMenu = (menu: MenuKey) =>
    setOpenMenu((prev) => ({ ...prev, [menu]: !prev[menu] }));

  // ✅ Load Categories First
  const loadCategories = async () => {
    try {
      const res = await api.get("/admin/categories?page=0&size=999");
      setCategories(res.data.content ?? []);
    } catch (err) {
      console.log("Ошибка загрузки категорий:", err);
      setCategories([]);
    }
  };

  // ✅ Load Themes AFTER Categories
  const loadThemes = async (page: number) => {
    const res = await api.get(
      `/admin/themes?page=${page - 1}&size=${itemsPerPage}&sortBy=id&sortDirection=ASC&isActive=true`
    );

    const data = res.data;
    setTotalPages(data.totalPages ?? 1);

    setThemes(
      data.content.map((t: any) => {
        const category = categories.find((c) => c.id === t.categoryId);
        return {
          id: t.id,
          name: t.name,
          categoryId: t.categoryId,
          categoryName: category ? category.name : "—",
          isActive: t.isActive,
          iconFileName: t.iconFileName,
        };
      })
    );
  };

  // ✅ Load order: categories → themes
  useEffect(() => {
  loadCategories();
}, []);

// Загружаем темы только когда категории уже есть
useEffect(() => {
  if (categories.length > 0) {
    loadThemes(currentPage);
  }
}, [categories, currentPage]);

  const filteredThemes = themes.filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) setSelectedIds(filteredThemes.map((t) => t.id));
    else setSelectedIds([]);
  };

  const handleSelectOne = (id: number) =>
    setSelectedIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <div className="page">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="logo-box">
          <div className="logo"><span>m</span><span>o</span><span>r</span><span>a</span><span>g</span><span>o</span></div>
        </div>

        <nav>
          <ul>
            <li>
              <span className="menu-title" onClick={() => toggleMenu("lists")}>
                <span className={`arrow ${openMenu.lists ? "open" : ""}`}></span>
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
                <span className={`arrow ${openMenu.topics ? "open" : ""}`}></span>
                Translation topics
              </span>

              {openMenu.topics && (
                <ul>
                  <li className="active"><Link to="/admin/themes">Themes</Link></li>
                  <li><Link to="/admin/categories">Categories</Link></li>
                </ul>
              )}
            </li>
          </ul>
        </nav>

        <div className="sidebar-bottom">
          <button className="add-btn" onClick={() => navigate("/admin/addTheme")}>
            <img src={AddIcon} alt="Add" className="icon" />
            Add
          </button>
          <button className="settings-btn">
            <img src={GearIcon} alt="settings" />
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="content">
        <header className="topbar">
          <div className="admin"><img src={AdminIcon} className="icon" /> Admin</div>
        </header>

        <div className="themes-list">

          <div className="header-row8">
            <h1>Themes</h1>

            <div className="search-box3">
              <input
                type="text"
                placeholder="🔍︎ Search by name"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="search-input2"
              />

              <div className="filter-line">
                <select className="filter-select"><option>Filter</option></select>
                <select className="action-select"><option>Choose action</option></select>
                <button className="apply-btn1">Apply</button>
              </div>
            </div>
          </div>

          <div className="breadcrumbs2">
            <span className="link">Home</span> / 
            <span className="link"> Translation topics</span> / 
            <span className="current"> Themes</span>
          </div>

          <table className="translator-table2">
            <thead>
              <tr>
                <th><input type="checkbox" onChange={handleSelectAll} /></th>
                <th>Theme</th>
                <th>Categories</th>
                <th>Status</th>
                <th>Icon</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {filteredThemes.map((t) => (
                <tr key={t.id}>
                  <td>
                    <input type="checkbox" checked={selectedIds.includes(t.id)} onChange={() => handleSelectOne(t.id)} />
                  </td>

                  <td>{t.name}</td>

                  <td>
                    <select className="table-select" defaultValue={t.categoryId}>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </td>

                  <td>{t.isActive ? "Active" : "Inactive"}</td>

                  <td className="icon-cell">
                    <div className="file-icon-row">
                      <div className="file-icon-box">
                        <img
                          src={
                            t.iconFileName
                              ? `${api.defaults.baseURL}/admin/files/${t.iconFileName}`
                              : RealEstateIcon
                          }
                          alt="icon"
                          className="file-icon-img"
                        />
                      </div>
                      <span className="file-icon-name">{t.iconFileName ?? "File name"}</span>
                    </div>
                  </td>

                  <td>
                    <button className="link-btn" onClick={() => setModalTheme(t)}>👁</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="paginationt">
            <button onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}>Prev</button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button key={i + 1} className={currentPage === i + 1 ? "active" : ""} onClick={() => setCurrentPage(i + 1)}>
                {i + 1}
              </button>
            ))}
            <button onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}>Next</button>
          </div>
        </div>

        {modalTheme && (
          <div className="theme-modal-overlay">
            <div className="theme-modal">
              <button className="theme-close" onClick={() => setModalTheme(null)}>✖</button>

              <div className="theme-modal-top">
                <div className="theme-modal-left">
                  <img
                    src={
                      modalTheme.iconFileName
                        ? `${api.defaults.baseURL}/admin/files/${modalTheme.iconFileName}`
                        : RealEstateIcon
                    }
                    alt="icon"
                    className="theme-preview-icon"
                  />
                </div>

                <div className="theme-modal-right">
                  <button
                    className="theme-action-btn"
                    onClick={() => navigate("/admin/addTheme", { state: { theme: modalTheme } })}
                  >
                    Edit <span className="arrow"></span>
                  </button>

                  <button className="theme-action-btn">
                    Status <span className="gear">⚙</span>
                  </button>
                </div>
              </div>

              <div className="theme-modal-bottom">
                <div className="theme-name">{modalTheme.name}</div>

                <div className="theme-info">
                  <p><b>Category:</b><br />{modalTheme.categoryName}</p>
                  <p><b>Status:</b><br />{modalTheme.isActive ? "Active" : "Inactive"}</p>
                </div>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}