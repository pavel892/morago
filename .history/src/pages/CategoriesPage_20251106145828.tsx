import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";  // ✅ добавили useNavigate
import "./translator.css";
import AddIcon from "../assets/Avatar.png";
import AdminIcon from "../assets/Admin.png";
import GearIcon from "../assets/Icon-GearSix.png";
import ArrowRightIcon from "../assets/arrow-right.png";

type MenuKey = "lists" | "topics";

interface Category {
  id: number;
  name: string;
  status: string;
}

export default function CategoriesPage() {
  const [openMenu, setOpenMenu] = useState<{ lists: boolean; topics: boolean }>({
    lists: true,
    topics: true,
  });

  const toggleMenu = (menu: MenuKey) =>
    setOpenMenu((p) => ({ ...p, [menu]: !p[menu] }));

  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 1;

  const [categories] = useState<Category[]>([
    { id: 1, name: "Category Name 1", status: "Active" },
    { id: 2, name: "Category Name 2", status: "Inactive" },
    { id: 3, name: "Category Name 3", status: "Active" },
  ]);

  const [modalCategory, setModalCategory] = useState<Category | null>(null);

  const navigate = useNavigate(); // ✅ навигация

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const start = (currentPage - 1) * itemsPerPage;
  const current = filtered.slice(start, start + itemsPerPage);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedIds(e.target.checked ? current.map((c) => c.id) : []);
  };

  const handleSelectOne = (id: number) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );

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
         <button className="add-btn" onClick={() => navigate("/admin/categories/new/edit")}>
  <img src={AddIcon} alt="Add" className="icon" />
  Add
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
          <div className="header-row">
            <h1>Categories</h1>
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

          {/* Хлебные крошки */}
          <div className="breadcrumbs">
            <Link to="/admin" className="link">Home</Link> /{" "}
            <Link to="/admin/themes" className="link">Translation topics</Link> /{" "}
            <span className="current">Categories</span>
          </div>

          {/* Таблица */}
          <table className="translator-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    onChange={handleSelectAll}
                    checked={selectedIds.length === current.length && current.length > 0}
                  />
                </th>
                <th>Categories ▼</th>
                <th>Status ▼</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {current.map((c) => (
                <tr key={c.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(c.id)}
                      onChange={() => handleSelectOne(c.id)}
                    />
                  </td>
                  <td>{c.name}</td>
                  <td>{c.status}</td>
                  <td>
                    <button className="link-btn" onClick={() => setModalCategory(c)}>👁</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Пагинация */}
          <div className="pagination">
            <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1}>
              Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i + 1}
                className={currentPage === i + 1 ? "active" : ""}
                onClick={() => setCurrentPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        </div>
      </main>

      {/* Модалка */}
      {modalCategory && (
        <div className="modal-overlay0">
          <div className="modal0">
            <button className="close-btn0" onClick={() => setModalCategory(null)}>✕</button>
            <div className="modal-body0">
              <div className="modal-left0"></div>
              <div className="modal-right0">
                {/* ✅ переход на EditCategoryPage */}
                <button
                  className="edit-btn0"
                  onClick={() => navigate(`/admin/categories/${modalCategory.id}/edit`)}
                >
                  Edit <img src={ArrowRightIcon} alt="arrow" className="icon-small" />
                </button>
                <button className="status-btn0">
                  Status <img src={GearIcon} alt="gear" className="icon-small" />
                </button>
              </div>
            </div>
            <div className="modal-footer0">
              <b>{modalCategory.name}</b>
              <span>{modalCategory.status}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}