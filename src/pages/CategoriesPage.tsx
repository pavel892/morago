import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./EditCategory.css";
import AddIcon from "../assets/Avatar.png";
import AdminIcon from "../assets/Admin.png";
import GearIcon from "../assets/Icon-GearSix.png";
import ArrowRightIcon from "../assets/arrow-right.png";
import api from "../services/api";

type MenuKey = "lists" | "topics";

interface Category {
  id: number;
  name: string;
  isActive: boolean;
}

export default function CategoriesPage() {
  const navigate = useNavigate();

  const [openMenu, setOpenMenu] = useState<{ lists: boolean; topics: boolean }>({
    lists: true,
    topics: true,
  });
  const toggleMenu = (menu: MenuKey) =>
    setOpenMenu((p) => ({ ...p, [menu]: !p[menu] }));

  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const [categories, setCategories] = useState<Category[]>([]);
  const [modalCategory, setModalCategory] = useState<Category | null>(null);

  // ✅ Server pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const [totalPages, setTotalPages] = useState(1);

  const loadCategories = async (page: number) => {
    const res = await api.get(
      `/admin/categories?page=${page - 1}&size=${itemsPerPage}&sortBy=id&sortDirection=ASC`
    );

    setTotalPages(res.data.totalPages ?? 1);

    setCategories(
      (res.data.content ?? []).map((c: any) => ({
        id: c.id,
        name: c.name,
        isActive: c.isActive,
      }))
    );
  };

  useEffect(() => {
    loadCategories(currentPage);
  }, [currentPage]);

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedIds(e.target.checked ? filtered.map((c) => c.id) : []);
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
          <div className="logo">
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
                  <li><Link to="/admin/themes">Themes</Link></li>
                  <li className="active"><Link to="/admin/categories">Categories</Link></li>
                </ul>
              )}
            </li>
          </ul>
        </nav>

        <div className="sidebar-bottom">
          <button className="add-btn"  onClick={() => navigate("/admin/categories/new")}>
            <img src={AddIcon} alt="Add" className="icon" />
            Add
          </button>
          <button className="settings-btn"><img src={GearIcon} alt="settings" /></button>
        </div>
      </aside>

      {/* Main */}
      <main className="content">
        <header className="topbar">
          <div className="admin"><img src={AdminIcon} className="icon" /> Admin</div>
        </header>

        <div className="translator-list">
          <div className="header-row8">
            <h1>Categories</h1>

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
            <span className="current"> Categories</span>
          </div>

          {/* TABLE */}
          <table className="translator-table3">
            <thead>
              <tr>
                <th><input type="checkbox" onChange={handleSelectAll} /></th>
                <th>Categories ▼</th>
                <th>Status ▼</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(c.id)}
                      onChange={() => handleSelectOne(c.id)}
                    />
                  </td>

                  <td>{c.name}</td>

                  <td>{c.isActive ? "Active" : "Inactive"}</td>

                  <td>
                    <button className="link-btn" onClick={() => setModalCategory(c)}>👁</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* PAGINATION */}
          <div className="paginationb">
            <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}>Prev</button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i + 1}
                className={currentPage === i + 1 ? "active" : ""}
                onClick={() => setCurrentPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}
            <button onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}>Next</button>
          </div>
        </div>
      </main>

      {/* MODAL */}
      {modalCategory && (
        <div className="theme-modal-overlay">
          <div className="theme-modal">
            <button className="theme-close" onClick={() => setModalCategory(null)}>✖</button>

            <div className="theme-modal-top">
              <div className="theme-modal-left"></div>

              <div className="theme-modal-right">
                <button
                  className="theme-action-btn"
                  onClick={() => navigate(`/admin/categories/${modalCategory.id}/edit`)}
                >
                  Edit <span className="arrow"></span>
                </button>

                 <button className="theme-action-btn">
            Status <span className="gear">⚙</span>
          </button>
        </div>
      </div>

            <div className="theme-modal-bottom">
              <div className="theme-name2">{modalCategory.name}</div>
              <div className="theme-info">
                <p><b>Status:</b><br />{modalCategory.isActive ? "Active" : "Inactive"}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}