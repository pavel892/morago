import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./translator.css";
import AdminIcon from "../assets/Admin.png";
import AddIcon from "../assets/Avatar.png";
import RealEstateIcon from "../assets/Icon_RealEstate.png";
import ArrowRight from "../assets/arrow-right.png";
import GearIcon from "../assets/Icon-GearSix.png";

interface Theme {
  id: number;
  name: string;
  category: string;
  status: string;
  icon: string;
}

type MenuKey = "lists" | "topics";

export default function ThemesPage() {
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [modalTheme, setModalTheme] = useState<Theme | null>(null); 
  const itemsPerPage = 8;
  const navigate = useNavigate();

  const [openMenu, setOpenMenu] = useState<{ lists: boolean; topics: boolean }>({
    lists: true,
    topics: true,
  });

  const toggleMenu = (menu: MenuKey) => {
    setOpenMenu((prev) => ({ ...prev, [menu]: !prev[menu] }));
  };

  const categories = ["Choose...", "Work", "Medicine", "Auto", "Services", "Business"];

  const [themes, setThemes] = useState<Theme[]>([
    { id: 1, name: "Theme 1", category: "Choose...", status: "Active", icon: "File name 1" },
    { id: 2, name: "Labour Agency", category: "Work", status: "Active", icon: "File name 1" },
    { id: 3, name: "Factory", category: "Work", status: "Active", icon: "File name 1" },
    { id: 4, name: "Polyclinic", category: "Medicine", status: "Active", icon: "File name 1" },
    { id: 5, name: "Hospital", category: "Medicine", status: "Active", icon: "File name 1" },
    { id: 6, name: "Service Station", category: "Auto", status: "Active", icon: "File name 1" },
    { id: 7, name: "Car Dealership", category: "Auto", status: "Active", icon: "File name 1" },
    { id: 8, name: "Restaurants", category: "Services", status: "Active", icon: "File name 1" },
    { id: 9, name: "Rental", category: "Services", status: "Active", icon: "File name 1" },
    { id: 10, name: "Banquet Hall", category: "Services", status: "Active", icon: "File name 1" },
  ]);

  const totalPages = Math.ceil(themes.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;

  const filteredThemes = themes
    .filter((t) => t.name.toLowerCase().includes(search.toLowerCase()))
    .slice(startIndex, endIndex);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(themes.map((t) => t.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleCategoryChange = (id: number, newCategory: string) => {
    setThemes((prev) =>
      prev.map((t) => (t.id === id ? { ...t, category: newCategory } : t))
    );
  };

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
                <span className={`arrow ${openMenu.lists ? "open" : ""}`}></span>
                Lists
              </span>
              {openMenu.lists && (
                <ul>
                  <li><Link to="/admin/users">User</Link></li>
                   <li className="translator-item">
                    <Link to="/admin/translatorList">Translator</Link>
                    </li>
                </ul>
              )}
            </li>
            <li>
              <span className="menu-title topics-title" onClick={() => toggleMenu("topics")}>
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
          <button
            className="add-btn"
            onClick={() => navigate("/admin/addTheme")}
          >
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

        <div className="themes-list">
          <div className="header-row">
            <h1>Themes</h1>
            <div className="search-box">
              <input
                type="text"
                placeholder="🔍︎ Search by name or company"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="search-input"
              />
              <div className="filters-row3">
                <select className="filter-select3">
                    <option>Filter</option>
                </select>
                <select className="filter-select3">
                    <option>Choose action</option>
                </select>
                <button className="apply-btn3">Apply</button>
              </div>
            </div>
          </div>

          <div className="breadcrumbs7">
            <span className="link">Home</span> / 
            <span className="link"> Translation topics</span> / 
            <span className="current"> Themes</span>
          </div>

          <table className="translator-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    onChange={handleSelectAll}
                    checked={selectedIds.length === themes.length}
                  />
                </th>
                <th>Theme ▼</th>
                <th>Categories ▼</th>
                <th>Status ▼</th>
                <th>Icon ▼</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredThemes.map((t) => (
                <tr key={t.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(t.id)}
                      onChange={() => handleSelectOne(t.id)}
                    />
                  </td>
                  <td>{t.name}</td>
                  <td>
                    <select
                      className="category-select"
                      value={t.category}
                      onChange={(e) => handleCategoryChange(t.id, e.target.value)}
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </td>
                  <td>{t.status}</td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <img src={RealEstateIcon} alt="icon" style={{ width: "24px", height: "24px" }} />
                      <span>{t.icon}</span>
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
            <button onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))} disabled={currentPage === 1}>Prev</button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i + 1}
                className={currentPage === i + 1 ? "active" : ""}
                onClick={() => setCurrentPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}
            <button onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))} disabled={currentPage === totalPages}>Next</button>
          </div>
        </div>
      </main>

      {/* Модальное окно */}
      {modalTheme && (
        <div className="themes-modal-overlay">
          <div className="themes-modal">
            <button className="themes-close" onClick={() => setModalTheme(null)}>✖</button>

            <div className="themes-top">
              <div className="themes-top-left">
                <img src={RealEstateIcon} alt="icon" />
              </div>

              <div className="themes-top-right">
                <button
                  className="themes-top-btn"
                  onClick={() => {
                    setModalTheme(null);
                    navigate("/admin/addTheme");
                  }}
                >
                  <span>Edit</span>
                  <img src={ArrowRight} alt="arrow" />
                </button>

                <button className="themes-top-btn">
                  <span>Status</span>
                  <img src={GearIcon} alt="gear" />
                </button>
              </div>
            </div>

            <div className="themes-bottom">
              <div className="themes-bottom-left">
                <div className="themes-name">{modalTheme.name}</div>
              </div>

              <div className="themes-bottom-right">
                <div className="themes-info">
                  <div className="themes-info-title">Category:</div>
                  <div className="themes-info-text">{modalTheme.category}</div>
                </div>
                <div className="themes-info">
                  <div className="themes-info-title">Status:</div>
                  <div className="themes-info-text">{modalTheme.status}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}